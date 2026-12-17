import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SEED_NOTES,
  NOTES_STORAGE_KEY,
  validateNoteInput,
  parseTags,
  countWords,
  createNoteRecord,
  updateNoteRecord,
  filterAndSortNotes,
  computeNoteStats,
  loadNotesFromStorage,
  saveNotesToStorage,
  createExcerpt,
} from './notesLogic';
import { NoteCategory, NoteSortBy } from '../types/note';

function createMemoryStorage(initial?: Record<string, string>) {
  const map = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('validateNoteInput rejects empty title and content', () => {
  const errors = validateNoteInput({
    title: '   ',
    content: '',
    category: NoteCategory.Work,
    tagsInput: '',
    pinned: false,
  });
  assert.ok(errors.title);
  assert.ok(errors.content);
});

test('validateNoteInput rejects single-character title', () => {
  const errors = validateNoteInput({
    title: 'A',
    content: 'Valid content',
    category: NoteCategory.Personal,
    tagsInput: '',
    pinned: false,
  });
  assert.equal(errors.title, 'Title must be at least 2 characters.');
  assert.equal(errors.content, undefined);
});

test('validateNoteInput accepts valid note form input', () => {
  const errors = validateNoteInput({
    title: 'Quarterly Roadmap',
    content: 'Outline key Q1 product milestones.',
    category: NoteCategory.Work,
    tagsInput: 'roadmap, q1',
    pinned: true,
  });
  assert.deepEqual(errors, {});
});

test('parseTags trims, deduplicates case-insensitively, and caps at 8', () => {
  const tags = parseTags(' React, react, TypeScript , , Vite, a, b, c, d, e, f ');
  assert.deepEqual(tags, ['React', 'TypeScript', 'Vite', 'a', 'b', 'c', 'd', 'e']);
});

test('countWords handles empty strings and multi-whitespace text', () => {
  assert.equal(countWords('   \n\t '), 0);
  assert.equal(countWords('Hello   world\nfrom  Folio'), 4);
});

test('createNoteRecord and updateNoteRecord normalize fields and preserve createdAt', () => {
  const created = createNoteRecord(
    {
      title: '  Draft Spec  ',
      content: '  Initial details  ',
      category: NoteCategory.Ideas,
      tagsInput: 'spec, draft',
      pinned: false,
    },
    '2026-12-16T10:00:00.000Z',
    'note-123'
  );

  assert.equal(created.id, 'note-123');
  assert.equal(created.title, 'Draft Spec');
  assert.equal(created.content, 'Initial details');
  assert.equal(created.archived, false);

  const updated = updateNoteRecord(
    created,
    {
      title: 'Final Spec',
      content: 'Updated details',
      category: NoteCategory.Work,
      tagsInput: 'spec, final',
      pinned: true,
    },
    '2026-12-16T12:00:00.000Z'
  );

  assert.equal(updated.createdAt, '2026-12-16T10:00:00.000Z');
  assert.equal(updated.updatedAt, '2026-12-16T12:00:00.000Z');
  assert.equal(updated.title, 'Final Spec');
  assert.equal(updated.pinned, true);
});

test('filterAndSortNotes filters by view, category, and query with pinned first in active view', () => {
  const activeResults = filterAndSortNotes(SEED_NOTES, {
    view: 'active',
    category: 'All',
    query: '',
    sortBy: NoteSortBy.Updated,
  });
  assert.equal(activeResults.length, 4);
  assert.equal(activeResults[0].pinned, true);

  const pinnedResults = filterAndSortNotes(SEED_NOTES, {
    view: 'pinned',
    category: 'All',
    query: '',
    sortBy: NoteSortBy.Updated,
  });
  assert.equal(pinnedResults.length, 1);
  assert.equal(pinnedResults[0].id, 'note-architecture-principles');

  const archivedResults = filterAndSortNotes(SEED_NOTES, {
    view: 'archive',
    category: 'All',
    query: '',
    sortBy: NoteSortBy.Updated,
  });
  assert.equal(archivedResults.length, 1);
  assert.equal(archivedResults[0].id, 'note-q4-retrospective');

  const searchResults = filterAndSortNotes(SEED_NOTES, {
    view: 'active',
    category: 'All',
    query: 'sourdough',
    sortBy: NoteSortBy.Updated,
  });
  assert.equal(searchResults.length, 1);
  assert.equal(searchResults[0].id, 'note-weekend-groceries');

  const titleSorted = filterAndSortNotes(SEED_NOTES, {
    view: 'active',
    category: NoteCategory.Study,
    query: '',
    sortBy: NoteSortBy.Title,
  });
  assert.equal(titleSorted.length, 1);
  assert.equal(titleSorted[0].category, NoteCategory.Study);
});

test('computeNoteStats counts active, pinned, archived, and categories accurately', () => {
  const stats = computeNoteStats(SEED_NOTES);
  assert.equal(stats.totalActive, 4);
  assert.equal(stats.totalPinned, 1);
  assert.equal(stats.totalArchived, 1);
  assert.equal(stats.categoryCounts[NoteCategory.Work], 1);
  assert.equal(stats.categoryCounts[NoteCategory.Personal], 1);
  assert.equal(stats.categoryCounts[NoteCategory.Ideas], 1);
  assert.equal(stats.categoryCounts[NoteCategory.Study], 1);
});

test('loadNotesFromStorage seeds storage when empty and preserves saved empty array', () => {
  const storage = createMemoryStorage();
  const initial = loadNotesFromStorage(storage);
  assert.equal(initial.length, SEED_NOTES.length);
  assert.ok(storage.getItem(NOTES_STORAGE_KEY));

  // If user deletes every note, empty array persists and does not re-seed
  saveNotesToStorage(storage, []);
  const afterDeleteAll = loadNotesFromStorage(storage);
  assert.equal(afterDeleteAll.length, 0);
});

test('createExcerpt collapses whitespace and truncates cleanly', () => {
  const short = createExcerpt('Short   text', 50);
  assert.equal(short, 'Short text');

  const long = createExcerpt('Word '.repeat(40), 30);
  assert.ok(long.endsWith('…'));
  assert.ok(long.length <= 31);
});
