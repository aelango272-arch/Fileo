export enum NoteCategory {
  Work = 'Work',
  Personal = 'Personal',
  Ideas = 'Ideas',
  Study = 'Study',
}

export enum NoteSortBy {
  Updated = 'updated',
  Created = 'created',
  Title = 'title',
}

export type NoteViewFilter = 'active' | 'pinned' | 'archive';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  tags: string[];
  pinned: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NoteFormValues {
  title: string;
  content: string;
  category: NoteCategory;
  tagsInput: string;
  pinned: boolean;
}

export interface NoteValidationErrors {
  title?: string;
  content?: string;
}

export interface NoteStats {
  totalActive: number;
  totalPinned: number;
  totalArchived: number;
  categoryCounts: Record<NoteCategory, number>;
}
