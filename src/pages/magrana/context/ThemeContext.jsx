import React, { useEffect, useState } from 'react';

import { ThemeContext } from './ThemeContextObject';

export const ThemeProvider = ({ children }) => {
    // Check localStorage or default to 'light'
    const [theme, setTheme] = useState(() => {
        if (typeof window !== 'undefined' && localStorage.getItem('theme')) {
            return localStorage.getItem('theme');
        }
        return 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;

        // Remove both classes first to ensure clean slate
        root.classList.remove('light', 'dark');
        document.body.classList.remove('light', 'dark');

        // Add the current theme class
        root.classList.add(theme);
        document.body.classList.add(theme);

        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
