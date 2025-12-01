import React, { useState, useEffect } from 'react';
import '../styles/Timer.css';

interface TimerProps {
    durationMinutes: number;
    onComplete: () => void;
}

const Timer: React.FC<TimerProps> = ({ durationMinutes, onComplete }) => {
    const [timeLeft, setTimeLeft] = useState(durationMinutes * 60);
    const [isActive, setIsActive] = useState(false);
    const [isCompleted, setIsCompleted] = useState(false);

    useEffect(() => {
        setTimeLeft(durationMinutes * 60);
        setIsActive(false);
        setIsCompleted(false);
    }, [durationMinutes]);

    // Play a gentle chime using Web Audio API
    const playChime = () => {
        try {
            const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContext) return;

            const ctx = new AudioContext();
            const now = ctx.currentTime;

            // Create a master gain node for volume control
            const masterGain = ctx.createGain();
            masterGain.connect(ctx.destination);
            masterGain.gain.setValueAtTime(0.3, now); // Lower overall volume

            // Fundamental frequency (C4 = 261.63Hz) - Lower for warmth
            const fundamental = 261.63;

            // Ratios for a bell-like tone (approximate)
            const ratios = [1, 2, 3, 4.2, 5.4];
            const gains = [1, 0.6, 0.4, 0.2, 0.1];

            ratios.forEach((ratio, index) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(fundamental * ratio, now);

                // Slight detune for warmth
                if (index > 0) {
                    osc.detune.setValueAtTime(Math.random() * 10 - 5, now);
                }

                gain.connect(masterGain);

                // Envelope
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(gains[index], now + 0.1); // Slower attack (0.1s)
                gain.gain.exponentialRampToValueAtTime(0.001, now + 4 + (index * 0.5)); // Longer decay

                osc.connect(gain);
                osc.start(now);
                osc.stop(now + 5);
            });

        } catch (e) {
            console.error("Audio play failed", e);
        }
    };

    useEffect(() => {
        let interval: number | undefined;

        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prevTime) => prevTime - 1);
            }, 1000);
        } else if (timeLeft === 0 && isActive) {
            setIsActive(false);
            setIsCompleted(true);
            playChime();
            onComplete();
        }

        return () => clearInterval(interval);
    }, [isActive, timeLeft, onComplete]);

    const toggleTimer = () => {
        setIsActive(!isActive);
    };

    const resetTimer = () => {
        setIsActive(false);
        setTimeLeft(durationMinutes * 60);
        setIsCompleted(false);
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <div className="timer-container">
            <div className="timer-display">{formatTime(timeLeft)}</div>
            <div className="timer-controls">
                {!isCompleted ? (
                    <button className="timer-btn primary" onClick={toggleTimer}>
                        {isActive ? 'Pause' : 'Start'}
                    </button>
                ) : (
                    <div className="timer-completed-msg">Time's up!</div>
                )}
                <button className="timer-btn secondary" onClick={resetTimer}>
                    Reset
                </button>
            </div>
        </div>
    );
};

export default Timer;
