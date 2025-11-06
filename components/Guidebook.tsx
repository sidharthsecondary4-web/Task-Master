import React, { useEffect } from 'react';
import { BookOpenIcon } from './icons/BookOpenIcon';
import { RocketIcon } from './icons/RocketIcon';
import { StarIcon } from './icons/StarIcon';
import { InboxIcon } from './icons/InboxIcon';
import { FocusIcon } from './icons/FocusIcon';
import { KeyboardIcon } from './icons/KeyboardIcon';
import { ViewGridIcon } from './icons/ViewGridIcon';
import { ViewListIcon } from './icons/ViewListIcon';

interface GuidebookProps {
  onClose: () => void;
}

const GuideSection: React.FC<{ title: string, icon: React.ReactNode, children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="py-4">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-3 mb-3">
            <span className="text-indigo-600 dark:text-indigo-400">{icon}</span>
            {title}
        </h3>
        <div className="prose prose-sm dark:prose-invert max-w-none prose-p:text-slate-600 dark:prose-p:text-slate-300 prose-li:text-slate-600 dark:prose-li:text-slate-300 prose-headings:text-slate-700 dark:prose-headings:text-slate-200">
            {children}
        </div>
    </div>
);


const Guidebook: React.FC<GuidebookProps> = ({ onClose }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in-fast"
        onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-2xl flex flex-col h-[90vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3 flex-shrink-0">
          <BookOpenIcon className="w-6 h-6 text-indigo-600" />
          <h2 className="text-lg font-bold">Clarity Guidebook</h2>
        </div>
        <div className="p-6 overflow-y-auto flex-grow divide-y divide-slate-200 dark:divide-slate-700">
            <GuideSection title="The Big Picture" icon={<RocketIcon className="w-5 h-5"/>}>
                <p>Clarity helps you organize your work from broad concepts down to the smallest detail. The structure is:</p>
                <ul>
                    <li><strong>Workstreams:</strong> The highest-level categories, like a client name, a startup, or your personal goals.</li>
                    <li><strong>Projects:</strong> Specific initiatives within a workstream. Each project has its own roadmap.</li>
                    <li><strong>Roadmap Steps:</strong> Phases or stages within a project.</li>
                    <li><strong>Tasks:</strong> The individual, actionable items within a roadmap step.</li>
                </ul>
            </GuideSection>

            <GuideSection title="Navigating Your Views" icon={<StarIcon className="w-5 h-5"/>}>
                <p>Use the buttons in the header to switch between two main views:</p>
                <ul>
                    <li><strong>All Workstreams:</strong> Your main dashboard showing everything you're working on.</li>
                    <li><strong>Today:</strong> A focused view showing only tasks that are due today or are overdue. It's perfect for planning your day and building momentum.</li>
                </ul>
            </GuideSection>

            <GuideSection title="Working with Tasks" icon={<ViewListIcon className="w-5 h-5"/>}>
                <h4>List vs. Kanban View</h4>
                <p>Each roadmap step can be viewed in two ways. Use the toggle icons <ViewListIcon className="w-4 h-4 inline-block"/> / <ViewGridIcon className="w-4 h-4 inline-block"/> to switch.</p>
                <ul>
                    <li><strong>List View:</strong> A classic checklist. Completed tasks move to a collapsible "Completed" section at the bottom.</li>
                    <li><strong>Kanban View:</strong> A board with "To Do," "In Progress," and "Done" columns. You can drag and drop tasks between columns to update their status.</li>
                </ul>
                <h4>Task Details</h4>
                <p>Click "Details" on a task to expand it and manage:</p>
                <ul>
                    <li><strong>Subtasks:</strong> Break down complex tasks into smaller steps.</li>
                    <li><strong>Notes:</strong> Add context or reminders.</li>
                    <li><strong>Attachments:</strong> Add files and links. Click an uploaded file to see an in-app preview.</li>
                    <li><strong>Priority & Due Date:</strong> Set priority levels and deadlines for better planning.</li>
                </ul>
            </GuideSection>

            <GuideSection title="The Inbox" icon={<InboxIcon className="w-5 h-5"/>}>
                <p>The Inbox on the right is your digital scratchpad. Use it to quickly capture any thought, idea, or to-do without breaking your flow.</p>
                <ul>
                    <li>Add notes and optional categories (e.g., #feature-idea).</li>
                    <li>Filter your inbox by clicking on a category.</li>
                    <li>When you're ready to act on a note, use the "Move to..." button to send it directly to the notes section of any project.</li>
                </ul>
            </GuideSection>

             <GuideSection title="Productivity Boosters" icon={<FocusIcon className="w-5 h-5"/>}>
                <h4>Focus Mode</h4>
                <p>Click the focus icon <FocusIcon className="w-4 h-4 inline-block"/> on any project or task to enter Focus Mode. This hides everything else, allowing you to concentrate on one thing at a time.</p>
                <h4>Drag & Drop</h4>
                <p>You can reorder almost anything by dragging the handle that appears on hover. This works for workstreams, projects, roadmap steps, and tasks.</p>
                 <h4>Keyboard Shortcuts</h4>
                <p>Press <kbd className="px-1.5 py-0.5 text-xs font-semibold text-slate-600 bg-slate-200 dark:text-slate-300 dark:bg-slate-700 rounded-md">?</kbd> anytime to see a full list of keyboard shortcuts for quick navigation and actions.</p>
            </GuideSection>

        </div>
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-700 text-right rounded-b-lg flex-shrink-0">
            <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
                Got it!
            </button>
        </div>
      </div>
    </div>
  );
};

export default Guidebook;
