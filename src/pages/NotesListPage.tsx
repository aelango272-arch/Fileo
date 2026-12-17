import { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { FilterBar } from '../components/FilterBar';
import { NoteCard } from '../components/NoteCard';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Note, NoteCategory, NoteSortBy, NoteViewFilter } from '../types/note';
import { filterAndSortNotes } from '../utils/notesLogic';

interface NotesListPageProps {
  view: NoteViewFilter;
  notes: Note[];
  query: string;
  onQueryChange: (query: string) => void;
  activeCategory: NoteCategory | 'All';
  onCategoryChange: (category: NoteCategory | 'All') => void;
  sortBy: NoteSortBy;
  onSortChange: (sortBy: NoteSortBy) => void;
  onTogglePin: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onRestoreSamples: () => void;
}

const VIEW_TITLES: Record<NoteViewFilter, string> = {
  active: 'All Notes — Folio Notes',
  pinned: 'Pinned Notes — Folio Notes',
  archive: 'Archived Notes — Folio Notes',
};

export function NotesListPage({
  view,
  notes,
  query,
  onQueryChange,
  activeCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  onTogglePin,
  onToggleArchive,
  onDeleteNote,
  onRestoreSamples,
}: NotesListPageProps) {
  useDocumentTitle(VIEW_TITLES[view]);

  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  const visibleNotes = useMemo(
    () =>
      filterAndSortNotes(notes, {
        view,
        category: activeCategory,
        query,
        sortBy,
      }),
    [notes, view, activeCategory, query, sortBy]
  );

  const hasActiveFilters = query.trim().length > 0 || activeCategory !== 'All';

  const handleClearFilters = () => {
    onQueryChange('');
    onCategoryChange('All');
  };

  const renderEmptyState = () => {
    if (hasActiveFilters) {
      return (
        <EmptyState
          title="No matching notes found"
          description="Try adjusting your search keywords or clearing the active category filter."
          actionLabel="Clear Search & Filters"
          onAction={handleClearFilters}
        />
      );
    }

    if (view === 'pinned') {
      return (
        <EmptyState
          title="No pinned notes yet"
          description="Pin important notes to keep them at the top of your workspace for quick reference."
          actionLabel="Create New Note"
          actionTo="/notes/new"
        />
      );
    }

    if (view === 'archive') {
      return (
        <EmptyState
          title="Archive is empty"
          description="Notes you archive will stay safely stored here so you can restore or review them anytime."
        />
      );
    }

    return (
      <EmptyState
        title="Your workspace is empty"
        description="Create your first note to start organizing ideas, tasks, and reading notes locally."
        actionLabel="Create First Note"
        actionTo="/notes/new"
        secondaryLabel={notes.length === 0 ? 'Restore Sample Notes' : undefined}
        onSecondaryAction={notes.length === 0 ? onRestoreSamples : undefined}
      />
    );
  };

  return (
    <div className="space-y-6">
      <FilterBar
        query={query}
        onQueryChange={onQueryChange}
        activeCategory={activeCategory}
        onCategoryChange={onCategoryChange}
        sortBy={sortBy}
        onSortChange={onSortChange}
        resultCount={visibleNotes.length}
        onClearAll={handleClearFilters}
      />

      {visibleNotes.length === 0 ? (
        renderEmptyState()
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onTogglePin={onTogglePin}
              onToggleArchive={onToggleArchive}
              onRequestDelete={setNoteToDelete}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(noteToDelete)}
        title={noteToDelete ? `Delete "${noteToDelete.title}"?` : 'Delete note?'}
        description="This will permanently remove the note from Local Storage. This action cannot be undone."
        confirmLabel="Delete Note"
        onCancel={() => setNoteToDelete(null)}
        onConfirm={() => {
          if (noteToDelete) {
            onDeleteNote(noteToDelete.id);
            setNoteToDelete(null);
          }
        }}
      />
    </div>
  );
}
