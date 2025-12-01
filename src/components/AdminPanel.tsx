import React, { useState, useEffect } from 'react';
import '../styles/AdminPanel.css';

interface DayContent {
    title: string;
    verse: string;
    meditation: string;
    application: string;
    prayer: string;
}

const AdminPanel: React.FC = () => {
    const [selectedDay, setSelectedDay] = useState<number>(1);
    const [content, setContent] = useState<DayContent>({
        title: '',
        verse: '',
        meditation: '',
        application: '',
        prayer: '',
    });
    const [status, setStatus] = useState<string>('');

    useEffect(() => {
        fetchContent(selectedDay);
    }, [selectedDay]);

    const fetchContent = async (day: number) => {
        try {
            const response = await fetch(`/days/day${day}.txt`);
            if (!response.ok) throw new Error('Failed to load content');
            const text = await response.text();
            parseContent(text);
            setStatus('');
        } catch (error) {
            console.error(error);
            setStatus('Error loading content');
        }
    };

    const parseContent = (text: string) => {
        const sections = {
            title: '',
            verse: '',
            meditation: '',
            application: '',
            prayer: '',
        };

        const lines = text.split('\n');
        let currentSection = '';

        lines.forEach(line => {
            if (line.startsWith('TITLE:')) {
                sections.title = line.replace('TITLE:', '').trim();
                currentSection = 'title';
            } else if (line.startsWith('VERSE:')) {
                currentSection = 'verse';
            } else if (line.startsWith('MEDITATION:')) {
                currentSection = 'meditation';
            } else if (line.startsWith('APPLICATION:')) {
                currentSection = 'application';
            } else if (line.startsWith('PRAYER:')) {
                currentSection = 'prayer';
            } else if (currentSection) {
                // Append to current section
                // @ts-ignore
                sections[currentSection] += (sections[currentSection] ? '\n' : '') + line;
            }
        });

        // Clean up extra newlines
        Object.keys(sections).forEach(key => {
            // @ts-ignore
            sections[key] = sections[key].trim();
        });

        setContent(sections);
    };

    const handleSave = async () => {
        setStatus('Saving...');
        const fileContent = `TITLE: ${content.title}

VERSE:
${content.verse}

MEDITATION:
${content.meditation}

APPLICATION:
${content.application}

PRAYER:
${content.prayer}`;

        try {
            const response = await fetch('http://localhost:3001/api/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ day: selectedDay, content: fileContent }),
            });

            if (!response.ok) throw new Error('Failed to save');

            setStatus('Saved successfully!');
            setTimeout(() => setStatus(''), 3000);
        } catch (error) {
            console.error(error);
            setStatus('Error saving content. Is server.js running?');
        }
    };

    const [newUserName, setNewUserName] = useState('');
    const [userStatus, setUserStatus] = useState('');
    const [users, setUsers] = useState<any[]>([]);
    const [reflections, setReflections] = useState<any[]>([]);

    useEffect(() => {
        fetchUsers();
        fetchReflections();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/users');
            if (res.ok) setUsers(await res.json());
        } catch (e) {
            console.error('Failed to fetch users');
        }
    };

    const fetchReflections = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/reflections');
            if (res.ok) setReflections(await res.json());
        } catch (e) {
            console.error('Failed to fetch reflections');
        }
    };

    const handleCreateUser = async () => {
        if (!newUserName.trim()) return;
        setUserStatus('Creating...');
        try {
            const response = await fetch('http://localhost:3001/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: newUserName })
            });

            if (response.ok) {
                setUserStatus(`User "${newUserName}" created!`);
                setNewUserName('');
                fetchUsers(); // Refresh list
                setTimeout(() => setUserStatus(''), 3000);
            } else {
                const data = await response.json();
                setUserStatus(`Error: ${data.error}`);
            }
        } catch (error) {
            console.error(error);
            setUserStatus('Failed to create user');
        }
    };

    const handleDeleteUser = async (id: string) => {
        if (!confirm('Are you sure you want to delete this user? This cannot be undone.')) return;
        try {
            const res = await fetch(`http://localhost:3001/api/users/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchUsers();
            } else {
                alert('Failed to delete user');
            }
        } catch (e) {
            console.error(e);
            alert('Error deleting user');
        }
    };

    const handleDeleteReflection = async (id: string) => {
        if (!confirm('Delete this reflection?')) return;
        try {
            const res = await fetch(`http://localhost:3001/api/reflections/${id}`, { method: 'DELETE' });
            if (res.ok) {
                fetchReflections();
            } else {
                alert('Failed to delete reflection');
            }
        } catch (e) {
            console.error(e);
            alert('Error deleting reflection');
        }
    };

    return (
        <div className="admin-container">
            <header className="admin-header">
                <h1>Admin Content Editor</h1>
                <div className="admin-controls">
                    <label>Select Day: </label>
                    <select
                        value={selectedDay}
                        onChange={(e) => setSelectedDay(Number(e.target.value))}
                    >
                        {Array.from({ length: 24 }, (_, i) => i + 1).map(day => (
                            <option key={day} value={day}>Day {day}</option>
                        ))}
                    </select>
                    <span className="status-msg">{status}</span>
                </div>
            </header>

            <div className="admin-dashboard">
                {/* Left Column: Content Editor */}
                <div className="admin-main">
                    <div className="editor-form">
                        <h2>Edit Day Content</h2>
                        <div className="form-group">
                            <label>Title</label>
                            <input
                                type="text"
                                value={content.title}
                                onChange={(e) => setContent({ ...content, title: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Verse</label>
                            <textarea
                                rows={4}
                                value={content.verse}
                                onChange={(e) => setContent({ ...content, verse: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Meditation</label>
                            <textarea
                                rows={12}
                                value={content.meditation}
                                onChange={(e) => setContent({ ...content, meditation: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Application</label>
                            <textarea
                                rows={4}
                                value={content.application}
                                onChange={(e) => setContent({ ...content, application: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label>Prayer</label>
                            <textarea
                                rows={4}
                                value={content.prayer}
                                onChange={(e) => setContent({ ...content, prayer: e.target.value })}
                            />
                        </div>

                        <button className="save-btn" onClick={handleSave}>Save Changes</button>
                    </div>
                </div>

                {/* Right Column: Management Sidebar */}
                <div className="admin-sidebar">
                    <div className="admin-section">
                        <h2>Manage Users</h2>
                        <div className="form-group horizontal">
                            <input
                                type="text"
                                placeholder="New User Name"
                                value={newUserName}
                                onChange={(e) => setNewUserName(e.target.value)}
                            />
                            <button className="save-btn small" onClick={handleCreateUser}>Add</button>
                        </div>
                        <span className="status-msg">{userStatus}</span>

                        <div className="user-list">
                            <h3>Existing Users</h3>
                            {users.length === 0 ? <p>No users found.</p> : (
                                <ul className="admin-list">
                                    {users.map(user => (
                                        <li key={user.id}>
                                            <span>{user.name}</span>
                                            <button
                                                className="delete-btn"
                                                onClick={() => handleDeleteUser(user.id)}
                                            >
                                                Delete
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>

                    <div className="admin-section">
                        <h2>Manage Reflections</h2>
                        <div className="reflection-list">
                            {reflections.length === 0 ? <p>No reflections found.</p> : (
                                <ul className="admin-list">
                                    {reflections.map(ref => (
                                        <li key={ref.id} className="reflection-item">
                                            <div className="ref-info">
                                                <strong>{ref.userName}</strong> <span className="day-badge">Day {ref.day}</span>
                                                <p>{ref.text}</p>
                                            </div>
                                            <button
                                                className="delete-btn"
                                                onClick={() => handleDeleteReflection(ref.id)}
                                            >
                                                Delete
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminPanel;
