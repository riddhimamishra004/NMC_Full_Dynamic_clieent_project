import { createContext, useContext, useEffect } from 'react';

const ThemeContext = createContext();

// NMC is a permanent dark forest-green luxury theme — no light mode toggle.
export function ThemeProvider({ children }) {
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: 'dark', toggleTheme: () => {} }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
