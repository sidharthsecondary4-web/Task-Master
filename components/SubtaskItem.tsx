import React, { useState, useRef, useEffect } from 'react';
import { Subtask } from '../types';
import { CheckIcon } from './icons/CheckIcon';
import { EditIcon } from './icons/EditIcon';
import { DeleteIcon } from './icons/DeleteIcon';

interface SubtaskItemProps {
  subtask: Subtask;
  onToggle: (subtaskId: string) => void;
  onEdit: (subtaskId: string, newText: string) => void;
  onDelete: (subtaskId: string) => void;
}

const SubtaskItem: React.FC<SubtaskItemProps> = ({ subtask, onToggle, onEdit, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(subtask.text);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
        inputRef.current?.focus();
        inputRef.current?.select();
    }
  }, [isEditing]);
  
  const handleSave = () => {
    if (editText.trim() && editText.trim() !== subtask.text) {
        onEdit(subtask.id, editText.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || ((e.metaKey || e.ctrlKey) && e.key === 'Enter')) {
        handleSave();
    }
    if (e.key === 'Escape') {
        setEditText(subtask.text);
        setIsEditing(false);
    }
  };

  return (
    <div className="flex items-center gap-2 group p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700/50">
      <button
        onClick={() => onToggle(subtask.id)}
        className={`w-4 h-4 flex-shrink-0 rounded border-2 flex items-center justify-center transition-colors ${
          subtask.completed
            ? 'bg-indigo-500 border-indigo-500'
            : 'border-slate-300 dark:border-slate-500 hover:border-indigo-400'
        }`}
        aria-label={subtask.completed ? 'Mark subtask as incomplete' : 'Mark subtask as complete'}
      >
        {subtask.completed && <CheckIcon className="w-3 h-3 text-white" strokeWidth="4"/>}
      </button>

      {isEditing ? (
        <input
            ref={inputRef}
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className="flex-grow bg-transparent border-b border-indigo-500 focus:outline-none text-sm"
        />
      ) : (
        <span className={`flex-grow text-sm ${subtask.completed ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-600 dark:text-slate-300'}`}>
            {subtask.text}
        </span>
      )}

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => setIsEditing(true)} className="p-1 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full" aria-label="Edit subtask">
            <EditIcon className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(subtask.id)} className="p-1 text-slate-500 hover:text-rose-600 dark:hover:text-rose-500 rounded-full" aria-label="Delete subtask">
            <DeleteIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default SubtaskItem;
