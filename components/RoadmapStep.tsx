import React, { useState } from 'react';
import { RoadmapStep, Task, Subtask, Note, Attachment, Priority, TaskStatus } from '../types';
import TaskItem from './TaskItem';
import { DragHandleIcon } from './icons/DragHandleIcon';
import KanbanView from './KanbanView';
import ProgressBar from './ProgressBar';
import { ViewListIcon } from './icons/ViewListIcon';
import { ViewGridIcon } from './icons/ViewGridIcon';
import { ChevronDownIcon } from './icons/ChevronDownIcon';
import { useReorder } from '../hooks/useReorder';

type ReorderFn = (
    type: 'task',
    indices: { source: number; destination: number; parentId?: string }
  ) => void;

interface RoadmapStepProps {
  step: RoadmapStep;
  onToggleTask: (taskId: string) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onAddTask: (roadmapStepId: string, task: Omit<Task, 'id' | 'status'>) => void;
  onReorder: ReorderFn;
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
  recentlyCompletedTaskId: string | null;
}

const RoadmapStepComponent: React.FC<RoadmapStepProps> = ({ step, onAddTask, onReorder, recentlyCompletedTaskId, ...props }) => {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [showCompleted, setShowCompleted] = useState(true);

  const { 
    draggingItem, 
    dragOverIndicator, 
    handleDragStart, 
    handleDragEnter, 
    handleDragEnd, 
    handleDragOver, 
    handleDragLeave 
  } = useReorder({ onReorder, reorderType: 'task', parentId: step.id });

  const ongoingTasks = step.tasks.filter(t => t.status !== 'done');
  const doneTasks = step.tasks.filter(t => t.status === 'done');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskText.trim()) {
      onAddTask(step.id, { text: newTaskText.trim() });
      setNewTaskText('');
      setIsAddingTask(false);
    }
  };

  const handleAddTaskKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      const form = e.currentTarget.closest('form');
      if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }
    if (e.key === 'Escape') {
      setIsAddingTask(false);
      setNewTaskText('');
    }
  };

  const progress = step.tasks.length > 0 ? (doneTasks.length / step.tasks.length) * 100 : 0;

  return (
    <div className="ml-4 pl-4 border-l-2 border-slate-200 dark:border-slate-700">
        <div className="flex justify-between items-center mb-2">
            <div>
                <h5 className="font-semibold text-slate-700 dark:text-slate-300 -ml-1 text-sm">{step.title}</h5>
                <div className="w-40 mt-1.5"><ProgressBar progress={progress} /></div>
            </div>
            <div className="flex items-center gap-1 bg-slate-200 dark:bg-slate-700 p-0.5 rounded-md">
                <button onClick={() => setViewMode('list')} className={`p-1 rounded ${viewMode === 'list' ? 'bg-white dark:bg-slate-600 text-indigo-600' : 'text-slate-500 hover:bg-white/50 dark:hover:bg-slate-600/50'}`} title="List View">
                    <ViewListIcon className="w-4 h-4" />
                </button>
                <button onClick={() => setViewMode('kanban')} className={`p-1 rounded ${viewMode === 'kanban' ? 'bg-white dark:bg-slate-600 text-indigo-600' : 'text-slate-500 hover:bg-white/50 dark:hover:bg-slate-600/50'}`} title="Kanban View">
                    <ViewGridIcon className="w-4 h-4" />
                </button>
            </div>
        </div>

      {viewMode === 'list' ? (
        <>
            <div className="mt-2 space-y-1">
                {ongoingTasks.map((task, index) => (
                    <div 
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragEnter={(e) => handleDragEnter(e, index)}
                        onDragEnd={handleDragEnd}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        className={`group relative transition-transform ${draggingItem === index ? 'dragging-item' : ''} ${dragOverIndicator === index ? 'drag-over-indicator' : ''}`}
                    >
                        <div className="absolute -left-5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-50 transition-opacity cursor-grab text-slate-400 hover:opacity-100 dark:text-slate-500" title="Drag to reorder tasks">
                            <DragHandleIcon className="w-3.5 h-3.5" />
                        </div>
                        <TaskItem task={task} isJustCompleted={recentlyCompletedTaskId === task.id} {...props} />
                    </div>
                ))}
            </div>
            <div className="mt-2">
                {isAddingTask ? (
                <form onSubmit={handleAddTask}>
                    <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    onKeyDown={handleAddTaskKeyDown}
                    placeholder="New task..."
                    className="w-full bg-slate-100 dark:bg-slate-700/50 p-2 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                    onBlur={() => { if (!newTaskText) setIsAddingTask(false); }}
                    />
                </form>
                ) : (
                <button 
                    onClick={() => setIsAddingTask(true)} 
                    className="w-full text-left px-2 py-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50 rounded-md transition-colors"
                    data-shortcut-id="add-task"
                >
                    + Add task
                </button>
                )}
            </div>

            {doneTasks.length > 0 && (
                <div className="mt-4">
                    <button onClick={() => setShowCompleted(!showCompleted)} className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 w-full hover:text-indigo-600">
                        <span>Completed ({doneTasks.length})</span>
                        <ChevronDownIcon className={`w-4 h-4 transition-transform ${showCompleted ? 'rotate-180' : ''}`} />
                    </button>
                    {showCompleted && (
                        <div className="mt-2 space-y-1 animate-fade-in">
                            {doneTasks.map((task) => (
                                <TaskItem key={task.id} task={task} isJustCompleted={recentlyCompletedTaskId === task.id} {...props} />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </>
      ) : (
        <KanbanView tasks={step.tasks} recentlyCompletedTaskId={recentlyCompletedTaskId} {...props} />
      )}
    </div>
  );
};

export default RoadmapStepComponent;
