// Define all the types used throughout the application.
export type WorkstreamType = 'Startup' | 'Client' | 'Personal' | 'Idea Bank';
export type Priority = 'low' | 'medium' | 'high' | 'none';
export type TaskStatus = 'todo' | 'inprogress' | 'done';

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Note {
  id: string;
  text: string;
}

// New Attachment types
export type AttachmentType = 'image' | 'pdf' | 'doc' | 'link' | 'other';

export interface Attachment {
  id: string;
  name: string;
  type: AttachmentType;
  url: string; // Data URL for files, regular URL for links
  createdAt: string;
}

export interface Task {
  id:string;
  text: string;
  status: TaskStatus;
  subtasks?: Subtask[];
  notes?: Note[];
  attachments?: Attachment[];
  dueDate?: string;
  priority?: Priority;
  tags?: string[];
}

export interface RoadmapStep {
  id: string;
  title: string;
  description: string;
  tasks: Task[];
}

export interface InboxNote {
  id: string;
  content: string;
  category?: string;
  createdAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  roadmap: RoadmapStep[];
  notes: Note[];
  attachments?: Attachment[];
  dueDate?: string;
  tags?: string[];
}

export interface Workstream {
  id: string;
  title: string;
  description: string;
  type: WorkstreamType;
  projects: Project[];
}

export interface ClarityOutput {
  workstreams: Workstream[];
  inboxNotes: InboxNote[];
}
