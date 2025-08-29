import React from 'react';
import { SunIcon, MoonIcon, ChefHatIcon } from './icons/Icons';

interface HeaderProps {
  onToggleTheme: () => void;
  theme: 'light' | 'dark';
}

const Header: React.FC<HeaderProps> = ({ onToggleTheme, theme }) => {
  return (
    <header className="py-4 px-4 sm:px-6 max-w-3xl mx-auto sticky top-0 bg-gray-50/90 dark:bg-gray-950/90 backdrop-blur-sm z-10 border-b border-gray-200 dark:border-gray-800">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
            <div className="bg-green-100 dark:bg-green-900 p-2 rounded-lg">
                <ChefHatIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            Ojas
          </h1>
        </div>
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          {theme === 'light' ? <MoonIcon className="w-6 h-6" /> : <SunIcon className="w-6 h-6" />}
        </button>
      </div>
    </header>
  );
};

export default Header;