import React, { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { produce } from 'immer';

import {
  ClarityOutput,
  Workstream,
  WorkstreamType,
  Project,
  RoadmapStep,
  Task,
  Note,
  Subtask,
  Attachment,
  Priority,
  TaskStatus,
  InboxNote
} from './types';

import ClarityView from './components/ClarityView';
import { RocketIcon } from './components/icons/RocketIcon';
import KeyboardShortcutsHelp from './components/KeyboardShortcutsHelp';
import { KeyboardIcon } from './components/icons/KeyboardIcon';
import TodayView from './components/TodayView';
import { LayoutGridIcon } from './components/icons/LayoutGridIcon';
import { StarIcon } from './components/icons/StarIcon';
import AttachmentPreviewModal from './components/AttachmentPreviewModal';
import Guidebook from './components/Guidebook';
import { BookOpenIcon } from './components/icons/BookOpenIcon';
import LoginScreen from './components/LoginScreen';
import { LogoutIcon } from './components/icons/LogoutIcon';


const initialData: ClarityOutput = {
  workstreams: [
    {
      id: 'ws-1',
      title: 'Project Phoenix',
      description: 'Rebuild the core platform for scalability and new features.',
      type: 'Startup',
      projects: [
        {
          id: 'proj-1',
          title: 'Q3 Frontend Refactor',
          description: 'Migrate to Next.js and Tailwind CSS.',
          roadmap: [
            {
              id: 'rs-1',
              title: 'Phase 1: Setup & Core Components',
              description: 'Initial project setup and building the component library.',
              tasks: [
                { id: 'task-1', text: 'Setup Next.js project', status: 'done', priority: 'high', tags: ['#setup'] },
                { id: 'task-2', text: 'Integrate Tailwind CSS', status: 'done', priority: 'high', tags: ['#setup', '#styling'] },
                { id: 'task-3', text: 'Build Button component', status: 'inprogress', priority: 'medium', tags: ['#ui', '#component'], dueDate: new Date().toISOString().split('T')[0] },
              ],
            },
            {
              id: 'rs-2',
              title: 'Phase 2: State Management & API',
              description: 'Integrate state management and connect to backend services.',
              tasks: [
                {
                  id: 'task-4',
                  text: 'Choose and implement state management library (e.g., Zustand, Redux Toolkit)',
                  status: 'todo',
                  priority: 'high',
                  tags: ['#state', '#architecture'],
                  subtasks: [
                    { id: 'sub-1', text: 'Research options', completed: true },
                    { id: 'sub-2', text: 'Prototype with Zustand', completed: false },
                  ],
                  notes: [
                    { id: 'note-task-1', text: 'Zustand seems simpler for our use case.' }
                  ],
                  dueDate: new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split('T')[0],
                },
                { id: 'task-5', text: 'Setup API client with Axios/fetch', status: 'todo', priority: 'medium', tags: ['#api'], dueDate: new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0] },
              ],
            }
          ],
          notes: [{ id: 'note-1', text: 'Need to decide on a state management library.' }],
          tags: ['#frontend', '#refactor'],
          dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0],
        },
      ],
    },
  ],
  inboxNotes: [
    { id: 'inote-1', content: 'Explore implementing a dark mode.', category: '#feature-idea', createdAt: new Date().toISOString() },
    { id: 'inote-2', content: 'Could we use AI to summarize project progress?', category: '#feature-idea', createdAt: new Date().toISOString() },
    { id: 'inote-3', content: 'Draft blog post about the new frontend refactor for Project Phoenix.', category: '#marketing', createdAt: new Date().toISOString() },
  ],
};


const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [data, setData] = useState<ClarityOutput>(initialData);
  const [activeFilters, setActiveFilters] = useState<string[]>([]);
  const [focus, setFocus] = useState<{ type: 'project' | 'task', id: string } | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showGuidebook, setShowGuidebook] = useState(false);
  const [isAddingWorkstream, setIsAddingWorkstream] = useState(false);
  const [view, setView] = useState<'clarity' | 'today'>('clarity');
  const [recentlyCompletedTaskId, setRecentlyCompletedTaskId] = useState<string | null>(null);
  const [previewingAttachment, setPreviewingAttachment] = useState<Attachment | null>(null);

  useEffect(() => {
    // Check for persisted login session
    const session = localStorage.getItem('clarity-auth');
    if (session === 'true') {
        setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isFormElement = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement;

      if (e.key === '?' && !isFormElement) {
        e.preventDefault();
        setShowHelp(prev => !prev);
      }
      if (e.key === 'Escape') {
        if (focus) setFocus(null);
        else if (showHelp) setShowHelp(false);
        else if (showGuidebook) setShowGuidebook(false);
        else if (isAddingWorkstream) setIsAddingWorkstream(false);
      }
      if (isFormElement) return;

      if (e.key.toLowerCase() === 'w') {
        e.preventDefault();
        setIsAddingWorkstream(true);
      }
      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        const addProjectButton = document.querySelector<HTMLButtonElement>('[data-shortcut-id="add-project"]');
        addProjectButton?.click();
      }
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        const addTaskButton = document.querySelector<HTMLButtonElement>('[data-shortcut-id="add-task"]');
        addTaskButton?.click();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focus, showHelp, isAddingWorkstream, showGuidebook]);

  const handleLogin = (email: string, password: string, rememberMe: boolean): boolean => {
    if (email.toLowerCase() === 'sidharthbothra8@gmail.com' && password === 'nonusia121720') {
      setIsAuthenticated(true);
      if (rememberMe) {
        localStorage.setItem('clarity-auth', 'true');
      }
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('clarity-auth');
  };

  const findTask = (draft: ClarityOutput, taskId: string) => {
    for (const ws of draft.workstreams) {
      for (const p of ws.projects) {
        for (const rs of p.roadmap) {
          const task = rs.tasks.find(t => t.id === taskId);
          if (task) return { task, project: p, roadmapStep: rs };
        }
      }
    }
    return null;
  }
  
  const findSubtask = (draft: ClarityOutput, subtaskId: string) => {
    for (const ws of draft.workstreams) {
        for (const p of ws.projects) {
            for (const rs of p.roadmap) {
                for (const t of rs.tasks) {
                    const subtask = t.subtasks?.find(st => st.id === subtaskId);
                    if (subtask) return { subtask, parentTask: t };
                }
            }
        }
    }
    return null;
  }

  const handleToggleFilter = useCallback((tag: string) => {
    setActiveFilters(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }, []);

  const handleReorder = useCallback((type: 'workstream' | 'project' | 'roadmap' | 'task', { source, destination, parentId }: { source: number; destination: number; parentId?: string }) => {
    setData(produce(draft => {
      if (type === 'workstream') {
        const [removed] = draft.workstreams.splice(source, 1);
        draft.workstreams.splice(destination, 0, removed);
      } else if (type === 'project' && parentId) {
          const workstream = draft.workstreams.find(ws => ws.id === parentId);
          if (workstream) {
            const [removed] = workstream.projects.splice(source, 1);
            workstream.projects.splice(destination, 0, removed);
          }
      } else if (type === 'roadmap' && parentId) {
          for (const ws of draft.workstreams) {
              const project = ws.projects.find(p => p.id === parentId);
              if (project) {
                const [removed] = project.roadmap.splice(source, 1);
                project.roadmap.splice(destination, 0, removed);
                return;
              }
          }
      } else if (type === 'task' && parentId) {
        for (const ws of draft.workstreams) {
            for (const p of ws.projects) {
                const roadmapStep = p.roadmap.find(rs => rs.id === parentId);
                if (roadmapStep) {
                    const [removed] = roadmapStep.tasks.splice(source, 1);
                    roadmapStep.tasks.splice(destination, 0, removed);
                    return;
                }
            }
        }
      }
    }));
  }, []);

  const handleToggleTask = useCallback((taskId: string) => {
    setData(produce(draft => {
      const found = findTask(draft, taskId);
      if (found) {
        const isCompleting = found.task.status !== 'done';
        found.task.status = isCompleting ? 'done' : 'todo';
        if(isCompleting) {
            setRecentlyCompletedTaskId(taskId);
            setTimeout(() => setRecentlyCompletedTaskId(null), 1000);
        }
      }
    }));
  }, []);

  const onUpdateTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    setData(produce(draft => {
        const found = findTask(draft, taskId);
        if (found) {
            const isCompleting = found.task.status !== 'done' && status === 'done';
            found.task.status = status;
            if(isCompleting) {
                setRecentlyCompletedTaskId(taskId);
                setTimeout(() => setRecentlyCompletedTaskId(null), 1000);
            }
        }
    }));
  }, []);

  const onAddWorkstream = useCallback((workstream: Omit<Workstream, 'id' | 'projects'>) => {
    setData(produce(draft => {
      draft.workstreams.unshift({ ...workstream, id: uuidv4(), projects: [] });
    }));
    setIsAddingWorkstream(false);
  }, []);

  const onAddProject = useCallback((workstreamId: string, project: Omit<Project, 'id' | 'roadmap' | 'notes'>) => {
    setData(produce(draft => {
      const workstream = draft.workstreams.find(ws => ws.id === workstreamId);
      if (workstream) {
        workstream.projects.push({ ...project, id: uuidv4(), roadmap: [], notes: [] });
      }
    }));
  }, []);

  const onAddRoadmapStep = useCallback((projectId: string, step: Omit<RoadmapStep, 'id' | 'tasks'>) => {
    setData(produce(draft => {
      for (const ws of draft.workstreams) {
        const project = ws.projects.find(p => p.id === projectId);
        if (project) {
          project.roadmap.push({ ...step, id: uuidv4(), tasks: [] });
          return;
        }
      }
    }));
  }, []);

  const onAddTask = useCallback((roadmapStepId: string, task: Omit<Task, 'id' | 'status'>) => {
    setData(produce(draft => {
      for (const ws of draft.workstreams) {
        for (const p of ws.projects) {
          const roadmapStep = p.roadmap.find(rs => rs.id === roadmapStepId);
          if (roadmapStep) {
            roadmapStep.tasks.push({ ...task, id: uuidv4(), status: 'todo' });
            return;
          }
        }
      }
    }));
  }, []);

  const onAddNote = useCallback((projectId: string, note: Omit<Note, 'id'>) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            const project = ws.projects.find(p => p.id === projectId);
            if (project) {
                if (!project.notes) project.notes = [];
                project.notes.push({ ...note, id: uuidv4() });
                return;
            }
        }
    }));
  }, []);
  
  const onEditWorkstream = useCallback((workstreamId: string, updates: { title: string; description: string; type: WorkstreamType }) => {
    setData(produce(draft => {
        const workstream = draft.workstreams.find(ws => ws.id === workstreamId);
        if (workstream) {
            workstream.title = updates.title;
            workstream.description = updates.description;
            workstream.type = updates.type;
        }
    }));
  }, []);

  const onDeleteWorkstream = useCallback((workstreamId: string) => {
    setData(produce(draft => {
        draft.workstreams = draft.workstreams.filter(ws => ws.id !== workstreamId);
    }));
  }, []);

  const onEditProject = useCallback((projectId: string, updates: { title: string; description: string }) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            const project = ws.projects.find(p => p.id === projectId);
            if (project) {
                project.title = updates.title;
                project.description = updates.description;
                return;
            }
        }
    }));
  }, []);

  const onDeleteProject = useCallback((projectId: string) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            ws.projects = ws.projects.filter(p => p.id !== projectId);
        }
    }));
  }, []);

  const onEditRoadmapStep = useCallback((stepId: string, updates: { title: string; description: string }) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            for (const p of ws.projects) {
                const step = p.roadmap.find(rs => rs.id === stepId);
                if (step) {
                    step.title = updates.title;
                    step.description = updates.description;
                    return;
                }
            }
        }
    }));
  }, []);

  const onDeleteRoadmapStep = useCallback((stepId: string) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            for (const p of ws.projects) {
                p.roadmap = p.roadmap.filter(rs => rs.id !== stepId);
            }
        }
    }));
  }, []);

  const onEditTask = useCallback((taskId: string, newText: string) => {
    setData(produce(draft => {
        const found = findTask(draft, taskId);
        if (found) {
            found.task.text = newText;
        }
    }));
  }, []);

  const onDeleteTask = useCallback((taskId: string) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            for (const p of ws.projects) {
                for (const rs of p.roadmap) {
                    rs.tasks = rs.tasks.filter(t => t.id !== taskId);
                }
            }
        }
    }));
  }, []);

  const onEditNote = useCallback((noteId: string, newText: string) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            for (const p of ws.projects) {
                const note = p.notes?.find(n => n.id === noteId);
                if (note) {
                    note.text = newText;
                    return;
                }
            }
        }
    }));
  }, []);
  
  const onDeleteNote = useCallback((noteId: string) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            for (const p of ws.projects) {
                if (p.notes) {
                    p.notes = p.notes.filter(n => n.id !== noteId);
                }
            }
        }
    }));
  }, []);
  
  const onAddSubtask = useCallback((taskId: string, subtask: Omit<Subtask, 'id' | 'completed'>) => {
    setData(produce(draft => {
        const found = findTask(draft, taskId);
        if (found) {
            if (!found.task.subtasks) found.task.subtasks = [];
            found.task.subtasks.push({ ...subtask, id: uuidv4(), completed: false });
        }
    }));
  }, []);

  const onToggleSubtask = useCallback((subtaskId: string) => {
    setData(produce(draft => {
        const found = findSubtask(draft, subtaskId);
        if (found) {
            found.subtask.completed = !found.subtask.completed;
        }
    }));
  }, []);

  const onEditSubtask = useCallback((subtaskId: string, newText: string) => {
    setData(produce(draft => {
        const found = findSubtask(draft, subtaskId);
        if (found) {
            found.subtask.text = newText;
        }
    }));
  }, []);

  const onDeleteSubtask = useCallback((subtaskId: string) => {
    setData(produce(draft => {
        const found = findSubtask(draft, subtaskId);
        if (found) {
            found.parentTask.subtasks = found.parentTask.subtasks?.filter(st => st.id !== subtaskId);
        }
    }));
  }, []);

  const onAddTaskNote = useCallback((taskId: string, note: Omit<Note, 'id'>) => {
    setData(produce(draft => {
        const found = findTask(draft, taskId);
        if (found) {
            if (!found.task.notes) found.task.notes = [];
            found.task.notes.push({ ...note, id: uuidv4() });
        }
    }));
  }, []);

  const onEditTaskNote = useCallback((noteId: string, newText: string) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            for (const p of ws.projects) {
                for (const rs of p.roadmap) {
                    for (const t of rs.tasks) {
                        const note = t.notes?.find(n => n.id === noteId);
                        if (note) {
                            note.text = newText;
                            return;
                        }
                    }
                }
            }
        }
    }));
  }, []);

  const onDeleteTaskNote = useCallback((noteId: string) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            for (const p of ws.projects) {
                for (const rs of p.roadmap) {
                    for (const t of rs.tasks) {
                        if (t.notes) {
                            t.notes = t.notes.filter(n => n.id !== noteId);
                        }
                    }
                }
            }
        }
    }));
  }, []);

  const onAddAttachment = useCallback((parentId: string, attachment: Omit<Attachment, 'id' | 'createdAt'>, parentType: 'project' | 'task') => {
    setData(produce(draft => {
        const newAttachment = { ...attachment, id: uuidv4(), createdAt: new Date().toISOString() };
        if (parentType === 'project') {
            for (const ws of draft.workstreams) {
                const project = ws.projects.find(p => p.id === parentId);
                if (project) {
                    if (!project.attachments) project.attachments = [];
                    project.attachments.push(newAttachment);
                    return;
                }
            }
        } else {
            const found = findTask(draft, parentId);
            if (found) {
                if (!found.task.attachments) found.task.attachments = [];
                found.task.attachments.push(newAttachment);
            }
        }
    }));
  }, []);
  
  const onDeleteAttachment = useCallback((parentId: string, attachmentId: string, parentType: 'project' | 'task') => {
    setData(produce(draft => {
        if (parentType === 'project') {
            for (const ws of draft.workstreams) {
                const project = ws.projects.find(p => p.id === parentId);
                if (project && project.attachments) {
                    project.attachments = project.attachments.filter(a => a.id !== attachmentId);
                    return;
                }
            }
        } else {
            const found = findTask(draft, parentId);
            if (found && found.task.attachments) {
                found.task.attachments = found.task.attachments.filter(a => a.id !== attachmentId);
            }
        }
    }));
  }, []);

  const onSetTaskPriority = useCallback((taskId: string, priority: Priority) => {
    setData(produce(draft => {
        const found = findTask(draft, taskId);
        if (found) {
            found.task.priority = priority;
        }
    }));
  }, []);

  const onSetTaskDueDate = useCallback((taskId: string, dueDate: string | null) => {
    setData(produce(draft => {
        const found = findTask(draft, taskId);
        if (found) {
            found.task.dueDate = dueDate || undefined;
        }
    }));
  }, []);

  const onSetProjectDueDate = useCallback((projectId: string, dueDate: string | null) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            const project = ws.projects.find(p => p.id === projectId);
            if (project) {
                project.dueDate = dueDate || undefined;
                return;
            }
        }
    }));
  }, []);

  const onUpdateProjectTags = useCallback((projectId: string, tags: string[]) => {
    setData(produce(draft => {
        for (const ws of draft.workstreams) {
            const project = ws.projects.find(p => p.id === projectId);
            if (project) {
                project.tags = tags;
                return;
            }
        }
    }));
  }, []);

  const onUpdateTaskTags = useCallback((taskId: string, tags: string[]) => {
    setData(produce(draft => {
        const found = findTask(draft, taskId);
        if (found) {
            found.task.tags = tags;
        }
    }));
  }, []);

    const onAddInboxNote = useCallback((note: Omit<InboxNote, 'id' | 'createdAt'>) => {
        setData(produce(draft => {
            draft.inboxNotes.unshift({
                ...note,
                id: uuidv4(),
                createdAt: new Date().toISOString()
            });
        }));
    }, []);

    const onEditInboxNote = useCallback((noteId: string, updates: { content?: string; category?: string }) => {
        setData(produce(draft => {
            const note = draft.inboxNotes.find(n => n.id === noteId);
            if (note) {
                if (updates.content) note.content = updates.content;
                if (updates.category !== undefined) note.category = updates.category || undefined;
            }
        }));
    }, []);

    const onDeleteInboxNote = useCallback((noteId: string) => {
        setData(produce(draft => {
            draft.inboxNotes = draft.inboxNotes.filter(n => n.id !== noteId);
        }));
    }, []);

    const onMoveInboxNoteToProject = useCallback((noteId: string, projectId: string) => {
        setData(produce(draft => {
            const noteIndex = draft.inboxNotes.findIndex(n => n.id === noteId);
            if (noteIndex === -1) return;

            const [noteToMove] = draft.inboxNotes.splice(noteIndex, 1);

            for (const ws of draft.workstreams) {
                const project = ws.projects.find(p => p.id === projectId);
                if (project) {
                    if (!project.notes) project.notes = [];
                    project.notes.push({
                        id: uuidv4(),
                        text: noteToMove.content
                    });
                    return;
                }
            }
        }));
    }, []);

  const commonProps = {
    onToggleTask: handleToggleTask,
    onUpdateTaskStatus: onUpdateTaskStatus,
    onAddWorkstream: onAddWorkstream,
    onAddProject: onAddProject,
    onAddRoadmapStep: onAddRoadmapStep,
    onAddTask: onAddTask,
    onAddNote: onAddNote,
    onEditWorkstream: onEditWorkstream,
    onDeleteWorkstream: onDeleteWorkstream,
    onEditProject: onEditProject,
    onDeleteProject: onDeleteProject,
    onEditRoadmapStep: onEditRoadmapStep,
    onDeleteRoadmapStep: onDeleteRoadmapStep,
    onEditTask: onEditTask,
    onDeleteTask: onDeleteTask,
    onEditNote: onEditNote,
    onDeleteNote: onDeleteNote,
    onAddSubtask: onAddSubtask,
    onToggleSubtask: onToggleSubtask,
    onEditSubtask: onEditSubtask,
    onDeleteSubtask: onDeleteSubtask,
    onAddTaskNote: onAddTaskNote,
    onEditTaskNote: onEditTaskNote,
    onDeleteTaskNote: onDeleteTaskNote,
    onAddAttachment: onAddAttachment,
    onDeleteAttachment: onDeleteAttachment,
    onSetTaskPriority: onSetTaskPriority,
    onSetTaskDueDate: onSetTaskDueDate,
    onSetProjectDueDate: onSetProjectDueDate,
    onUpdateProjectTags: onUpdateProjectTags,
    onUpdateTaskTags: onUpdateTaskTags,
    onReorder: handleReorder,
    focus: focus,
    onSetFocus: setFocus,
    onClearFocus: () => setFocus(null),
    recentlyCompletedTaskId: recentlyCompletedTaskId,
    onPreviewAttachment: setPreviewingAttachment,
  };
  
  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen font-sans text-slate-800 dark:text-slate-200">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <RocketIcon className="w-7 h-7 text-indigo-600" />
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Clarity</h1>
              </div>
              <div className="flex items-center gap-1 bg-slate-200 dark:bg-slate-800 p-1 rounded-lg">
                  <button onClick={() => setView('clarity')} className={`px-3 py-1 text-sm font-semibold rounded-md flex items-center gap-2 ${view === 'clarity' ? 'bg-white dark:bg-slate-700 text-indigo-600' : 'text-slate-500 hover:bg-white/50 dark:hover:bg-slate-700/50'}`}>
                      <LayoutGridIcon className="w-4 h-4" />
                      All Workstreams
                  </button>
                  <button onClick={() => setView('today')} className={`px-3 py-1 text-sm font-semibold rounded-md flex items-center gap-2 ${view === 'today' ? 'bg-white dark:bg-slate-700 text-indigo-600' : 'text-slate-500 hover:bg-white/50 dark:hover:bg-slate-700/50'}`}>
                      <StarIcon className="w-4 h-4" />
                      Today
                  </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                  onClick={() => setShowGuidebook(true)}
                  className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                  aria-label="Show guidebook"
                >
                  <BookOpenIcon className="w-5 h-5" />
              </button>
              <button
                  onClick={() => setShowHelp(true)}
                  className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                  aria-label="Show keyboard shortcuts"
                >
                  <KeyboardIcon className="w-5 h-5" />
              </button>
               <button
                  onClick={handleLogout}
                  className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                  aria-label="Log out"
                >
                  <LogoutIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {view === 'clarity' ? (
            <ClarityView
              data={data}
              activeFilters={activeFilters}
              onToggleFilter={handleToggleFilter}
              isAddingWorkstream={isAddingWorkstream}
              onSetIsAddingWorkstream={setIsAddingWorkstream}
              onAddInboxNote={onAddInboxNote}
              onEditInboxNote={onEditInboxNote}
              onDeleteInboxNote={onDeleteInboxNote}
              onMoveInboxNoteToProject={onMoveInboxNoteToProject}
              {...commonProps}
            />
        ) : (
            <TodayView 
                data={data}
                {...commonProps}
            />
        )}
      </main>
      {showGuidebook && <Guidebook onClose={() => setShowGuidebook(false)} />}
      {showHelp && <KeyboardShortcutsHelp onClose={() => setShowHelp(false)} />}
      {previewingAttachment && <AttachmentPreviewModal attachment={previewingAttachment} onClose={() => setPreviewingAttachment(null)} />}
    </div>
  );
};
export default App;