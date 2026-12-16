'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { cn } from '@/lib/utils';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('deva-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('deva-theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('deva-theme', 'dark');
      setIsDark(true);
    }
  };

  if (!mounted) {
    return (
      <div className={cn('w-9 h-9 rounded-lg border border-transparent', className)} />
    );
  }

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={cn(
        'inline-flex items-center justify-center w-9 h-9 rounded-lg border border-deva-border dark:border-slate-700 bg-white dark:bg-slate-800 text-deva-muted dark:text-slate-300 hover:bg-deva-light dark:hover:bg-slate-700 transition-all duration-200 shadow-sm',
        className
      )}
      title={isDark ? 'Koyu Tema Aktif (Açık Temaya Geç)' : 'Açık Tema Aktif (Koyu Temaya Geç)'}
      aria-label="Tema Değiştir"
    >
      {/* Koyu temadayken Ay (Moon), Açık temadayken Güneş (Sun) */}
      {isDark ? (
        <Moon className="w-4 h-4 text-blue-400 transition-transform rotate-0 hover:-rotate-12" />
      ) : (
        <Sun className="w-4 h-4 text-amber-500 transition-transform rotate-0 hover:rotate-45" />
      )}
    </button>
  );
};
