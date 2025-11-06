import React, { useEffect } from 'react';
import { KeyboardIcon } from './icons/KeyboardIcon';

interface KeyboardShortcutsHelpProps {
  onClose: () => void;
}

const Shortcut: React.FC<{ keys: string, description: string }> = ({ keys, description }) => (
    <li className="flex justify-between items-center py-2.5 border-b border-slate-200 dark:border-slate-700 last:border-b-0">
        <span className="text-sm text-slate-700 dark:text-slate-300">{description}</span>
        <div className="flex items-center gap-1">
            {keys.split('+').map(key => (
                <kbd key={key} className="px-2 py-1 text-xs font-semibold text-slate-600 bg-slate-200 dark:text-slate-300 dark:bg-slate-700 rounded-md border-b-2 border-slate-300 dark:border-slate-600">{key.trim()}</kbd>
            ))}
        </div>
    </li>
);

const KeyboardShortcutsHelp: React.FC<KeyboardShortcutsHelpProps> = ({ onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in-fast"
        onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-md"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3">
          <KeyboardIcon className="w-6 h-6 text-indigo-600" />
          <h2 className="text-lg font-bold">Keyboard Shortcuts</h2>
        </div>
        <div className="p-5">
          <ul className="space-y-1">
            <Shortcut keys="?" description="Show this help menu" />
            <li className="h-4"></li>
            <Shortcut keys="W" description="New Workstream" />
            <Shortcut keys="P" description="New Project (in first workstream)" />
            <Shortcut keys="N" description="New Task (in first roadmap step)" />
             <li className="h-4"></li>
            <Shortcut keys="Cmd + Enter" description="Save and close forms" />
            <Shortcut keys="Esc" description="Cancel / Close forms &amp; menus" />
          </ul>
        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 text-right rounded-b-lg">
            <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
                Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default KeyboardShortcutsHelp;
