import React, { useEffect } from 'react';
import { Attachment } from '../types';
import { CloseIcon } from './icons/CloseIcon';
import { FileIcon } from './icons/FileIcon';

interface AttachmentPreviewModalProps {
  attachment: Attachment;
  onClose: () => void;
}

const AttachmentPreviewModal: React.FC<AttachmentPreviewModalProps> = ({ attachment, onClose }) => {

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const renderPreview = () => {
    switch (attachment.type) {
      case 'image':
        return <img src={attachment.url} alt={attachment.name} className="max-w-full max-h-full object-contain mx-auto" />;
      case 'pdf':
        return <iframe src={attachment.url} title={attachment.name} className="w-full h-full border-0" />;
      case 'doc':
      case 'other':
        return (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-slate-100 dark:bg-slate-700 rounded-lg">
            <FileIcon className="w-16 h-16 text-slate-400 mb-4" />
            <p className="text-slate-600 dark:text-slate-300 mb-2">Preview not available for this file type.</p>
            <p className="font-semibold text-slate-800 dark:text-white mb-6 truncate max-w-full">{attachment.name}</p>
            <a href={attachment.url} download={attachment.name} className="px-4 py-2 text-sm font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Download File
            </a>
          </div>
        );
      case 'link': // Links should not open the modal, but as a fallback
        return <p>This is a link and should open in a new tab.</p>;
      default:
        return <p>Unsupported file type.</p>;
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in-fast"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <header className="flex-shrink-0 flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <h3 className="font-bold text-slate-800 dark:text-slate-100 truncate pr-4">{attachment.name}</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500" aria-label="Close preview">
            <CloseIcon className="w-5 h-5" />
          </button>
        </header>
        <main className="flex-grow p-4 overflow-auto">
          {renderPreview()}
        </main>
      </div>
    </div>
  );
};

export default AttachmentPreviewModal;
