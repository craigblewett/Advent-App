import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useProgress } from '../hooks/useProgress';
import { useUnlockLogic } from '../hooks/useUnlockLogic';
import Timer from './Timer';
import ReflectionForm from './ReflectionForm';
import '../styles/DayView.css';

interface DayContent {
    title: string;
    verse: string;
    meditation: string;
    application: string;
    prayer: string;
}

const DayView: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const dayNumber = parseInt(id || '1', 10);

    const unlockedDays = useUnlockLogic();
    const { markDayComplete, completedDays } = useProgress();

    const [content, setContent] = useState<DayContent | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Check if day is locked
    useEffect(() => {
        // Allow if dev override is present or day is unlocked
        const devOverride = searchParams.get('dev');
        if (!devOverride && dayNumber > unlockedDays && unlockedDays > 0) {
            // Redirect to home if locked (and not initial load where unlockedDays might be 0 momentarily)
            // Actually, useUnlockLogic returns 0 initially? No, it runs synchronously or fast enough usually.
            // But let's be safe. If unlockedDays is 0, it might mean "outside dec" or "loading".
            // If it's outside Dec, everything is locked.
            // We'll handle the redirect in the render or here.
            // For now, let's just show a locked message instead of redirecting immediately to avoid flicker.
        }
    }, [dayNumber, unlockedDays, searchParams]);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                setLoading(true);
                const response = await fetch(`/days/day${dayNumber}.txt`);
                if (!response.ok) {
                    throw new Error('Content not found');
                }
                const text = await response.text();
                parseContent(text);
            } catch (err) {
                setError('Failed to load content for this day.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchContent();
    }, [dayNumber]);

    const parseContent = (text: string) => {
        const sections: DayContent = {
            title: '',
            verse: '',
            meditation: '',
            application: '',
            prayer: ''
        };

        const lines = text.split('\n');
        let currentSection: keyof DayContent | null = null;

        lines.forEach(line => {
            const trimmed = line.trim();
            if (trimmed.startsWith('TITLE:')) {
                currentSection = 'title';
                const val = trimmed.replace('TITLE:', '').trim();
                if (val) sections.title = val;
            }
            else if (trimmed.startsWith('VERSE:')) {
                currentSection = 'verse';
                const val = trimmed.replace('VERSE:', '').trim();
                if (val) sections.verse = val;
            }
            else if (trimmed.startsWith('MEDITATION:')) {
                currentSection = 'meditation';
                const val = trimmed.replace('MEDITATION:', '').trim();
                if (val) sections.meditation = val;
            }
            else if (trimmed.startsWith('APPLICATION:')) {
                currentSection = 'application';
                const val = trimmed.replace('APPLICATION:', '').trim();
                if (val) sections.application = val;
            }
            else if (trimmed.startsWith('PRAYER:')) {
                currentSection = 'prayer';
                const val = trimmed.replace('PRAYER:', '').trim();
                if (val) sections.prayer = val;
            }
            else if (currentSection) {
                sections[currentSection] += line + '\n';
            }
        });

        // Clean up whitespace
        Object.keys(sections).forEach(key => {
            sections[key as keyof DayContent] = sections[key as keyof DayContent].trim();
        });

        setContent(sections);
    };

    const handleShare = async () => {
        const url = `${window.location.origin}/?day=${dayNumber}`;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `The Advent Ascent - Day ${dayNumber}`,
                    text: content?.title || `Day ${dayNumber} of Advent Ascent`,
                    url: url,
                });
            } catch (err) {
                console.log('Share failed', err);
            }
        } else {
            navigator.clipboard.writeText(url);
            alert('Link copied to clipboard!');
        }
    };

    const handleComplete = () => {
        markDayComplete(dayNumber);
    };

    if (loading) return <div className="loading">Loading...</div>;
    if (error) return <div className="error">{error} <button onClick={() => navigate('/')}>Back</button></div>;

    // Lock check
    const isLocked = !searchParams.get('dev') && dayNumber > unlockedDays;
    if (isLocked) {
        return (
            <div className="locked-view">
                <h2>Day {dayNumber} is locked</h2>
                <p>Come back on December {dayNumber}!</p>
                <button onClick={() => navigate('/')}>Back to Home</button>
            </div>
        )
    }

    const isCompleted = completedDays.includes(dayNumber);

    return (
        <div className="day-view-container">
            <header className="day-header">
                <button className="back-btn" onClick={() => navigate('/')}>← Back</button>
                <h1>{content?.title}</h1>
                <button className="share-btn" onClick={handleShare}>Share</button>
            </header>

            <Timer durationMinutes={dayNumber} onComplete={() => { }} />

            <div className="content-section">
                <h3>Verse</h3>
                <p className="verse-text">{content?.verse}</p>
            </div>

            <div className="content-section">
                <h3>Meditation</h3>
                <div className="meditation-text">{content?.meditation}</div>
            </div>

            <div className="content-section">
                <h3>Application</h3>
                <p>{content?.application}</p>
            </div>

            <div className="content-section">
                <h3>Prayer</h3>
                <p className="prayer-text">{content?.prayer}</p>
            </div>

            <div className="action-area">
                <button
                    className={`complete-btn ${isCompleted ? 'completed' : ''}`}
                    onClick={handleComplete}
                    disabled={isCompleted}
                >
                    {isCompleted ? 'Day Completed ✓' : 'Mark Day Complete'}
                </button>
            </div>

            {isCompleted && (
                <ReflectionForm day={dayNumber} />
            )}
        </div>
    );
};

export default DayView;
