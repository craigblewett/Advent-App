import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import { useDate } from '../context/DateContext';
import '../styles/SocialPage.css';

interface Reflection {
    id: string;
    userId: string;
    userName: string;
    day: number;
    text: string;
    timestamp: string;
}

interface SocialPageProps {
    isEmbedded?: boolean;
}

const SocialPage: React.FC<SocialPageProps> = ({ isEmbedded = false }) => {
    const { users, refreshUsers } = useUser();
    const navigate = useNavigate();
    const { currentDate } = useDate();
    const [reflections, setReflections] = useState<Reflection[]>([]);
    const [loading, setLoading] = useState(true);

    // Determine "Today's Day" based on date (Dec 1 = Day 1)
    // For testing, we can default to 1 or use the max unlocked day
    const currentDay = currentDate.getMonth() === 11 ? currentDate.getDate() : 1;
    const [viewDay, setViewDay] = useState(currentDay);

    useEffect(() => {
        refreshUsers();
        fetchReflections();
    }, []);

    // Sync viewDay when currentDay changes (e.g. via debug tool)
    useEffect(() => {
        setViewDay(currentDay);
    }, [currentDay]);

    const fetchReflections = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/reflections');
            if (response.ok) {
                const data = await response.json();
                setReflections(data);
            }
        } catch (error) {
            console.error('Failed to fetch reflections', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter users who completed the viewed day
    const completedOnViewDay = users.filter(u => u.completedDays.includes(viewDay));

    // Filter reflections for the viewed day
    const reflectionsOnViewDay = reflections.filter(r => r.day === viewDay);

    const handlePrevDay = () => {
        if (viewDay > 1) setViewDay(d => d - 1);
    };

    const handleNextDay = () => {
        if (viewDay < 24) setViewDay(d => d + 1);
    };

    return (
        <div className="social-container">
            {!isEmbedded && (
                <header className="social-header">
                    <button className="back-btn" onClick={() => navigate('/')}>← Back</button>
                    <h1>Community Ascent</h1>
                </header>
            )}

            <section className="daily-checkin">
                <div className="checkin-header">
                    <button
                        className="nav-arrow"
                        onClick={handlePrevDay}
                        disabled={viewDay <= 1}
                    >
                        ‹
                    </button>
                    <h2>Walking Together (Day {viewDay})</h2>
                    <button
                        className="nav-arrow"
                        onClick={handleNextDay}
                        disabled={viewDay >= 24}
                    >
                        ›
                    </button>
                </div>

                <div className="checkin-list">
                    {completedOnViewDay.length === 0 ? (
                        <p className="empty-msg">
                            {viewDay === currentDay
                                ? "No one has completed today's journey yet. Be the first!"
                                : `No one completed Day ${viewDay}.`
                            }
                        </p>
                    ) : (
                        completedOnViewDay.map(user => (
                            <div key={user.id} className="checkin-user">
                                <div className="avatar">{user.name.charAt(0)}</div>
                                <span className="name">{user.name}</span>
                                <span className="check-mark">✓</span>
                            </div>
                        ))
                    )}
                </div>
            </section>

            <section className="reflections-feed">
                <h2>Reflections on Day {viewDay}</h2>
                {loading ? (
                    <p>Loading reflections...</p>
                ) : reflectionsOnViewDay.length === 0 ? (
                    <p className="empty-msg">No reflections shared for Day {viewDay}.</p>
                ) : (
                    <div className="feed-list">
                        {reflectionsOnViewDay.map(reflection => (
                            <div key={reflection.id} className="reflection-card">
                                <div className="card-header">
                                    <span className="author">{reflection.userName}</span>
                                    {/* Day tag is redundant now, maybe remove or keep for context? Keeping for now but could be removed */}
                                    <span className="day-tag">Day {reflection.day}</span>
                                </div>
                                <p className="reflection-text">{reflection.text}</p>
                                <div className="card-footer">
                                    <span className="timestamp">
                                        {new Date(reflection.timestamp).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default SocialPage;
