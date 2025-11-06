import React from 'react';

interface TagChipProps {
  tag: string;
  onRemove?: () => void;
  onClick?: () => void;
  isActive?: boolean;
}

const TagChip: React.FC<TagChipProps> = ({ tag, onRemove, onClick, isActive }) => {
  const baseClasses = "flex items-center rounded-full text-xs font-medium transition-colors";
  const colorClasses = isActive
    ? "bg-indigo-600 text-white"
    : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300";
  
  const interactiveClasses = onClick 
    ? `cursor-pointer ${isActive ? 'hover:bg-indigo-700' : 'hover:bg-slate-300 dark:hover:bg-slate-600'}`
    : "";
  
  const paddingClasses = onRemove ? "pl-2 pr-1 py-0.5" : "px-2 py-0.5";

  return (
    <div className={`${baseClasses} ${colorClasses} ${interactiveClasses} ${paddingClasses}`} onClick={onClick}>
      <span>{tag}</span>
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/20"
          aria-label={`Remove tag ${tag}`}
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default TagChip;
