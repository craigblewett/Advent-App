import { useState, useEffect } from 'react';
import { useDate } from '../context/DateContext';

export const useUnlockLogic = () => {
    const [unlockedDays, setUnlockedDays] = useState<number>(0);
    const { currentDate } = useDate();

    useEffect(() => {
        const checkUnlockStatus = () => {
            const now = currentDate;
            const currentMonth = now.getMonth(); // 0-indexed, 11 is December
            const currentDay = now.getDate();

            // Normal logic
            if (currentMonth === 11) { // December
                // If it's past the 24th, all days are unlocked
                if (currentDay > 24) {
                    setUnlockedDays(24);
                } else {
                    setUnlockedDays(currentDay);
                }
            } else {
                // Outside December, everything is locked (0)
                setUnlockedDays(0);
            }
        };

        checkUnlockStatus();
    }, [currentDate]);

    return unlockedDays;
};
