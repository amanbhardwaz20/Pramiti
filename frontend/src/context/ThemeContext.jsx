import React, { createContext, useContext, useState, useEffect } from 'react';

export const THEMES = {
  'cyber-emerald': {
    id: 'cyber-emerald',
    name: 'Cyber Emerald',
    desc: 'Dark Obsidian + Emerald Green Accent',
    bgRoot: '#0B0F17',
    bgCard: '#111827',
    border: '#1F2937',
    primary: '#059669',
    primaryHover: '#10B981',
    primaryText: '#FFFFFF',
    secondaryBg: '#1F2937',
    badgeBg: '#064E3B',
    badgeText: '#34D399',
    previewGradient: 'from-[#059669] to-[#34D399]',
  },
  'midnight-indigo': {
    id: 'midnight-indigo',
    name: 'Midnight Indigo',
    desc: 'Cosmic Navy + Deep Violet Accent',
    bgRoot: '#0A0D18',
    bgCard: '#111827',
    border: '#1E293B',
    primary: '#4F46E5',
    primaryHover: '#6366F1',
    primaryText: '#FFFFFF',
    secondaryBg: '#1E293B',
    badgeBg: '#312E81',
    badgeText: '#A5B4FC',
    previewGradient: 'from-[#4F46E5] to-[#A5B4FC]',
  },
  'brushed-copper': {
    id: 'brushed-copper',
    name: 'Brushed Copper',
    desc: 'Matte Carbon + Warm Amber/Gold Accent',
    bgRoot: '#121212',
    bgCard: '#1E1E1E',
    border: '#2D2D2D',
    primary: '#D97706',
    primaryHover: '#FBBF24',
    primaryText: '#FFFFFF',
    secondaryBg: '#2A2A2A',
    badgeBg: '#451A03',
    badgeText: '#FCD34D',
    previewGradient: 'from-[#D97706] to-[#FCD34D]',
  },
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [activeTheme, setActiveTheme] = useState(() => {
    const saved = localStorage.getItem('pramiti_theme_preference');
    return saved && THEMES[saved] ? saved : 'cyber-emerald';
  });

  useEffect(() => {
    const themeObj = THEMES[activeTheme] || THEMES['cyber-emerald'];
    localStorage.setItem('pramiti_theme_preference', activeTheme);
    
    document.documentElement.setAttribute('data-theme', activeTheme);
    document.documentElement.style.setProperty('--bg-root', themeObj.bgRoot);
    document.documentElement.style.setProperty('--bg-card', themeObj.bgCard);
    document.documentElement.style.setProperty('--border-color', themeObj.border);
    document.documentElement.style.setProperty('--primary-color', themeObj.primary);
    document.documentElement.style.setProperty('--primary-hover', themeObj.primaryHover);
    document.documentElement.style.setProperty('--primary-text', themeObj.primaryText);
    document.documentElement.style.setProperty('--secondary-bg', themeObj.secondaryBg);
    document.documentElement.style.setProperty('--badge-bg', themeObj.badgeBg);
    document.documentElement.style.setProperty('--badge-text', themeObj.badgeText);
  }, [activeTheme]);

  const changeTheme = (themeKey) => {
    if (THEMES[themeKey]) {
      setActiveTheme(themeKey);
    }
  };

  return (
    <ThemeContext.Provider value={{ activeTheme, changeTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
}
