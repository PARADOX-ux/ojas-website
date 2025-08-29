import React from 'react';
import { SettingsIcon, TrashIcon } from './icons/Icons';

interface SettingsProps {
  onClearCache: () => void;
}

const Settings: React.FC<SettingsProps> = ({ onClearCache }) => {

  const handleClearClick = () => {
    if (window.confirm('Are you sure you want to clear all generated recipes? This action cannot be undone.')) {
      onClearCache();
    }
  };

  return (
    <div className="p-4 animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-2">
        <SettingsIcon className="w-6 h-6" />
        Settings
      </h2>

      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Data Management</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4">
            Clear temporary recipe data to get fresh suggestions. This will not affect your favorites or shopping list.
        </p>
        <button 
            onClick={handleClearClick}
            className="flex items-center gap-2 text-sm bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors"
        >
            <TrashIcon className="w-4 h-4" />
            Clear Recipe Cache
        </button>
      </div>
    </div>
  );
};

export default Settings;
