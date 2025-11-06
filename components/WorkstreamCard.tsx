import React, { useState } from 'react';
import { Workstream, Project, RoadmapStep, Task, Note, WorkstreamType, Subtask, Attachment, Priority, TaskStatus } from '../types';
import ProjectCard from './ProjectCard';
import { RocketIcon } from './icons/RocketIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { UserIcon } from './icons/UserIcon';
import { LightbulbIcon } from './icons/LightbulbIcon';
import { EditIcon } from './icons/EditIcon';
import { DeleteIcon } from './icons/DeleteIcon';
import { DragHandleIcon } from './icons/DragHandleIcon';
import { useReorder } from '../hooks/useReorder';

type ReorderFn = (
  type: 'project' | 'roadmap' | 'task',
  indices: { source: number; destination: number; parentId?: string }
) => void;

interface WorkstreamCardProps {
  workstream: Workstream;
  onToggleTask: (taskId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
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
  onSetFocus: (type: 'project' | 'task', id: string) => void;
  recentlyCompletedTaskId: string | null;
}

const getWorkstreamIcon = (type: WorkstreamType) => {
  switch (type) {
    case 'Startup': return <RocketIcon className="w-5 h-5" />;
    case 'Client': return <BriefcaseIcon className="w-5 h-5" />;
    case 'Personal': return <UserIcon className="w-5 h-5" />;
    case 'Idea Bank': return <LightbulbIcon className="w-5 h-5" />;
    default: return null;
  }
};

const WorkstreamCard: React.FC<WorkstreamCardProps> = ({ workstream, onAddProject, onReorder, ...props }) => {
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');

  const { 
    draggingItem, 
    dragOverIndicator, 
    handleDragStart, 
    handleDragEnter, 
    handleDragEnd, 
    handleDragOver, 
    handleDragLeave 
  } = useReorder({ onReorder, reorderType: 'project', parentId: workstream.id });

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectTitle.trim()) {
      onAddProject(workstream.id, { title: newProjectTitle.trim(), description: newProjectDescription.trim() });
      setNewProjectTitle('');
      setNewProjectDescription('');
      setIsAddingProject(false);
    }
  };

  const handleFormKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      // Manually trigger form submission
      const form = e.currentTarget.closest('form');
      if (form) {
          form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    }
    if (e.key === 'Escape') {
      setIsAddingProject(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800/50 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700/50">
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700/50">
        <div className="flex justify-between items-start">
            <div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 dark:text-slate-500">{getWorkstreamIcon(workstream.type)}</span>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">{workstream.title}</h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 ml-8">{workstream.description}</p>
            </div>
            <div className="flex items-center gap-2">
                {/* Edit/Delete Workstream buttons can be added here */}
            </div>
        </div>
      </div>
      <div className="p-4 sm:p-5 space-y-4">
        {workstream.projects.map((project, index) => (
          <div 
            key={project.id}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragEnter={(e) => handleDragEnter(e, index)}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`group relative transition-transform ${draggingItem === index ? 'dragging-item' : ''} ${dragOverIndicator === index ? 'drag-over-indicator' : ''}`}
          >
            <div className="absolute -left-7 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-50 transition-opacity cursor-grab text-slate-400 hover:opacity-100 dark:text-slate-500" title="Drag to reorder projects">
              <DragHandleIcon className="w-5 h-5" />
            </div>
            <ProjectCard project={project} onReorder={onReorder} {...props} />
          </div>
        ))}

        {isAddingProject ? (
          <form onSubmit={handleAddProject} className="bg-slate-100 dark:bg-slate-800 p-3 rounded-md">
            <input
              type="text"
              value={newProjectTitle}
              onChange={(e) => setNewProjectTitle(e.target.value)}
              onKeyDown={handleFormKeyDown}
              placeholder="New project title"
              className="w-full bg-transparent p-1 border-b border-slate-300 dark:border-slate-600 focus:outline-none focus:border-indigo-500 text-sm"
              autoFocus
            />
            <textarea
              value={newProjectDescription}
              onChange={(e) => setNewProjectDescription(e.target.value)}
              onKeyDown={handleFormKeyDown}
              placeholder="Description (optional)"
              className="w-full bg-transparent p-1 mt-2 text-sm focus:outline-none resize-none"
              rows={2}
            />
            <div className="flex justify-end items-center gap-2 mt-2">
              <button type="button" onClick={() => setIsAddingProject(false)} className="px-3 py-1 text-xs font-semibold rounded-md text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-700">Cancel</button>
              <button type="submit" className="px-3 py-1 text-xs font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50" disabled={!newProjectTitle.trim()}>Add Project</button>
            </div>
          </form>
        ) : (
          <button 
            onClick={() => setIsAddingProject(true)} 
            className="w-full text-left px-3 py-2 text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
            data-shortcut-id="add-project"
          >
            + Add project
          </button>
        )}
      </div>
    </div>
  );
};

export default WorkstreamCard;
