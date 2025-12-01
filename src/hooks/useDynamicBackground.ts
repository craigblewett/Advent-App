import { useMemo } from 'react';

export const useDynamicBackground = (day: number) => {
    const gradient = useMemo(() => {
        // Clamp day between 1 and 24
        const currentDay = Math.max(1, Math.min(24, day));

        // Define keyframes for the sky colors
        // Top color stays relatively dark/blue until the very end
        // Bottom color shifts from dark blue -> purple -> red -> orange -> yellow/blue

        let topColor = '#0b1026'; // Deep space blue
        let bottomColor = '#2b32b2'; // Dark blue

        if (currentDay <= 10) {
            // Phase 1: Deep Night (Days 1-10)
            // Bottom color shifts slightly lighter blue
            // No major change, just subtle
            // #2b32b2 -> #3b42c2
            bottomColor = '#2b32b2';
        } else if (currentDay <= 18) {
            // Phase 2: Astronomical Dawn (Days 11-18)
            // Bottom turns purple/indigo
            // #2b32b2 -> #4a2c40
            const progress = (currentDay - 10) / 8;
            bottomColor = interpolateColor('#2b32b2', '#5d3b58', progress);
        } else if (currentDay <= 23) {
            // Phase 3: Nautical/Civil Dawn (Days 19-23)
            // Bottom turns reddish/orange
            // #4a2c40 -> #fd5e53
            const progress = (currentDay - 18) / 5;
            bottomColor = interpolateColor('#5d3b58', '#fd5e53', progress);
            topColor = interpolateColor('#0b1026', '#1c2540', progress); // Top gets slightly lighter
        } else {
            // Phase 4: Sunrise (Day 24)
            // Bright morning sky
            topColor = '#4CA1AF';
            bottomColor = '#C4E0E5';
        }

        return `linear-gradient(to bottom, ${topColor}, ${bottomColor})`;
    }, [day]);

    return gradient;
};

// Helper to interpolate hex colors
const interpolateColor = (color1: string, color2: string, factor: number) => {
    const result = color1.slice(1).match(/.{2}/g)!.map((hex, i) => {
        const v1 = parseInt(hex, 16);
        const v2 = parseInt(color2.slice(1).match(/.{2}/g)![i], 16);
        const val = Math.round(v1 + (v2 - v1) * factor);
        return val.toString(16).padStart(2, '0');
    });
    return `#${result.join('')}`;
};
