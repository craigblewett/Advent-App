import { useUser } from '../context/UserContext';

export const useProgress = () => {
    const { currentUser, updateProgress } = useUser();

    // If no user is logged in, return empty state
    if (!currentUser) {
        return {
            completedDays: [],
            streak: 0,
            markDayComplete: async () => { },
        };
    }

    const completedDays = currentUser.completedDays || [];

    // Calculate streak based on completed days count for now
    // In an Advent calendar, doing days 1, 2, 3 implies a streak.
    const streak = completedDays.length;

    const markDayComplete = async (dayNumber: number) => {
        if (completedDays.includes(dayNumber)) {
            return;
        }
        await updateProgress(dayNumber);
    };

    return {
        completedDays,
        streak,
        markDayComplete,
    };
};
