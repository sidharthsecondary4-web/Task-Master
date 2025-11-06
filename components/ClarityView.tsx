import React, { useState, useEffect, useRef } from 'react';
import { ClarityOutput, Project, RoadmapStep, Task, Note, Workstream, WorkstreamType, Subtask, Attachment, Priority, TaskStatus, InboxNote } from '../types';
import WorkstreamCard from './WorkstreamCard';
import InboxNoteCard from './InboxNoteCard';
import { LightbulbIcon } from './icons/LightbulbIcon';
import { DragHandleIcon } from './icons/DragHandleIcon';
import TagChip from './TagChip';
import FocusView from './FocusView';
import { RocketIcon } from './icons/RocketIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { UserIcon } from './icons/UserIcon';
import { InboxIcon } from './icons/InboxIcon';
import { useReorder } from '../hooks/useReorder';

type ReorderFn = (
  type: 'workstream' | 'project' | 'roadmap' | 'task',
  indices: { source: number; destination: number; parentId?: string }
) => void;

const AddWorkstreamForm: React.FC<{ onAddWorkstream: (ws: Omit<Workstream, 'id' | 'projects'>) => void, onClose: () => void }> = ({ onAddWorkstream, onClose }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState<WorkstreamType>('Startup');
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        formRef.current?.querySelector('input')?.focus();
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(title.trim()) {
            onAddWorkstream({ title, description, type });
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            handleSubmit(e);
        }
        if (e.key === 'Escape') {
            onClose();
        }
    };

    return (
        <form ref={formRef} onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700/50 mb-6 animate-fade-in">
            <h3 className="text-lg font-bold mb-3">New Workstream</h3>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Workstream Title" className="w-full bg-slate-100 dark:bg-slate-700/50 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2" required />
            <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description (optional)" className="w-full bg-slate-100 dark:bg-slate-700/50 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none mb-2" rows={2}></textarea>
            <div className="flex items-center gap-4 mb-3">
                <label className="text-sm font-medium">Type:</label>
                <div className="flex items-center gap-3">
                    {(['Startup', 'Client', 'Personal', 'Idea Bank'] as WorkstreamType[]).map(wsType => (
                         <button type="button" key={wsType} onClick={() => setType(wsType)} className={`px-3 py-1 text-xs rounded-full flex items-center gap-1.5 ${type === wsType ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}>
                            {wsType === 'Startup' && <RocketIcon className="w-3.5 h-3.5" />}
                            {wsType === 'Client' && <BriefcaseIcon className="w-3.5 h-3.5" />}
                            {wsType === 'Personal' && <UserIcon className="w-3.5 h-3.5" />}
                            {wsType === 'Idea Bank' && <LightbulbIcon className="w-3.5 h-3.5" />}
                            {wsType}
                         </button>
                    ))}
                </div>
            </div>
             <div className="flex justify-end items-center gap-2">
              <button type="button" onClick={onClose} className="px-3 py-1 text-xs font-semibold rounded-md text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-600">Cancel</button>
              <button type="submit" className="px-3 py-1 text-xs font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50" disabled={!title.trim()}>Add Workstream</button>
            </div>
        </form>
    );
};


const AddInboxNoteForm: React.FC<{ onAddNote: (note: Omit<InboxNote, 'id' | 'createdAt'>) => void }> = ({ onAddNote }) => {
    const [content, setContent] = useState('');
    const [category, setCategory] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    
    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (content.trim()) {
            onAddNote({ content: content.trim(), category: category.trim() || undefined });
            setContent('');
            setCategory('');
            textareaRef.current?.blur();
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            handleSubmit();
        }
    };

    return (
        <form onSubmit={handleSubmit} className={`bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700/50 mb-4 transition-shadow ${isFocused ? 'shadow-md ring-2 ring-indigo-500' : ''}`}>
            <textarea
                ref={textareaRef}
                value={content}
                onChange={e => setContent(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onKeyDown={handleKeyDown}
                placeholder="Capture a new thought or note..."
                className="w-full p-3 text-sm bg-transparent focus:outline-none resize-none"
                rows={isFocused || content ? 3 : 1}
            />
            {(isFocused || content) && (
                 <div className="p-3 border-t border-slate-200 dark:border-slate-700/50 flex justify-between items-center">
                     <input
                        type="text"
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        placeholder="Category (e.g. #marketing)"
                        className="bg-slate-100 dark:bg-slate-700/50 text-xs p-1.5 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 border-none"
                     />
                     <button type="submit" className="px-3 py-1 text-xs font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50" disabled={!content.trim()}>Add Note</button>
                </div>
            )}
        </form>
    );
};


export interface ClarityViewProps {
  data: ClarityOutput;
  activeFilters: string[];
  isAddingWorkstream: boolean;
  onSetIsAddingWorkstream: (isAdding: boolean) => void;
  onToggleFilter: (tag: string) => void;
  onToggleTask: (taskId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onAddWorkstream: (workstream: Omit<Workstream, 'id' | 'projects'>) => void;
  onAddProject: (workstreamId: string, project: Omit<Project, 'id' | 'roadmap' | 'notes'>) => void;
  onAddRoadmapStep: (projectId: string, step: Omit<RoadmapStep, 'id' | 'tasks'>) => void;
  onAddTask: (roadmapStepId: string, task: Omit<Task, 'id' | 'status'>) => void;
  onAddNote: (projectId: string, note: Omit<Note, 'id'>) => void;
  onReorder: ReorderFn;
  onEditWorkstream: (workstreamId: string, updates: { title: string; description: string; type: WorkstreamType }) => void;
  onDeleteWorkstream: (workstreamId: string) => void;
  onEditProject: (projectId: string, updates: { title: string; description: string }) => void;
  onDeleteProject: (projectId: string) => void;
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
  onAddInboxNote: (note: Omit<InboxNote, 'id' | 'createdAt'>) => void;
  onEditInboxNote: (noteId: string, updates: { content?: string; category?: string }) => void;
  onDeleteInboxNote: (noteId: string) => void;
  onMoveInboxNoteToProject: (noteId: string, projectId: string) => void;
  focus: { type: 'project' | 'task', id: string } | null;
  onSetFocus: (type: 'project' | 'task', id: string) => void;
  onClearFocus: () => void;
  recentlyCompletedTaskId: string | null;
}

const ClarityView: React.FC<ClarityViewProps> = (props) => {
  const { data, activeFilters, onToggleFilter, onAddWorkstream, onReorder, onSetFocus, isAddingWorkstream, onSetIsAddingWorkstream, onAddInboxNote, onEditInboxNote, onDeleteInboxNote, onMoveInboxNoteToProject, ...restProps } = props;
  const [activeInboxCategory, setActiveInboxCategory] = useState<string | null>(null);
  
  const { 
    draggingItem, 
    dragOverIndicator, 
    handleDragStart, 
    handleDragEnter, 
    handleDragEnd, 
    handleDragOver, 
    handleDragLeave 
  } = useReorder({ onReorder, reorderType: 'workstream' });

  const allTags = React.useMemo(() => [
    ...new Set(
        data.workstreams.flatMap(ws => 
            ws.projects.flatMap(p => [
                ...(p.tags || []), 
                ...p.roadmap.flatMap(rs => 
                    rs.tasks.flatMap(t => t.tags || [])
                )
            ])
        )
    )
  ].sort(), [data]);

  const filteredWorkstreams = React.useMemo(() => {
    if (activeFilters.length === 0) {
        return data.workstreams;
    }

    return data.workstreams.map(ws => {
        const filteredProjects = ws.projects.map(p => {
            const projectHasTag = activeFilters.every(filter => (p.tags || []).includes(filter));
            
            const filteredRoadmap = p.roadmap.map(rs => {
                const filteredTasks = rs.tasks.filter(t => 
                    activeFilters.every(filter => (t.tags || []).includes(filter))
                );
                return { ...rs, tasks: filteredTasks };
            }).filter(rs => rs.tasks.length > 0);

            const hasMatchingTask = filteredRoadmap.length > 0;

            if (projectHasTag) {
                return p;
            }
            if (hasMatchingTask) {
                return { ...p, roadmap: filteredRoadmap };
            }
            return null;
        }).filter((p): p is Project => p !== null);

        return { ...ws, projects: filteredProjects };
    }).filter(ws => ws.projects.length > 0);

  }, [data.workstreams, activeFilters]);

  const inboxCategories = React.useMemo(() => [...new Set(data.inboxNotes.map(n => n.category).filter(Boolean))].sort() as string[], [data.inboxNotes]);

  const filteredInboxNotes = React.useMemo(() => {
    if (!activeInboxCategory) return data.inboxNotes;
    return data.inboxNotes.filter(n => n.category === activeInboxCategory);
  }, [data.inboxNotes, activeInboxCategory]);


  return (
    <>
      {props.focus && <FocusView {...props} />}
      <div className="space-y-8 animate-fade-in">
        {allTags.length > 0 && (
          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700/50 mb-6">
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <TagChip 
                  key={tag} 
                  tag={tag} 
                  isActive={activeFilters.includes(tag)}
                  onClick={() => onToggleFilter(tag)}
                />
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {isAddingWorkstream && (
                <AddWorkstreamForm 
                    onAddWorkstream={onAddWorkstream}
                    onClose={() => onSetIsAddingWorkstream(false)}
                />
            )}
            {filteredWorkstreams.map((ws, index) => (
                 <div 
                    key={ws.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragEnter={(e) => handleDragEnter(e, index)}
                    onDragEnd={handleDragEnd}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`group relative transition-transform ${draggingItem === index ? 'dragging-item' : ''} ${dragOverIndicator === index ? 'drag-over-indicator' : ''}`}
                >
                    <div className="absolute -left-7 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-50 transition-opacity cursor-grab text-slate-400 hover:opacity-100 dark:text-slate-500" title="Drag to reorder workstreams">
                        <DragHandleIcon className="w-5 h-5" />
                    </div>
                    <WorkstreamCard workstream={ws} onReorder={onReorder} {...restProps} />
                </div>
            ))}
          </div>
          <div className="lg:col-span-1">
            <div className="sticky top-20">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
                    <InboxIcon className="w-5 h-5 text-slate-500" />
                    Inbox
                </h3>
                <AddInboxNoteForm onAddNote={onAddInboxNote} />
                
                {inboxCategories.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                        <button onClick={() => setActiveInboxCategory(null)} className={`px-2.5 py-1 text-xs rounded-full ${!activeInboxCategory ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}>
                            All
                        </button>
                        {inboxCategories.map(cat => (
                            <button key={cat} onClick={() => setActiveInboxCategory(cat)} className={`px-2.5 py-1 text-xs rounded-full ${activeInboxCategory === cat ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'}`}>
                                {cat}
                            </button>
                        ))}
                    </div>
                )}
                
                <div className="space-y-2">
                    {filteredInboxNotes.map(note => (
                        <InboxNoteCard 
                            key={note.id}
                            note={note}
                            allProjects={data.workstreams.flatMap(ws => ws.projects.map(p => ({ id: p.id, title: p.title, workstreamTitle: ws.title })))}
                            onEdit={onEditInboxNote}
                            onDelete={onDeleteInboxNote}
                            onMoveToProject={onMoveInboxNoteToProject}
                        />
                    ))}
                </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ClarityView;
