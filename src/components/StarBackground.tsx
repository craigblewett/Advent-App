import React, { useMemo } from 'react';
import '../styles/StarBackground.css';

interface Star {
    id: number;
    top: string;
    left: string;
    size: string;
    duration: string;
    delay: string;
}

const StarBackground: React.FC = () => {
    const stars = useMemo(() => {
        const count = 100; // Number of stars
        const newStars: Star[] = [];
        for (let i = 0; i < count; i++) {
            newStars.push({
                id: i,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                size: `${Math.random() * 2 + 1}px`, // 1px to 3px
                duration: `${Math.random() * 3 + 2}s`, // 2s to 5s
                delay: `${Math.random() * 5}s`,
            });
        }
        return newStars;
    }, []);

    return (
        <div className="star-background">
            {stars.map((star) => (
                <div
                    key={star.id}
                    className="star"
                    style={{
                        top: star.top,
                        left: star.left,
                        width: star.size,
                        height: star.size,
                        '--duration': star.duration,
                        '--delay': star.delay,
                    } as React.CSSProperties}
                />
            ))}
        </div>
    );
};

export default StarBackground;
