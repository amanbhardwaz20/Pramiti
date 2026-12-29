import React, { createContext, useContext, useState } from 'react';

export const THEMES = {};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [activeTheme, setActiveTheme] = useState('default');

  return (
    <ThemeContext.Provider
      value={{
        activeTheme,
        activeThemeObj: {},
        changeTheme: setActiveTheme,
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
