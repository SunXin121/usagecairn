import React, { createContext, useCallback, useEffect, useState } from 'react';

export const ThemeContext = createContext(null);

function resolveThemeValue(theme) {
  if (theme === 'dark' || theme === 'light') return theme;
  return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage?.getItem('token-pulse-theme') || 'system';
    } catch {
      return 'system';
    }
  });
  const [resolvedTheme, setResolvedTheme] = useState(() => resolveThemeValue(theme));

  useEffect(() => {
    const apply = () => {
      const resolved = resolveThemeValue(theme);
      setResolvedTheme(resolved);
      document.documentElement.classList.toggle('dark', resolved === 'dark');
    };
    apply();
    try {
      window.localStorage?.setItem('token-pulse-theme', theme);
    } catch (_) {
      // Ignore storage access errors.
    }
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (theme === 'system' && mq?.addEventListener) {
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
    return undefined;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (resolveThemeValue(prev) === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
