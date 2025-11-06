import React, { useMemo } from 'react';
import { ClarityOutput, Project, Task, TaskStatus } from '../types';
import TaskItem from './TaskItem';
import { StarIcon } from './icons/StarIcon';
import { ClarityViewProps } from './ClarityView'; // Re-use props for consistency

interface TodayViewProps extends Omit<ClarityViewProps, 'data' | 'activeFilters' | 'onToggleFilter' | 'isAddingWorkstream' | 'onSetIsAddingWorkstream' | 'onAddWorkstream' | 'onReorder' > {
    data: ClarityOutput;
}

const TodayView: React.FC<TodayViewProps> = ({ data, ...props }) => {

    const { todayTasks, tasksCompletedToday, tasksDueToday } = useMemo(() => {
        const today = new Date();
        today.setHours(23, 59, 59, 999); // Consider tasks due anytime today

        const allTasksWithProject: { task: Task; project: Project }[] = [];
        data.workstreams.forEach(ws => {
            ws.projects.forEach(p => {
                p.roadmap.forEach(rs => {
                    rs.tasks.forEach(t => {
                        allTasksWithProject.push({ task: t, project: p });
                    });
                });
            });
        });

        const filteredTasks = allTasksWithProject.filter(({ task }) => {
            if (!task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            // Compensate for timezone offset
            const correctedDueDate = new Date(dueDate.getTime() + dueDate.getTimezoneOffset() * 60000);
            return correctedDueDate <= today;
        });
        
        const tasksCompletedToday = filteredTasks.filter(({ task }) => task.status === 'done').length;
        const tasksDueToday = filteredTasks.length;

        const groupedByProject = filteredTasks.reduce((acc, { task, project }) => {
            if (!acc[project.id]) {
                acc[project.id] = {
                    projectTitle: project.title,
                    tasks: []
                };
            }
            acc[project.id].tasks.push(task);
            return acc;
        }, {} as Record<string, { projectTitle: string; tasks: Task[] }>);
        
        return { todayTasks: Object.entries(groupedByProject), tasksCompletedToday, tasksDueToday };
    }, [data]);

    return (
        <div className="animate-fade-in">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700/50 mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <StarIcon className="w-6 h-6 text-amber-500" />
                            Today's Focus
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-1">Tasks that are due today or are overdue.</p>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{tasksCompletedToday} / {tasksDueToday}</div>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Completed</p>
                    </div>
                </div>
            </div>

            {todayTasks.length > 0 ? (
                <div className="space-y-6">
                    {todayTasks.map(([projectId, { projectTitle, tasks }]) => (
                        <div key={projectId}>
                            <h3 className="text-lg font-bold mb-3 text-slate-700 dark:text-slate-300 border-b pb-2">{projectTitle}</h3>
                            <div className="space-y-2">
                                {tasks.sort((a,b) => (a.status === 'done' ? 1 : -1) - (b.status === 'done' ? 1 : -1) || (new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()) ).map(task => (
                                    <TaskItem
                                        key={task.id}
                                        task={task}
                                        isJustCompleted={props.recentlyCompletedTaskId === task.id}
                                        {...props}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300">All caught up!</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-2">You have no overdue tasks or tasks due today.</p>
                </div>
            )}
        </div>
    );
};

export default TodayView;