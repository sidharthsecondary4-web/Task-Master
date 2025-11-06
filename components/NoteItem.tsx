import React, { useState, useRef, useEffect } from 'react';
import { Note } from '../types';
import { PinIcon } from './icons/PinIcon';
import { EditIcon } from './icons/EditIcon';
import { DeleteIcon } from './icons/DeleteIcon';

interface NoteItemProps {
  note: Note;
  onEdit: (noteId: string, newText: string) => void;
  onDelete: (noteId: string) => void;
}

const NoteItem: React.FC<NoteItemProps> = ({ note, onEdit, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(note.text);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    
    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isEditing]);
    
    const handleSave = () => {
        if (editText.trim() && editText.trim() !== note.text) {
            onEdit(note.id, editText.trim());
        }
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditText(note.text);
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            handleSave();
        }
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSave();
        }
        if (e.key === 'Escape') {
            handleCancel();
        }
    };

  return (
    <div className="flex items-start gap-3 p-2 group bg-white/50 dark:bg-slate-900/20 rounded-md">
      <PinIcon className="w-4 h-4 text-slate-400 dark:text-slate-500 mt-1 flex-shrink-0" />
      <div className="flex-grow">
        {isEditing ? (
            <textarea
                ref={inputRef}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                className="w-full text-sm bg-transparent border border-indigo-500 rounded-md p-1 focus:outline-none resize-none"
                rows={2}
            />
        ) : (
            <p className="text-sm text-slate-700 dark:text-slate-300">{note.text}</p>
        )}
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={() => setIsEditing(true)} className="p-1 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full" aria-label="Edit note">
            <EditIcon className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(note.id)} className="p-1 text-slate-500 hover:text-rose-600 dark:hover:text-rose-500 rounded-full" aria-label="Delete note">
            <DeleteIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default NoteItem;
