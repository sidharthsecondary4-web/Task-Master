import React, { useState, useRef, useEffect } from 'react';
import { InboxNote } from '../types';
import { EditIcon } from './icons/EditIcon';
import { DeleteIcon } from './icons/DeleteIcon';
import { MoveIcon } from './icons/MoveIcon';

interface InboxNoteCardProps {
  note: InboxNote;
  allProjects: { id: string; title: string; workstreamTitle: string }[];
  onEdit: (noteId: string, updates: { content?: string; category?: string }) => void;
  onDelete: (noteId: string) => void;
  onMoveToProject: (noteId: string, projectId: string) => void;
}

const InboxNoteCard: React.FC<InboxNoteCardProps> = ({ note, allProjects, onEdit, onDelete, onMoveToProject }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const [editContent, setEditContent] = useState(note.content);
  const [editCategory, setEditCategory] = useState(note.category || '');
  
  const cardRef = useRef<HTMLDivElement>(null);
  const moveButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showMoveMenu && cardRef.current && !cardRef.current.contains(event.target as Node)) {
        setShowMoveMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMoveMenu]);

  const handleSave = () => {
    const contentChanged = editContent.trim() !== note.content;
    const categoryChanged = (editCategory.trim() || undefined) !== note.category;
    if (editContent.trim() && (contentChanged || categoryChanged)) {
        onEdit(note.id, {
            content: editContent.trim(),
            category: editCategory.trim() || undefined
        });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      handleSave();
    }
    if (e.key === 'Escape') {
      setIsEditing(false);
      setEditContent(note.content);
      setEditCategory(note.category || '');
    }
  };

  const handleMove = (projectId: string) => {
    onMoveToProject(note.id, projectId);
    setShowMoveMenu(false);
  }

  return (
    <div ref={cardRef} className="bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700/50 group">
      {isEditing ? (
        <div onKeyDown={handleKeyDown} className="space-y-2">
            <textarea 
                value={editContent} 
                onChange={e => setEditContent(e.target.value)} 
                className="w-full text-sm bg-slate-100 dark:bg-slate-700/50 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                rows={3}
                autoFocus
            />
            <input 
                type="text"
                value={editCategory}
                onChange={e => setEditCategory(e.target.value)}
                placeholder="Category (e.g. #marketing)"
                className="w-full bg-slate-100 dark:bg-slate-700/50 text-xs p-1.5 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
             <div className="flex justify-end items-center gap-2 pt-1">
              <button onClick={() => setIsEditing(false)} className="px-3 py-1 text-xs font-semibold rounded-md text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-600">Cancel</button>
              <button onClick={handleSave} className="px-3 py-1 text-xs font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700">Save</button>
            </div>
        </div>
      ) : (
        <div className="flex justify-between items-start">
            <div className="flex-grow min-w-0">
                <p className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">{note.content}</p>
                {note.category && (
                    <span className="mt-2 inline-block bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 text-xs font-medium px-2 py-0.5 rounded-full">{note.category}</span>
                )}
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-4">
                <div className="relative">
                    <button ref={moveButtonRef} onClick={() => setShowMoveMenu(!showMoveMenu)} className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full" title="Move note to project">
                        <MoveIcon className="w-4 h-4" />
                    </button>
                    {showMoveMenu && (
                        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 z-10 max-h-60 overflow-y-auto animate-fade-in-fast">
                            <div className="p-2 text-xs font-semibold text-slate-500 dark:text-slate-400">Move to Project...</div>
                            {allProjects.length > 0 ? allProjects.map(p => (
                                <button key={p.id} onClick={() => handleMove(p.id)} className="w-full text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                                    <span className="font-medium">{p.title}</span>
                                    <span className="text-xs text-slate-400 dark:text-slate-500 ml-2">in {p.workstreamTitle}</span>
                                </button>
                            )) : <div className="px-3 py-2 text-sm text-slate-500">No projects available.</div>}
                        </div>
                    )}
                </div>
                <button onClick={() => setIsEditing(true)} className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full" title="Edit note">
                    <EditIcon className="w-4 h-4" />
                </button>
                <button onClick={() => onDelete(note.id)} className="p-1.5 text-slate-500 hover:text-rose-600 dark:hover:text-rose-500 rounded-full" title="Delete note">
                    <DeleteIcon className="w-4 h-4" />
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default InboxNoteCard;
