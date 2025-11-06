import React, { useState, ChangeEvent } from 'react';
import { Attachment, AttachmentType } from '../types';
import { LinkIcon } from './icons/LinkIcon';
import { FileIcon } from './icons/FileIcon';

interface AddAttachmentFormProps {
  onAddAttachment: (attachment: Omit<Attachment, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

const AddAttachmentForm: React.FC<AddAttachmentFormProps> = ({ onAddAttachment, onClose }) => {
  const [tab, setTab] = useState<'link' | 'file'>('link');
  const [url, setUrl] = useState('');
  const [linkName, setLinkName] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const getFileType = (fileName: string): AttachmentType => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension || '')) return 'image';
    if (extension === 'pdf') return 'pdf';
    if (['doc', 'docx'].includes(extension || '')) return 'doc';
    return 'other';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'link' && url.trim()) {
      try {
        new URL(url); // Validate URL
        onAddAttachment({
          name: linkName.trim() || url.trim(),
          type: 'link',
          url: url.trim(),
        });
        onClose();
      } catch (_) {
        alert('Please enter a valid URL.');
      }
    } else if (tab === 'file' && file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onAddAttachment({
          name: file.name,
          type: getFileType(file.name),
          url: event.target?.result as string, // Data URL
        });
        onClose();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      const form = e.currentTarget.closest('form');
      if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }
    if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="mt-2 p-3 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
      <div className="flex border-b border-slate-300 dark:border-slate-600 mb-3">
        <button onClick={() => setTab('link')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${tab === 'link' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' : 'text-slate-500'}`}>
            <LinkIcon className="w-4 h-4" /> Link
        </button>
        <button onClick={() => setTab('file')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${tab === 'file' ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-600' : 'text-slate-500'}`}>
            <FileIcon className="w-4 h-4" /> File
        </button>
      </div>
      <form onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
        {tab === 'link' && (
          <div className="space-y-2">
            <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" required className="w-full text-sm bg-white dark:bg-slate-700 rounded-md p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 border-slate-300 dark:border-slate-600" />
            <input type="text" value={linkName} onChange={(e) => setLinkName(e.target.value)} placeholder="Optional name" className="w-full text-sm bg-white dark:bg-slate-700 rounded-md p-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 border-slate-300 dark:border-slate-600" />
          </div>
        )}
        {tab === 'file' && (
            <div>
                <input type="file" onChange={handleFileChange} className="w-full text-sm text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-900/40 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-900/60" />
            </div>
        )}
        <div className="flex justify-end items-center gap-2 mt-3">
          <button type="button" onClick={onClose} className="px-3 py-1 text-xs font-semibold rounded-md text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-600">Cancel</button>
          <button type="submit" className="px-3 py-1 text-xs font-semibold rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50" disabled={(tab === 'link' && !url) || (tab === 'file' && !file)}>Add</button>
        </div>
      </form>
    </div>
  );
};

export default AddAttachmentForm;
