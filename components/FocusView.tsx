import React, { useMemo } from 'react';
import { ClarityOutput, Project, RoadmapStep, Task, Workstream } from '../types';
import WorkstreamCard from './WorkstreamCard';
import type { ClarityViewProps } from './ClarityView';

interface FocusViewProps extends ClarityViewProps {}

const findFocusedWorkstream = (data: ClarityOutput, focus: { type: 'project' | 'task', id: string }): Workstream | null => {
    if (focus.type === 'project') {
        for (const ws of data.workstreams) {
            const proj = ws.projects.find(p => p.id === focus.id);
            if (proj) {
                return { ...ws, projects: [proj] };
            }
        }
    } else if (focus.type === 'task') {
        for (const ws of data.workstreams) {
            for (const p of ws.projects) {
                for (const rs of p.roadmap) {
                    const task = rs.tasks.find(t => t.id === focus.id);
                    if (task) {
                        const focusedRoadmapStep: RoadmapStep = { ...rs, tasks: [task] };
                        const focusedProject: Project = { ...p, roadmap: [focusedRoadmapStep] };
                        const focusedWorkstream: Workstream = { ...ws, projects: [focusedProject] };
                        return focusedWorkstream;
                    }
                }
            }
        }
    }
    return null;
};


const FocusView: React.FC<FocusViewProps> = (props) => {
    const { data, focus, onClearFocus, onReorder, ...restProps } = props;
    
    const focusedWorkstream = useMemo(() => {
        if (!focus) return null;
        return findFocusedWorkstream(data, focus);
    }, [data, focus]);

    if (!focusedWorkstream) {
        return null; // Should not happen if focus is set, but good practice
    }
    
    return (
        <div 
            className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-40 overflow-y-auto p-4 sm:p-6 lg:p-8 animate-fade-in-fast"
            onClick={onClearFocus}
        >
            <div className="container mx-auto" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">Focus Mode</h2>
                    <button 
                        onClick={onClearFocus} 
                        className="px-4 py-2 text-sm font-medium rounded-md text-slate-800 dark:text-slate-200 bg-white/10 hover:bg-white/20 dark:bg-slate-700/50 dark:hover:bg-slate-600/50 transition-colors"
                    >
                        Exit Focus Mode
                    </button>
                </div>
                <div>
                    <WorkstreamCard 
                        workstream={focusedWorkstream}
                        onReorder={onReorder}
                        onPreviewAttachment={props.onPreviewAttachment}
                        {...restProps}
                    />
                </div>
            </div>
        </div>
    );
};

export default FocusView;