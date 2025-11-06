import React, { useState, useEffect, useRef } from 'react';
import { Task, Subtask, Note, Attachment, Priority } from '../types';
import { CheckIcon } from './icons/CheckIcon';
import SubtaskItem from './SubtaskItem';
import NoteItem from './NoteItem';
import AddAttachmentForm from './AddAttachmentForm';
import AttachmentChip from './AttachmentChip';
import { PaperclipIcon } from './icons/PaperclipIcon';
import DueDateBadge from './DueDateBadge';
import { FlagIcon } from './icons/FlagIcon';
import TagInput from './TagInput';
import { TagIcon } from './icons/TagIcon';
import { FocusIcon } from './icons/FocusIcon';
import { EditIcon } from './icons/EditIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import Celebration from './Celebration';


interface TaskItemProps {
  task: Task;
  onToggleTask: (taskId: string) => void;
  onEditTask: (taskId: string, newText: string) => void;
  onDeleteTask: (taskId:string) => void;
  onAddSubtask: (taskId: string, subtask: Omit<Subtask, 'id' | 'completed'>) => void;
  onToggleSubtask: (subtaskId: string) => void;
  onEditSubtask: (subtaskId: string, newText: string) => void;
  onDeleteSubtask: (subtaskId: string) => void;
  onAddTaskNote: (taskId: string, note: Omit<Note, 'id'>) => void;
  onEditTaskNote: (noteId: string, newText: string) => void;
  onDeleteTaskNote: (noteId: string) => void;
  onAddAttachment: (parentId: string, attachment: Omit<Attachment, 'id' | 'createdAt'>, parentType: 'project' | 'task') => void;
  onDeleteAttachment: (parentId: string, attachmentId: string, parentType: 'project' | 'task') => void;
  onPreviewAttachment: (attachment: Attachment) => void;
  onSetTaskPriority: (taskId: string, priority: Priority) => void;
  onSetTaskDueDate: (taskId: string, dueDate: string | null) => void;
  onUpdateTaskTags: (taskId: string, tags: string[]) => void;
  onSetFocus: (type: 'project' | 'task', id: string) => void;
  isJustCompleted?: boolean;
}

const priorityClasses: Record<Priority, { bg: string, text: string, ring: string }> = {
    high: { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-700 dark:text-rose-300', ring: 'ring-rose-300 dark:ring-rose-700' },
    medium: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300', ring: 'ring-amber-300 dark:ring-amber-700' },
    low: { bg: 'bg-sky-100 dark:bg-sky-900/30', text: 'text-sky-700 dark:text-sky-300', ring: 'ring-sky-300 dark:ring-sky-700' },
    none: { bg: 'bg-slate-100 dark:bg-slate-700/50', text: 'text-slate-500 dark:text-slate-400', ring: 'ring-slate-300 dark:ring-slate-600' }
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggleTask, onEditTask, onSetFocus, isJustCompleted, ...props }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [isAddingAttachment, setIsAddingAttachment] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
        editInputRef.current?.focus();
        editInputRef.current?.select();
    }
  }, [isEditing]);

  const handleEditSave = () => {
    if (editText.trim() && editText.trim() !== task.text) {
        onEditTask(task.id, editText.trim());
    }
    setIsEditing(false);
  };
  
  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || ((e.metaKey || e.ctrlKey) && e.key === 'Enter')) {
        handleEditSave();
    }
    if (e.key === 'Escape') {
        setEditText(task.text);
        setIsEditing(false);
    }
  };

  const hasDetails = (task.subtasks && task.subtasks.length > 0) || (task.notes && task.notes.length > 0) || (task.attachments && task.attachments.length > 0) || task.tags?.length || task.dueDate || task.priority !== 'none';

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubtaskText.trim()) {
      props.onAddSubtask(task.id, { text: newSubtaskText.trim() });
      setNewSubtaskText('');
      setIsAddingSubtask(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNoteText.trim()) {
      props.onAddTaskNote(task.id, { text: newNoteText.trim() });
      setNewNoteText('');
      setIsAddingNote(false);
    }
  };

  const handleAddKeyDown = (e: React.KeyboardEvent, action: 'subtask' | 'note') => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        const form = e.currentTarget.closest('form');
        if (form) form.dispatchEvent(new Event('submit', {cancelable: true, bubbles: true}));
    }
    if (e.key === 'Escape') {
        if(action === 'subtask') setIsAddingSubtask(false);
        if(action === 'note') setIsAddingNote(false);
    }
  };
  
  const currentPriority = task.priority || 'none';

  return (
    <div className="bg-white dark:bg-slate-800/50 rounded-md border border-slate-200 dark:border-slate-700/50 text-sm group">
      <div className="flex items-center gap-2 p-2">
        <button
          onClick={() => onToggleTask(task.id)}
          className={`w-5 h-5 flex-shrink-0 rounded-md border-2 flex items-center justify-center transition-colors relative ${
            task.status === 'done'
              ? 'bg-indigo-600 border-indigo-600'
              : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
          }`}
          aria-label={task.status === 'done' ? 'Mark task as incomplete' : 'Mark task as complete'}
        >
          {task.status === 'done' && <CheckIcon className="w-3.5 h-3.5 text-white" />}
          {isJustCompleted && <Celebration />}
        </button>
        <div className="flex-grow">
          {isEditing ? (
            <input
              ref={editInputRef}
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleEditSave}
              onKeyDown={handleEditKeyDown}
              className="w-full bg-transparent border-b border-indigo-500 focus:outline-none"
            />
          ) : (
            <span 
                className={`flex-grow ${task.status === 'done' ? 'line-through text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}
                onClick={() => setIsEditing(true)}
            >
              {task.text}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
            {task.dueDate && <DueDateBadge dueDate={task.dueDate} />}
            {currentPriority !== 'none' && (
                <span title={`Priority: ${currentPriority}`} className={`${priorityClasses[currentPriority].text}`}>
                    <FlagIcon className="w-4 h-4" />
                </span>
            )}
            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => setIsEditing(true)} className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full" title="Edit task">
                    <EditIcon className="w-4 h-4" />
                </button>
                <button onClick={() => onSetFocus('task', task.id)} className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full" title="Focus on this task">
                <FocusIcon className="w-4 h-4" />
                </button>
            </div>
            {hasDetails || isExpanded ? (
                <button onClick={() => setIsExpanded(!isExpanded)} className="text-xs font-semibold text-slate-500 hover:text-indigo-600 px-1">
                    {isExpanded ? 'Hide' : 'Details'}
                </button>
            ) : null}
        </div>
      </div>
      {isExpanded && (
        <div className="border-t border-slate-200 dark:border-slate-700/50 p-3 space-y-4">
          
          {/* Subtasks */}
          <div>
            <h6 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Subtasks</h6>
            {task.subtasks?.map(st => <SubtaskItem key={st.id} subtask={st} onToggle={props.onToggleSubtask} onEdit={props.onEditSubtask} onDelete={props.onDeleteSubtask} />)}
            {isAddingSubtask ? (
                <form onSubmit={handleAddSubtask} className="mt-1">
                    <input type="text" value={newSubtaskText} onChange={e => setNewSubtaskText(e.target.value)} onKeyDown={(e) => handleAddKeyDown(e, 'subtask')} placeholder="New subtask..." autoFocus onBlur={() => setIsAddingSubtask(false)} className="w-full text-sm bg-slate-100 dark:bg-slate-700/50 rounded-md p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                </form>
            ) : (
                <button onClick={() => setIsAddingSubtask(true)} className="text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 mt-1">+ Add subtask</button>
            )}
          </div>
          
          {/* Notes */}
          <div>
            <h6 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Notes</h6>
            {task.notes?.map(n => <NoteItem key={n.id} note={n} onEdit={props.onEditTaskNote} onDelete={props.onDeleteTaskNote} />)}
            {isAddingNote ? (
                <form onSubmit={handleAddNote} className="mt-1">
                    <textarea value={newNoteText} onChange={e => setNewNoteText(e.target.value)} onKeyDown={(e) => handleAddKeyDown(e, 'note')} placeholder="New note..." autoFocus onBlur={() => setIsAddingNote(false)} className="w-full text-sm bg-slate-100 dark:bg-slate-700/50 rounded-md p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none" rows={2}/>
                </form>
            ) : (
                <button onClick={() => setIsAddingNote(true)} className="text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 mt-1">+ Add note</button>
            )}
          </div>
          
          {/* Attachments */}
          <div>
            <h6 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Attachments</h6>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {task.attachments?.map(att => (
                    <AttachmentChip 
                        key={att.id} 
                        attachment={att} 
                        onDelete={() => props.onDeleteAttachment(task.id, att.id, 'task')}
                        onPreview={props.onPreviewAttachment} 
                    />
                ))}
            </div>
            {isAddingAttachment ? (
                <AddAttachmentForm onAddAttachment={(att) => props.onAddAttachment(task.id, att, 'task')} onClose={() => setIsAddingAttachment(false)} />
            ) : (
                <button onClick={() => setIsAddingAttachment(true)} className="text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 mt-1 flex items-center gap-1"><PaperclipIcon className="w-3 h-3"/> Add attachment</button>
            )}
          </div>
          
          {/* Properties */}
          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-slate-700">
            <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5"><FlagIcon className="w-3.5 h-3.5"/> Priority</label>
                <select value={task.priority || 'none'} onChange={e => props.onSetTaskPriority(task.id, e.target.value as Priority)} className={`w-full text-sm rounded-md p-1.5 focus:outline-none focus:ring-1 border-none ${priorityClasses[currentPriority].bg} ${priorityClasses[currentPriority].text} focus:${priorityClasses[currentPriority].ring}`}>
                    <option value="none">None</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
            </div>
             <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5"><CalendarIcon className="w-3.5 h-3.5"/> Due Date</label>
                <input type="date" value={task.dueDate || ''} onChange={e => props.onSetTaskDueDate(task.id, e.target.value || null)} className="w-full text-sm rounded-md p-1.5 focus:outline-none focus:ring-1 bg-slate-100 dark:bg-slate-700/50 border-none focus:ring-indigo-500"/>
            </div>
            <div className="col-span-2">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5"><TagIcon className="w-3.5 h-3.5"/> Tags</label>
                <TagInput tags={task.tags || []} onTagsChange={(tags) => props.onUpdateTaskTags(task.id, tags)} />
            </div>
          </div>


        </div>
      )}
    </div>
  );
};

export default TaskItem;