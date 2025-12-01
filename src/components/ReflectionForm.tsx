import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import '../styles/ReflectionForm.css';

interface ReflectionFormProps {
    day: number;
    onSubmitted?: () => void;
}

const ReflectionForm: React.FC<ReflectionFormProps> = ({ day, onSubmitted }) => {
    const { currentUser } = useUser();
    const [text, setText] = useState('');
    const [status, setStatus] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!currentUser) return null;

    const handleSubmit = async () => {
        if (!text.trim()) return;

        setIsSubmitting(true);
        setStatus('Sharing...');

        try {
            const response = await fetch('http://localhost:3001/api/reflections', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: currentUser.id,
                    userName: currentUser.name,
                    day,
                    text
                })
            });

            if (response.ok) {
                setStatus('Shared successfully!');
                setText('');
                if (onSubmitted) onSubmitted();
            } else {
                setStatus('Failed to share.');
            }
        } catch (error) {
            console.error(error);
            setStatus('Error sharing reflection.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="reflection-form-container">
            <h3>Share a Reflection</h3>
            <p className="reflection-prompt">
                What stood out to you today? Share a thought with the community.
            </p>
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write your reflection here..."
                rows={4}
                disabled={isSubmitting}
            />
            <div className="reflection-actions">
                <span className="status-msg">{status}</span>
                <button
                    className="share-btn"
                    onClick={handleSubmit}
                    disabled={!text.trim() || isSubmitting}
                >
                    {isSubmitting ? 'Sharing...' : 'Share with Community'}
                </button>
            </div>
        </div>
    );
};

export default ReflectionForm;
