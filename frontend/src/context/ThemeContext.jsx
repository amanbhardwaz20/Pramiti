import React, { createContext, useContext, useState, useEffect } from 'react';
import { THEMES } from '../config/themes';

export { THEMES };

const ThemeContext = createContext();

const DEFAULT_THEME_ID = 'noir-solar';

export function ThemeProvider({ children }) {
  const [activeTheme, setActiveTheme] = useState(() => {
    const saved = localStorage.getItem('pramiti_active_theme');
    return saved && THEMES[saved] ? saved : DEFAULT_THEME_ID;
  });

  const activeThemeObj = THEMES[activeTheme] || THEMES[DEFAULT_THEME_ID];

  useEffect(() => {
    const themeObj = THEMES[activeTheme] || THEMES[DEFAULT_THEME_ID];
    localStorage.setItem('pramiti_active_theme', activeTheme);
    
    document.documentElement.setAttribute('data-theme', activeTheme);
    document.documentElement.style.setProperty('--bg-root', themeObj.bgRoot || themeObj.colors?.background);
    document.documentElement.style.setProperty('--bg-card', themeObj.bgCard || themeObj.colors?.sidebar);
    document.documentElement.style.setProperty('--border-color', themeObj.border || themeObj.colors?.cardBorder);
    document.documentElement.style.setProperty('--primary', themeObj.primary || themeObj.colors?.buttonPrimaryBg);
    document.documentElement.style.setProperty('--primary-hover', themeObj.primaryHover || '#FDE047');
    document.documentElement.style.setProperty('--primary-text', themeObj.primaryText || themeObj.colors?.buttonPrimaryText);
    document.documentElement.style.setProperty('--secondary-bg', themeObj.secondaryBg || themeObj.colors?.inputBg);
    document.documentElement.style.setProperty('--secondary-text', themeObj.secondaryText || themeObj.colors?.textPrimary);
    document.documentElement.style.setProperty('--badge-bg', themeObj.badgeBg || themeObj.colors?.selectorBg);
    document.documentElement.style.setProperty('--badge-border', themeObj.badgeBorder || themeObj.colors?.selectorBorder);
    document.documentElement.style.setProperty('--badge-text', themeObj.badgeText || themeObj.colors?.selectorText);

    // Aliases for compatibility
    document.documentElement.style.setProperty('--primary-color', themeObj.primary || themeObj.colors?.buttonPrimaryBg);

    if (themeObj.colors) {
      if (themeObj.colors.accentPrimary) {
        document.documentElement.style.setProperty('--accent-primary', themeObj.colors.accentPrimary);
      }
      if (themeObj.colors.accentSecondary) {
        document.documentElement.style.setProperty('--accent-secondary', themeObj.colors.accentSecondary);
      }
      if (themeObj.colors.accentContrast) {
        document.documentElement.style.setProperty('--accent-contrast', themeObj.colors.accentContrast);
      }
      if (themeObj.colors.accentSoft) {
        document.documentElement.style.setProperty('--accent-soft', themeObj.colors.accentSoft);
      }
      if (themeObj.colors.accentBorder) {
        document.documentElement.style.setProperty('--accent-border', themeObj.colors.accentBorder);
      }
      if (themeObj.colors.accentGlow) {
        document.documentElement.style.setProperty('--accent-primary-glow', themeObj.colors.accentGlow);
      }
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
