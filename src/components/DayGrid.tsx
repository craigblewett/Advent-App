import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useUnlockLogic } from '../hooks/useUnlockLogic';
import { useProgress } from '../hooks/useProgress';
import '../styles/DayGrid.css';

interface DayGridProps {
    isEmbedded?: boolean;
}

const DayGrid: React.FC<DayGridProps> = ({ isEmbedded = false }) => {
    const navigate = useNavigate();
    const unlockedDays = useUnlockLogic();
    const { completedDays, streak } = useProgress();

    const days = Array.from({ length: 24 }, (_, i) => i + 1);

    const handleDayClick = (day: number) => {
        if (day <= unlockedDays) {
            navigate(`/day/${day}`);
        }
    };

    return (
        <div className="day-grid-container">
            {!isEmbedded && (
                <header className="app-header">
                    <h1>The Advent Ascent</h1>
                </header>
            )}

            <div className="progress-section">
                <div className="progress-info">
                    <p>Streak: {streak} days</p>
                    <p>{completedDays.length} of 24 completed</p>
                </div>
                <div className="progress-bar-container">
                    <div
                        className="progress-bar-fill"
                        style={{ width: `${(completedDays.length / 24) * 100}%` }}
                    ></div>
                </div>
            </div>

            <div className="grid">
                {days.map((day) => {
                    const isUnlocked = day <= unlockedDays;
                    const isCompleted = completedDays.includes(day);

                    return (
                        <div
                            key={day}
                            className={`day-card ${isUnlocked ? 'unlocked' : 'locked'} ${isCompleted ? 'completed' : ''}`}
                            onClick={() => handleDayClick(day)}
                        >
                            <span className="day-number">{day}</span>
                            {isCompleted && <span className="checkmark">✓</span>}
                            {!isUnlocked && <span className="lock-icon">🔒</span>}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DayGrid;
