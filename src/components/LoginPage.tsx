import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import '../styles/LoginPage.css';

const LoginPage: React.FC = () => {
    const { users, login } = useUser();
    const navigate = useNavigate();
    const [selectedUserId, setSelectedUserId] = useState<string>('');

    const handleLogin = () => {
        const user = users.find(u => u.id === selectedUserId);
        if (user) {
            login(user);
            navigate('/');
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h1>Welcome to The Advent Ascent</h1>
                <p>Select your name to continue your journey.</p>

                <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="user-select"
                >
                    <option value="">-- Choose your name --</option>
                    {users.map(user => (
                        <option key={user.id} value={user.id}>{user.name}</option>
                    ))}
                </select>

                <button
                    className="login-btn"
                    onClick={handleLogin}
                    disabled={!selectedUserId}
                >
                    Enter
                </button>
            </div>
        </div>
    );
};

export default LoginPage;
