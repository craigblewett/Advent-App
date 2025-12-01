import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import '../styles/Onboarding.css';

const Onboarding: React.FC = () => {
    const [step, setStep] = useState(1);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<string>('');
    const { login, refreshUsers, users } = useUser();
    const navigate = useNavigate();

    const handleJoin = async () => {
        if (!firstName.trim() || !lastName.trim()) return;

        setIsSubmitting(true);
        const fullName = `${firstName.trim()} ${lastName.trim()}`;

        try {
            // 1. Create User
            const response = await fetch('http://localhost:3001/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: fullName })
            });

            if (response.ok) {
                const newUser = await response.json();

                // 2. Refresh context to get the new user in the list (though we have the obj)
                await refreshUsers();

                // 3. Login
                login(newUser);

                // 4. Navigate to Home
                navigate('/');
            } else {
                const err = await response.json();
                if (err.error === 'User already exists') {
                    // Handle existing user case - maybe just login?
                    // For now, let's alert or try to find and login
                    alert('A user with this name already exists. Please try a different name or add a middle initial.');
                } else {
                    alert('Failed to join. Please try again.');
                }
            }
        } catch (error) {
            console.error('Join failed', error);
            alert('Something went wrong. Please check your connection.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLogin = () => {
        const user = users.find(u => u.id === selectedUserId);
        if (user) {
            login(user);
            navigate('/');
        }
    };

    return (
        <div className="onboarding-container">
            <div className={`onboarding-card fade-in`}>
                {step === 1 ? (
                    <div className="step-content">
                        <h1>Welcome to The Advent Ascent</h1>
                        <div className="welcome-text">
                            <p>A daily rhythm of stillness during Advent.</p>
                            <p>Each day offers a name or title of Jesus and a short guided meditation.</p>
                            <p>You’ll spend the number of minutes that matches the day, gently increasing through the season.</p>
                            <p>Unlock days as December unfolds, and follow the journey step by step.</p>
                            <p>Your progress and streak will be saved on your device.</p>
                        </div>
                        <button className="primary-btn" onClick={() => setStep(2)}>
                            Begin Journey
                        </button>
                    </div>
                ) : step === 2 ? (
                    <div className="step-content">
                        <h1>Join the Ascent</h1>
                        <p className="subtitle">Please enter your name to begin.</p>

                        <div className="input-group">
                            <input
                                type="text"
                                placeholder="First Name"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                            />
                            <input
                                type="text"
                                placeholder="Last Name"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                            />
                        </div>

                        <button
                            className="primary-btn"
                            onClick={handleJoin}
                            disabled={!firstName || !lastName || isSubmitting}
                        >
                            {isSubmitting ? 'Joining...' : 'Start My Journey'}
                        </button>

                        <div className="secondary-actions">
                            <button className="text-btn" onClick={() => setStep(1)}>
                                Back
                            </button>
                            <button className="text-btn login-link" onClick={() => setStep(3)}>
                                Already have an account? Log in
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="step-content">
                        <h1>Welcome Back</h1>
                        <p className="subtitle">Select your name to continue.</p>

                        <div className="input-group">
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
                        </div>

                        <button
                            className="primary-btn"
                            onClick={handleLogin}
                            disabled={!selectedUserId}
                        >
                            Enter
                        </button>

                        <button className="text-btn" onClick={() => setStep(2)}>
                            Back to Join
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Onboarding;
