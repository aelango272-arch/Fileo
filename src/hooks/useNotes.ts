import { useCallback, useEffect, useMemo, useState } from 'react';
import { Note, NoteFormValues } from '../types/note';
import {
  computeNoteStats,
  createNoteRecord,
  loadNotesFromStorage,
  NOTES_STORAGE_KEY,
  saveNotesToStorage,
  SEED_NOTES,
  updateNoteRecord,
} from '../utils/notesLogic';

function getBrowserStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>(() =>
    loadNotesFromStorage(getBrowserStorage())
  );

  useEffect(() => {
    saveNotesToStorage(getBrowserStorage(), notes);
  }, [notes]);

  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === NOTES_STORAGE_KEY) {
        setNotes(loadNotesFromStorage(getBrowserStorage()));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const stats = useMemo(() => computeNoteStats(notes), [notes]);

  const getNoteById = useCallback(
    (id: string | undefined): Note | undefined => {
      if (!id) return undefined;
      return notes.find((note) => note.id === id);
    },
    [notes]
  );

  const createNote = useCallback((values: NoteFormValues): Note => {
    const created = createNoteRecord(values);
    setNotes((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateNote = useCallback((id: string, values: NoteFormValues): Note | null => {
    let updatedNote: Note | null = null;
    setNotes((prev) =>
      prev.map((note) => {
        if (note.id !== id) return note;
        updatedNote = updateNoteRecord(note, values);
        return updatedNote;
      })
    );
    return updatedNote;
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }, []);

  const togglePin = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? {
              ...note,
              pinned: !note.pinned,
              updatedAt: new Date().toISOString(),
            }
          : note
      )
    );
  }, []);

  const toggleArchive = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? {
              ...note,
              archived: !note.archived,
              pinned: note.archived ? note.pinned : false,
              updatedAt: new Date().toISOString(),
            }
          : note
      )
    );
  }, []);

  const restoreSampleNotes = useCallback(() => {
    setNotes(SEED_NOTES);
  }, []);

  return {
    notes,
    stats,
    getNoteById,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
    toggleArchive,
    restoreSampleNotes,
  };
}
