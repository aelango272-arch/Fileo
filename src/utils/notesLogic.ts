import {
  Note,
  NoteCategory,
  NoteFormValues,
  NoteSortBy,
  NoteStats,
  NoteValidationErrors,
  NoteViewFilter,
} from '../types/note';

export const NOTES_STORAGE_KEY = 'folio_notes_v1';

export const ALL_CATEGORIES: NoteCategory[] = [
  NoteCategory.Work,
  NoteCategory.Personal,
  NoteCategory.Ideas,
  NoteCategory.Study,
];

export const SEED_NOTES: Note[] = [
  {
    id: 'note-architecture-principles',
    title: 'Frontend Architecture Notes',
    content:
      'Keep pure domain logic decoupled from React components so state transitions and filtering can be unit-tested independently.\n\nChecklist for new modules:\n- Define explicit TypeScript contracts first\n- Isolate Local Storage serialization behind safe fallbacks\n- Keep form validation predictable and user-facing\n- Verify responsive layout at both desktop and mobile widths',
    category: NoteCategory.Work,
    tags: ['architecture', 'react', 'frontend'],
    pinned: true,
    archived: false,
    createdAt: '2026-12-10T09:30:00.000Z',
    updatedAt: '2026-12-16T14:20:00.000Z',
  },
  {
    id: 'note-weekly-reading',
    title: 'Reading Queue & Study Plan',
    content:
      'Focus areas for the next two weeks:\n1. Designing Data-Intensive Applications — Chapter 5 on replication lag and read-your-writes consistency.\n2. Web Accessibility Patterns — Keyboard navigation inside modal dialogs and comboboxes.\n3. CSS Grid & Subgrid layouts for editorial typography.',
    category: NoteCategory.Study,
    tags: ['reading', 'systems', 'accessibility'],
    pinned: false,
    archived: false,
    createdAt: '2026-12-11T16:15:00.000Z',
    updatedAt: '2026-12-15T19:05:00.000Z',
  },
  {
    id: 'note-product-ideas',
    title: 'Offline-First Habit Tracker Concept',
    content:
      'A minimal daily habit log that opens in under 100ms, stores entries locally without sign-up friction, and lets you export clean CSV summaries at the end of each month.\n\nCore principle: zero visual clutter—just today, this week, and a quiet streak counter.',
    category: NoteCategory.Ideas,
    tags: ['product', 'offline-first', 'design'],
    pinned: false,
    archived: false,
    createdAt: '2026-12-12T11:00:00.000Z',
    updatedAt: '2026-12-14T10:40:00.000Z',
  },
  {
    id: 'note-weekend-groceries',
    title: 'Sunday Market & Kitchen Prep',
    content:
      'Ingredients to pick up Saturday morning:\n- Sourdough loaf and olive oil\n- Fresh basil, cherry tomatoes, and garlic\n- Roasted chickpeas and lemons\n- Whole coffee beans (medium roast)\n\nPrep roasted vegetables in advance for quick weekday lunches.',
    category: NoteCategory.Personal,
    tags: ['errands', 'cooking'],
    pinned: false,
    archived: false,
    createdAt: '2026-12-13T08:45:00.000Z',
    updatedAt: '2026-12-13T09:10:00.000Z',
  },
  {
    id: 'note-q4-retrospective',
    title: 'Q4 Sprint Retrospective Summary',
    content:
      'Completed migration to Vite 8 and reduced initial bundle size by 28%. Team agreed to adopt shorter weekly design reviews and keep documentation closer to the codebase.',
    category: NoteCategory.Work,
    tags: ['retrospective', 'team'],
    pinned: false,
    archived: true,
    createdAt: '2026-11-28T17:00:00.000Z',
    updatedAt: '2026-12-02T12:00:00.000Z',
  },
];

export function generateNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `note-${crypto.randomUUID()}`;
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function parseTags(tagsInput: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tagsInput.split(',')) {
    const trimmed = raw.trim().replace(/\s+/g, ' ');
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
    if (result.length >= 8) break;
  }
  return result;
}

export function formatTagsInput(tags: string[]): string {
  return tags.join(', ');
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function estimateReadingTimeMinutes(text: string): number {
  const words = countWords(text);
  if (words === 0) return 0;
  return Math.max(1, Math.ceil(words / 200));
}

export function validateNoteInput(values: NoteFormValues): NoteValidationErrors {
  const errors: NoteValidationErrors = {};
  const trimmedTitle = values.title.trim();
  const trimmedContent = values.content.trim();

  if (!trimmedTitle) {
    errors.title = 'Please enter a note title.';
  } else if (trimmedTitle.length < 2) {
    errors.title = 'Title must be at least 2 characters.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (!trimmedContent) {
    errors.content = 'Please write some content for your note.';
  }

  return errors;
}

export function createNoteRecord(
  values: NoteFormValues,
  nowIso: string = new Date().toISOString(),
  id: string = generateNoteId()
): Note {
  return {
    id,
    title: values.title.trim(),
    content: values.content.trim(),
    category: values.category,
    tags: parseTags(values.tagsInput),
    pinned: values.pinned,
    archived: false,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function updateNoteRecord(
  existing: Note,
  values: NoteFormValues,
  nowIso: string = new Date().toISOString()
): Note {
  return {
    ...existing,
    title: values.title.trim(),
    content: values.content.trim(),
    category: values.category,
    tags: parseTags(values.tagsInput),
    pinned: values.pinned,
    updatedAt: nowIso,
  };
}

export interface FilterNotesOptions {
  view: NoteViewFilter;
  category: NoteCategory | 'All';
  query: string;
  sortBy: NoteSortBy;
}

export function filterAndSortNotes(notes: Note[], options: FilterNotesOptions): Note[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = notes.filter((note) => {
    if (options.view === 'active' && note.archived) return false;
    if (options.view === 'pinned' && (note.archived || !note.pinned)) return false;
    if (options.view === 'archive' && !note.archived) return false;

    if (options.category !== 'All' && note.category !== options.category) {
      return false;
    }

    if (normalizedQuery) {
      const inTitle = note.title.toLowerCase().includes(normalizedQuery);
      const inContent = note.content.toLowerCase().includes(normalizedQuery);
      const inCategory = note.category.toLowerCase().includes(normalizedQuery);
      const inTags = note.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));
      if (!inTitle && !inContent && !inCategory && !inTags) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.view === 'active' && a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }

    if (options.sortBy === NoteSortBy.Title) {
      return a.title.localeCompare(b.title);
    }

    if (options.sortBy === NoteSortBy.Created) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }

    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function computeNoteStats(notes: Note[]): NoteStats {
  const categoryCounts: Record<NoteCategory, number> = {
    [NoteCategory.Work]: 0,
    [NoteCategory.Personal]: 0,
    [NoteCategory.Ideas]: 0,
    [NoteCategory.Study]: 0,
  };

  let totalActive = 0;
  let totalPinned = 0;
  let totalArchived = 0;

  for (const note of notes) {
    if (note.archived) {
      totalArchived += 1;
    } else {
      totalActive += 1;
      if (note.pinned) {
        totalPinned += 1;
      }
      if (note.category in categoryCounts) {
        categoryCounts[note.category] += 1;
      }
    }
  }

  return {
    totalActive,
    totalPinned,
    totalArchived,
    categoryCounts,
  };
}

function isValidNote(candidate: unknown): candidate is Note {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.content === 'string' &&
    typeof obj.category === 'string' &&
    ALL_CATEGORIES.includes(obj.category as NoteCategory) &&
    Array.isArray(obj.tags) &&
    typeof obj.pinned === 'boolean' &&
    typeof obj.archived === 'boolean' &&
    typeof obj.createdAt === 'string' &&
    typeof obj.updatedAt === 'string'
  );
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export function loadNotesFromStorage(storage: StorageLike | null | undefined): Note[] {
  if (!storage) return SEED_NOTES;
  try {
    const raw = storage.getItem(NOTES_STORAGE_KEY);
    if (raw === null) {
      storage.setItem(NOTES_STORAGE_KEY, JSON.stringify(SEED_NOTES));
      return SEED_NOTES;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return SEED_NOTES;
    }
    return parsed.filter(isValidNote);
  } catch {
    return SEED_NOTES;
  }
}

export function saveNotesToStorage(
  storage: StorageLike | null | undefined,
  notes: Note[]
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

export function formatNoteDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return 'Unknown date';
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function createExcerpt(content: string, maxLength: number = 140): string {
  const flattened = content.replace(/\s+/g, ' ').trim();
  if (flattened.length <= maxLength) return flattened;
  return `${flattened.slice(0, maxLength).trimEnd()}…`;
}
