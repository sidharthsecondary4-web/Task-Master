import React, { useState } from 'react';
import { Project, RoadmapStep, Task, Note, Subtask, Attachment, Priority, TaskStatus } from '../types';
import RoadmapStepComponent from './RoadmapStep';
import NoteItem from './NoteItem';
import { DragHandleIcon } from './icons/DragHandleIcon';
import AddAttachmentForm from './AddAttachmentForm';
import AttachmentChip from './AttachmentChip';
import { PaperclipIcon } from './icons/PaperclipIcon';
import DueDateBadge from './DueDateBadge';
import { CalendarIcon } from './icons/CalendarIcon';
import TagInput from './TagInput';
import { TagIcon } from './icons/TagIcon';
import { FocusIcon } from './icons/FocusIcon';
import ProgressBar from './ProgressBar';
import { useReorder } from '../hooks/useReorder';

type ReorderFn = (
    type: 'roadmap' | 'task',
    indices: { source: number; destination: number; parentId?: string }
  ) => void;
  
interface ProjectCardProps {
    project: Project;
    onToggleTask: (taskId: string) => void;
    onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
    onAddRoadmapStep: (projectId: string, step: Omit<RoadmapStep, 'id' | 'tasks'>) => void;
    onAddTask: (roadmapStepId: string, task: Omit<Task, 'id' | 'status'>) => void;
    onAddNote: (projectId: string, note: Omit<Note, 'id'>) => void;
    onReorder: ReorderFn;
    onEditRoadmapStep: (stepId: string, updates: { title: string; description: string }) => void;
    onDeleteRoadmapStep: (stepId: string) => void;
    onEditTask: (taskId: string, newText: string) => void;
    onDeleteTask: (taskId:string) => void;
    onEditNote: (noteId: string, newText: string) => void;
    onDeleteNote: (noteId: string) => void;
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
    onSetProjectDueDate: (projectId: string, dueDate: string | null) => void;
    onUpdateProjectTags: (projectId: string, tags: string[]) => void;
    onUpdateTaskTags: (taskId: string, tags: string[]) => void;
    onSetFocus: (type: 'project' | 'task', id: string) => void;
    recentlyCompletedTaskId: string | null;
  }
  
  const ProjectCard: React.FC<ProjectCardProps> = ({ project, onAddRoadmapStep, onAddNote, onReorder, onSetProjectDueDate, onUpdateProjectTags, onSetFocus, ...props }) => {
    const [isAddingStep, setIsAddingStep] = useState(false);
    const [newStepTitle, setNewStepTitle] = useState('');
    const [isAddingNote, setIsAddingNote] = useState(false);
    const [newNoteText, setNewNoteText] = useState('');
    const [isAddingAttachment, setIsAddingAttachment] = useState(false);

    const { 
      draggingItem, 
      dragOverIndicator, 
      handleDragStart, 
      handleDragEnter, 
      handleDragEnd, 
      handleDragOver, 
      handleDragLeave 
    } = useReorder({ onReorder, reorderType: 'roadmap', parentId: project.id });
  
    const handleAddStep = (e: React.FormEvent) => {
      e.preventDefault();
      if (newStepTitle.trim()) {
        onAddRoadmapStep(project.id, { title: newStepTitle.trim(), description: '' });
        setNewStepTitle('');
        setIsAddingStep(false);
      }
    };

    const handleAddStepKeyDown = (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        const form = e.currentTarget.closest('form');
        if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
      if (e.key === 'Escape') {
        setIsAddingStep(false);
        setNewStepTitle('');
      }
    };

    const handleAddNote = (e: React.FormEvent) => {
        e.preventDefault();
        if (newNoteText.trim()) {
          onAddNote(project.id, { text: newNoteText.trim() });
          setNewNoteText('');
          setIsAddingNote(false);
        }
    };
    
    const handleAddNoteKeyDown = (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        const form = e.currentTarget.closest('form');
        if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
      if (e.key === 'Escape') {
        setIsAddingNote(false);
        setNewNoteText('');
      }
    };
  
    const totalTasks = project.roadmap.reduce((acc, step) => acc + step.tasks.length, 0);
    const completedTasks = project.roadmap.reduce((acc, step) => acc + step.tasks.filter(t => t.status === 'done').length, 0);
    const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    return (
      <div className="bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
        <div className="p-4">
          <div className="flex justify-between items-start mb-3">
            <div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100">{project.title}</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{project.description}</p>
            </div>
            <button onClick={() => onSetFocus('project', project.id)} className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full" title="Focus on this project">
              <FocusIcon className="w-4 h-4" />
            </button>
          </div>

          <ProgressBar progress={progress} />

          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-slate-400" />
                <input
                    type="date"
                    value={project.dueDate || ''}
                    onChange={(e) => onSetProjectDueDate(project.id, e.target.value || null)}
                    className="bg-transparent text-sm text-slate-600 dark:text-slate-300 focus:outline-none"
                    title="Set project due date"
                />
            </div>
            <div className="flex items-center gap-2 flex-grow">
              <TagIcon className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <TagInput tags={project.tags || []} onTagsChange={(tags) => onUpdateProjectTags(project.id, tags)} placeholder="Add project tags..." />
            </div>
          </div>
        </div>

        <div className="space-y-4 px-4 pb-2">
            {project.roadmap.map((step, index) => (
                <div 
                    key={step.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragEnter={(e) => handleDragEnter(e, index)}
                    onDragEnd={handleDragEnd}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`group relative transition-transform ${draggingItem === index ? 'dragging-item' : ''} ${dragOverIndicator === index ? 'drag-over-indicator' : ''}`}
                >
                    <div className="absolute -left-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-50 transition-opacity cursor-grab text-slate-400 hover:opacity-100 dark:text-slate-500" title="Drag to reorder steps">
                        <DragHandleIcon className="w-4 h-4" />
                    </div>
                    <RoadmapStepComponent step={step} onReorder={onReorder} onSetFocus={onSetFocus} {...props} />
                </div>
            ))}
        </div>
  
        <div className="px-4 pb-4">
          {isAddingStep ? (
            <form onSubmit={handleAddStep}>
              <input
                type="text"
                value={newStepTitle}
                onChange={(e) => setNewStepTitle(e.target.value)}
                onKeyDown={handleAddStepKeyDown}
                placeholder="New roadmap step title"
                className="w-full bg-slate-100 dark:bg-slate-700/50 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
                onBlur={() => { if (!newStepTitle) setIsAddingStep(false); }}
              />
            </form>
          ) : (
            <button onClick={() => setIsAddingStep(true)} className="w-full text-left px-3 py-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-md transition-colors">
              + Add roadmap step
            </button>
          )}
        </div>
        
        {(project.notes && project.notes.length > 0 || project.attachments && project.attachments.length > 0 || isAddingNote || isAddingAttachment) && (
        <div className="bg-slate-100 dark:bg-slate-800/70 p-4 border-t border-slate-200 dark:border-slate-700 rounded-b-lg">
            <h5 className="text-sm font-semibold mb-2">Project Notes & Attachments</h5>
            <div className="space-y-2">
                {project.notes?.map(note => <NoteItem key={note.id} note={note} onEdit={props.onEditNote} onDelete={props.onDeleteNote} />)}
            </div>

            {isAddingNote && (
                <form onSubmit={handleAddNote} className="mt-2">
                    <textarea
                        value={newNoteText}
                        onChange={(e) => setNewNoteText(e.target.value)}
                        onKeyDown={handleAddNoteKeyDown}
                        placeholder="Add a new note..."
                        className="w-full bg-white dark:bg-slate-700 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                        rows={2}
                        autoFocus
                    />
                     <div className="flex justify-end items-center gap-2 mt-2">
                        <button type="button" onClick={() => setIsAddingNote(false)} className="px-3 py-1 text-xs font-semibold rounded-md text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-600">Cancel</button>
                        <button type="submit" className="px-3 py-1 text-xs font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50" disabled={!newNoteText.trim()}>Add Note</button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                {project.attachments?.map(att => (
                    <AttachmentChip 
                        key={att.id} 
                        attachment={att} 
                        onDelete={() => props.onDeleteAttachment(project.id, att.id, 'project')} 
                        onPreview={props.onPreviewAttachment}
                    />
                ))}
            </div>

            {isAddingAttachment && <AddAttachmentForm 
                onAddAttachment={(att) => props.onAddAttachment(project.id, att, 'project')} 
                onClose={() => setIsAddingAttachment(false)}
            />}
            
            <div className="mt-2 flex items-center gap-4">
                {!isAddingNote && (
                    <button onClick={() => setIsAddingNote(true)} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
                        Add Note
                    </button>
                )}
                 {!isAddingAttachment && (
                    <button onClick={() => setIsAddingAttachment(true)} className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                        <PaperclipIcon className="w-3 h-3" /> Add Attachment
                    </button>
                )}
            </div>

        </div>
        )}
      </div>
    );
  };
  
  export default ProjectCard;
