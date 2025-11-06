

import React from 'react';
// fix: The 'Idea' type is not defined. Using the compatible 'Note' type and aliasing it as 'Idea' for this unused component.
import { Note as Idea } from '../types';
import { LightbulbIcon } from './icons/LightbulbIcon';

interface IdeaCardProps {
  idea: Idea;
}

const IdeaCard: React.FC<IdeaCardProps> = ({ idea }) => {
  return (
    <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/30 p-3 rounded-lg">
      <div className="flex-shrink-0 text-amber-500">
        <LightbulbIcon className="w-5 h-5" />
      </div>
      <p className="text-sm text-slate-700 dark:text-slate-300">{idea.text}</p>
    </div>
  );
};

export default IdeaCard;