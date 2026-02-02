export type ViewState = 'dashboard' | 'planner' | 'knowledge' | 'settings';

export interface Task {
  id: string;
  key: string; // e.g., NCOP-123
  title: string;
  type: 'bug' | 'story';
  points: number;
  status: 'pool' | 'assigned';
  assignedDate?: string; // ISO date string YYYY-MM-DD
}

export interface Note {
  id: string;
  title: string;
  icon?: string;
  coverImage?: string;
  blocks: Block[];
  folderId: string;
  updatedAt: string;
}

export interface Block {
  id: string;
  type: 'paragraph' | 'h1' | 'h2' | 'h3' | 'bullet' | 'check' | 'code' | 'callout' | 'image';
  content: string;
  checked?: boolean;
}

export interface Folder {
  id: string;
  name: string;
  type: 'project' | 'area' | 'resource' | 'archive';
}

export interface Metric {
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
}
