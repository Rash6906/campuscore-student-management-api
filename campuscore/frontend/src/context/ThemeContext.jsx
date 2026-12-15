import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'campuscore-theme';
const ThemeContext = createContext(null);

function initialTheme() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (e) { /* storage unavailable */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// SVG charts need real colour values, so they live here per theme.
// Categorical slots are in fixed order and were checked for colour-blind separation.
const CHART = {
  light: {
    grid: 'rgba(23, 36, 58, 0.08)', tick: '#5B6B82', surface: '#FFFFFF', text: '#17243A',
    line: '#2F7FD4', lineSoft: '#6CA6D9', other: '#9AA9BD',
    series: ['#2F7FD4', '#0F9F86', '#7A63E0', '#E59A2E', '#E0688F'],
    ramp: ['#DCEAF7', '#A9CBEA', '#6CA6D9', '#2F7FD4', '#17243A'],
  },
  dark: {
    grid: 'rgba(169, 185, 204, 0.12)', tick: '#A9B9CC', surface: '#13203A', text: '#F3F7FC',
    line: '#80B9EA', lineSoft: '#3D8FE6', other: '#6C7F99',
    series: ['#3D8FE6', '#10A88F', '#9482F0', '#C98620', '#E2608F'],
    ramp: ['#24405F', '#2F6FA8', '#4E9BDC', '#80B9EA', '#DCEAF7'],
  },
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEY, theme); } catch (e) { /* ignore */ }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), []);
  const value = useMemo(() => ({ theme, setTheme, toggleTheme, chart: CHART[theme] }), [theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
