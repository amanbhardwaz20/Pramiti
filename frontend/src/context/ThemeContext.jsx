import React, { createContext, useContext, useState, useEffect } from 'react';

export const THEMES = {
  'obsidian-platinum': {
    id: 'obsidian-platinum',
    name: 'Obsidian & Platinum',
    desc: 'Black, Graphite & White',
    bgRoot: '#050505',
    bgCard: '#121212',
    border: '#27272A',
    primary: '#FFFFFF',
    primaryHover: '#E4E4E7',
    primaryText: '#050505',
    secondaryBg: '#18181B',
    secondaryText: '#E4E4E7',
    badgeBg: '#18181B',
    badgeBorder: '#3F3F46',
    badgeText: '#F4F4F5',
    previewDots: ['#050505', '#121212', '#FFFFFF'],
  },
  'slate-liquid-silver': {
    id: 'slate-liquid-silver',
    name: 'Slate & Liquid Silver',
    desc: 'Steel, Slate & Silver',
    bgRoot: '#0F1115',
    bgCard: '#181B20',
    border: '#2A2F3B',
    primary: '#E2E8F0',
    primaryHover: '#F1F5F9',
    primaryText: '#0F1115',
    secondaryBg: '#212630',
    secondaryText: '#CBD5E1',
    badgeBg: '#1E232D',
    badgeBorder: '#475569',
    badgeText: '#F8FAFC',
    previewDots: ['#0F1115', '#181B20', '#E2E8F0'],
  },
  'charcoal-titanium': {
    id: 'charcoal-titanium',
    name: 'Charcoal & Titanium',
    desc: 'Matte Carbon, Ash & Titanium',
    bgRoot: '#121214',
    bgCard: '#1C1C20',
    border: '#2E2E35',
    primary: '#D4D4D8',
    primaryHover: '#E4E4E7',
    primaryText: '#121214',
    secondaryBg: '#25252B',
    secondaryText: '#D4D4D8',
    badgeBg: '#25252B',
    badgeBorder: '#52525B',
    badgeText: '#FAFAFA',
    previewDots: ['#121214', '#1C1C20', '#D4D4D8'],
  },
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [activeTheme, setActiveTheme] = useState(() => {
    const saved = localStorage.getItem('pramiti_active_theme');
    return saved && THEMES[saved] ? saved : 'obsidian-platinum';
  });

  useEffect(() => {
    const themeObj = THEMES[activeTheme] || THEMES['obsidian-platinum'];
    localStorage.setItem('pramiti_active_theme', activeTheme);
    
    document.documentElement.setAttribute('data-theme', activeTheme);
    document.documentElement.style.setProperty('--bg-root', themeObj.bgRoot);
    document.documentElement.style.setProperty('--bg-card', themeObj.bgCard);
    document.documentElement.style.setProperty('--border-color', themeObj.border);
    document.documentElement.style.setProperty('--primary', themeObj.primary);
    document.documentElement.style.setProperty('--primary-hover', themeObj.primaryHover);
    document.documentElement.style.setProperty('--primary-text', themeObj.primaryText);
    document.documentElement.style.setProperty('--secondary-bg', themeObj.secondaryBg);
    document.documentElement.style.setProperty('--secondary-text', themeObj.secondaryText);
    document.documentElement.style.setProperty('--badge-bg', themeObj.badgeBg);
    document.documentElement.style.setProperty('--badge-border', themeObj.badgeBorder);
    document.documentElement.style.setProperty('--badge-text', themeObj.badgeText);

    // Aliases for compatibility
    document.documentElement.style.setProperty('--primary-color', themeObj.primary);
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
