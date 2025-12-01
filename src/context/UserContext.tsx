import React, { createContext, useState, useContext, useEffect, type ReactNode } from 'react';

export interface User {
    id: string;
    name: string;
    completedDays: number[];
}

interface UserContextType {
    currentUser: User | null;
    login: (user: User) => void;
    logout: () => void;
    users: User[];
    refreshUsers: () => Promise<void>;
    updateProgress: (day: number) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('currentUser');
        return saved ? JSON.parse(saved) : null;
    });
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        refreshUsers();
    }, []);

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('currentUser');
        }
    }, [currentUser]);

    const refreshUsers = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/users');
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
                // Sync current user if they exist in the list
                if (currentUser) {
                    const updated = data.find((u: User) => u.id === currentUser.id);
                    if (updated) setCurrentUser(updated);
                }
            }
        } catch (error) {
            console.error('Failed to fetch users', error);
        }
    };

    const login = (user: User) => {
        setCurrentUser(user);
    };

    const logout = () => {
        setCurrentUser(null);
    };

    const updateProgress = async (day: number) => {
        if (!currentUser) return;

        try {
            // Optimistic update
            const updatedUser = { ...currentUser, completedDays: [...currentUser.completedDays, day] };
            setCurrentUser(updatedUser);

            const response = await fetch('http://localhost:3001/api/progress', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: currentUser.id, day })
            });

            if (response.ok) {
                const data = await response.json();
                setCurrentUser(data);
                refreshUsers(); // Update list for social page
            }
        } catch (error) {
            console.error('Failed to update progress', error);
        }
    };

    return (
        <UserContext.Provider value={{ currentUser, login, logout, users, refreshUsers, updateProgress }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};
