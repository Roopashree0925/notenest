import { useEffect, useState } from 'react';

function firstTheme() {
  try {
    const saved = localStorage.getItem('notenest-theme');
    if (saved) return saved;
  } catch {
    // storage can be blocked; fall back to the system setting
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState(firstTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('notenest-theme', theme);
    } catch {
      // not important if it cannot be saved
    }
  }, [theme]);

  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}
