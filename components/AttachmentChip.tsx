import React from 'react';
import { Attachment } from '../types';
import { DeleteIcon } from './icons/DeleteIcon';
import { LinkIcon } from './icons/LinkIcon';
import { FileIcon } from './icons/FileIcon';

// A simple helper to get an icon based on type
const getIcon = (type: Attachment['type']) => {
  switch (type) {
    case 'link':
      return <LinkIcon className="w-4 h-4" />;
    // Can add more specific icons for pdf, doc, etc. later
    case 'image':
    case 'pdf':
    case 'doc':
    case 'other':
    default:
      return <FileIcon className="w-4 h-4" />;
  }
};

interface AttachmentChipProps {
  attachment: Attachment;
  onDelete: () => void;
  onPreview: (attachment: Attachment) => void;
}

const AttachmentChip: React.FC<AttachmentChipProps> = ({ attachment, onDelete, onPreview }) => {
  const content = (
    <div
      className="flex items-center gap-2 px-3 py-1.5 flex-grow truncate"
      title={attachment.name}
    >
      <span className="flex-shrink-0 text-slate-500 dark:text-slate-400">
        {getIcon(attachment.type)}
      </span>
      <span className="truncate">{attachment.name}</span>
    </div>
  );

  return (
    <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-700/50 rounded-md text-sm group">
      <div className="flex-grow min-w-0">
        {attachment.type === 'link' ? (
          <a
            href={attachment.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-slate-700 dark:text-slate-300 hover:underline w-full"
          >
            {content}
          </a>
        ) : (
          <button
            onClick={() => onPreview(attachment)}
            className="flex items-center text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600/50 rounded-l-md w-full text-left"
          >
            {content}
          </button>
        )}
      </div>
      <button 
        onClick={onDelete} 
        className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" 
        aria-label={`Delete attachment ${attachment.name}`}
      >
        <DeleteIcon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default AttachmentChip;