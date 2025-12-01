import React, { createContext, useContext, type ReactNode } from 'react';

interface DateContextType {
    currentDate: Date;
}

const DateContext = createContext<DateContextType | undefined>(undefined);

export const DateProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    // In production, we just use the real system time
    const currentDate = new Date();

    return (
        <DateContext.Provider value={{ currentDate }}>
            {children}
        </DateContext.Provider>
    );
};

export const useDate = () => {
    const context = useContext(DateContext);
    if (context === undefined) {
        throw new Error('useDate must be used within a DateProvider');
    }
    return context;
};
