import React, { createContext, useContext, useState, useEffect } from 'react';
import { THEMES } from '../config/themes';

export { THEMES };

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [activeTheme, setActiveTheme] = useState(() => {
    const saved = localStorage.getItem('pramiti_active_theme');
    return saved && THEMES[saved] ? saved : 'obsidian-platinum';
  });

  const activeThemeObj = THEMES[activeTheme] || THEMES['obsidian-platinum'];

  useEffect(() => {
    const themeObj = THEMES[activeTheme] || THEMES['obsidian-platinum'];
    localStorage.setItem('pramiti_active_theme', activeTheme);
    
    document.documentElement.setAttribute('data-theme', activeTheme);
    document.documentElement.style.setProperty('--bg-root', themeObj.bgRoot || themeObj.colors?.background);
    document.documentElement.style.setProperty('--bg-card', themeObj.bgCard || themeObj.colors?.sidebar);
    document.documentElement.style.setProperty('--border-color', themeObj.border || themeObj.colors?.cardBorder);
    document.documentElement.style.setProperty('--primary', themeObj.primary || themeObj.colors?.buttonPrimaryBg);
    document.documentElement.style.setProperty('--primary-hover', themeObj.primaryHover || '#1e293b');
    document.documentElement.style.setProperty('--primary-text', themeObj.primaryText || themeObj.colors?.buttonPrimaryText);
    document.documentElement.style.setProperty('--secondary-bg', themeObj.secondaryBg || themeObj.colors?.inputBg);
    document.documentElement.style.setProperty('--secondary-text', themeObj.secondaryText || themeObj.colors?.textPrimary);
    document.documentElement.style.setProperty('--badge-bg', themeObj.badgeBg || themeObj.colors?.selectorBg);
    document.documentElement.style.setProperty('--badge-border', themeObj.badgeBorder || themeObj.colors?.selectorBorder);
    document.documentElement.style.setProperty('--badge-text', themeObj.badgeText || themeObj.colors?.selectorText);

    // Aliases for compatibility
    document.documentElement.style.setProperty('--primary-color', themeObj.primary || themeObj.colors?.buttonPrimaryBg);

    if (themeObj.colors) {
      document.documentElement.style.setProperty('--text-primary', themeObj.colors.textPrimary);
      document.documentElement.style.setProperty('--text-secondary', themeObj.colors.textSecondary);
      document.documentElement.style.setProperty('--text-muted', themeObj.colors.textMuted);
      document.documentElement.style.setProperty('--button-primary-bg', themeObj.colors.buttonPrimaryBg);
      document.documentElement.style.setProperty('--button-primary-text', themeObj.colors.buttonPrimaryText);
      document.documentElement.style.setProperty('--button-secondary-bg', themeObj.colors.buttonSecondaryBg);
      document.documentElement.style.setProperty('--button-secondary-text', themeObj.colors.buttonSecondaryText);
      document.documentElement.style.setProperty('--selector-bg', themeObj.colors.selectorBg);
      document.documentElement.style.setProperty('--selector-border', themeObj.colors.selectorBorder);
      document.documentElement.style.setProperty('--selector-text', themeObj.colors.selectorText);
      document.documentElement.style.setProperty('--input-bg', themeObj.colors.inputBg);
      document.documentElement.style.setProperty('--input-border', themeObj.colors.inputBorder);
      document.documentElement.style.setProperty('--input-text', themeObj.colors.inputText);
      document.documentElement.style.setProperty('--input-placeholder', themeObj.colors.inputPlaceholder);
      document.documentElement.style.setProperty('--modal-bg', themeObj.colors.modalBg);
      document.documentElement.style.setProperty('--modal-header', themeObj.colors.modalHeader);
      document.documentElement.style.setProperty('--modal-label', themeObj.colors.modalLabel);
      document.documentElement.style.setProperty('--modal-input-bg', themeObj.colors.modalInputBg);
      document.documentElement.style.setProperty('--modal-input-border', themeObj.colors.modalInputBorder);
      document.documentElement.style.setProperty('--modal-input-text', themeObj.colors.modalInputText);
      document.documentElement.style.setProperty('--hero-title', themeObj.colors.heroTitle);
      document.documentElement.style.setProperty('--hero-subtitle', themeObj.colors.heroSubtitle);
    }
  }, [activeTheme]);

  const changeTheme = (themeKey) => {
    if (THEMES[themeKey]) {
      setActiveTheme(themeKey);
    }
  };

  return (
    <ThemeContext.Provider value={{ activeTheme, activeThemeObj, changeTheme, themes: THEMES }}>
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
