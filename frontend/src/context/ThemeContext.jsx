import React, { createContext, useContext, useState, useEffect } from 'react';
import { THEMES, DEFAULT_THEME } from '../config/themes';

export { THEMES };

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [activeTheme, setActiveTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('pramiti_active_theme');
      return saved && THEMES[saved] ? saved : DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activeTheme);
    try {
      localStorage.setItem('pramiti_active_theme', activeTheme);
    } catch {}
  }, [activeTheme]);

  const toggleTheme = () => {
    setActiveTheme((prev) => (prev === 'carbon' ? 'paper' : 'carbon'));
  };

  return (
    <ThemeContext.Provider
      value={{
        activeTheme,
        activeThemeObj: THEMES[activeTheme] || THEMES[DEFAULT_THEME],
        changeTheme: (id) => THEMES[id] && setActiveTheme(id),
        toggleTheme,
        themes: THEMES,
      }}
    >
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
