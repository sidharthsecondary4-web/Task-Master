import React, { useState } from 'react';
import { Task, TaskStatus, Subtask, Note, Attachment, Priority } from '../types';
import TaskItem from './TaskItem';

const columnTitles: Record<TaskStatus, string> = {
    todo: 'To Do',
    inprogress: 'In Progress',
    done: 'Done',
};

interface KanbanViewProps {
    tasks: Task[];
    onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
    // Pass through all other TaskItem props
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
    recentlyCompletedTaskId: string | null;
}

const KanbanView: React.FC<KanbanViewProps> = ({ tasks, onUpdateTaskStatus, recentlyCompletedTaskId, ...taskItemProps }) => {
    const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
        e.dataTransfer.setData('taskId', taskId);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatus: TaskStatus) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');
        if (taskId) {
            onUpdateTaskStatus(taskId, newStatus);
        }
        setDragOverColumn(null);
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDragEnter = (status: TaskStatus) => {
        setDragOverColumn(status);
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            {(['todo', 'inprogress', 'done'] as TaskStatus[]).map(status => {
                const columnTasks = tasks.filter(task => task.status === status);
                return (
                    <div
                        key={status}
                        onDrop={(e) => handleDrop(e, status)}
                        onDragOver={handleDragOver}
                        onDragEnter={() => handleDragEnter(status)}
                        onDragLeave={() => setDragOverColumn(null)}
                        className={`bg-slate-100 dark:bg-slate-800/60 p-3 rounded-lg transition-colors ${dragOverColumn === status ? 'bg-indigo-100 dark:bg-indigo-900/40' : ''}`}
                    >
                        <h4 className="font-semibold text-sm text-slate-600 dark:text-slate-300 mb-3 px-1">{columnTitles[status]} ({columnTasks.length})</h4>
                        <div className="space-y-2 min-h-[100px]">
                            {columnTasks.map(task => (
                                <div
                                    key={task.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, task.id)}
                                >
                                    <TaskItem task={task} isJustCompleted={recentlyCompletedTaskId === task.id} {...taskItemProps} />
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default KanbanView;