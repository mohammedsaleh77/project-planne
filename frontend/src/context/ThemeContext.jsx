import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  // قراءة الثيم المخزن في localStorage أو تفضيلات النظام
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    // التحقق من تفضيلات النظام
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // تطبيق الثيم على عنصر html
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  // دالة لتبديل الثيم مع أنيميشن
  const toggleTheme = () => {
    // إضافة تأثير حركي عند التبديل
    const transition = document.createElement('style');
    transition.textContent = `
      * {
        transition: background-color 0.3s ease-in-out, 
                    border-color 0.2s ease-in-out,
                    color 0.2s ease-in-out !important;
      }
    `;
    document.head.appendChild(transition);
    
    setTimeout(() => {
      document.head.removeChild(transition);
    }, 300);
    
    setIsDark(prev => !prev);
  };

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}