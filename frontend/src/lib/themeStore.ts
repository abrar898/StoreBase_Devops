import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
    theme: 'dark' | 'light' | 'system';
    accentColor: string;
    setTheme: (theme: 'dark' | 'light' | 'system') => void;
    setAccentColor: (color: string) => void;
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            theme: 'dark',
            accentColor: '#6366f1',
            setTheme: (theme) => {
                set({ theme });
                applyTheme(theme);
            },
            setAccentColor: (accentColor) => {
                set({ accentColor });
                applyAccentColor(accentColor);
            },
        }),
        {
            name: 'theme-storage',
        }
    )
);

// Apply theme to document
export const applyTheme = (theme: 'dark' | 'light' | 'system') => {
    const root = document.documentElement;

    let effectiveTheme = theme;
    if (theme === 'system') {
        effectiveTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    if (effectiveTheme === 'light') {
        root.style.setProperty('--bg-dark', '248 250 252');
        root.style.setProperty('--bg-card', '255 255 255');
        root.style.setProperty('--bg-hover', '241 245 249');
        root.style.setProperty('--text-primary', '15 23 42');
        root.style.setProperty('--text-secondary', '100 116 139');
        root.style.setProperty('--border-color', '226 232 240');
    } else {
        root.style.setProperty('--bg-dark', '15 23 42');
        root.style.setProperty('--bg-card', '30 41 59');
        root.style.setProperty('--bg-hover', '51 65 85');
        root.style.setProperty('--text-primary', '248 250 252');
        root.style.setProperty('--text-secondary', '148 163 184');
        root.style.setProperty('--border-color', '51 65 85');
    }
};

// Apply accent color
export const applyAccentColor = (color: string) => {
    const root = document.documentElement;

    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    root.style.setProperty('--primary', `${r} ${g} ${b}`);

    // Create gradient
    const gradientEnd = adjustColor(color, -20);
    root.style.setProperty('--gradient-primary', `linear-gradient(135deg, ${color}, ${gradientEnd})`);
};

// Darken/lighten color
const adjustColor = (color: string, amount: number): string => {
    const hex = color.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substring(0, 2), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substring(2, 4), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substring(4, 6), 16) + amount));
    return `rgb(${r}, ${g}, ${b})`;
};

// Initialize theme on load
export const initializeTheme = () => {
    const stored = localStorage.getItem('theme-storage');
    if (stored) {
        try {
            const { state } = JSON.parse(stored);
            if (state.theme) applyTheme(state.theme);
            if (state.accentColor) applyAccentColor(state.accentColor);
        } catch (e) {
            console.error('Failed to parse theme storage');
        }
    }
};
