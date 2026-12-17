import { Link } from 'react-router-dom';
import { Archive, ArchiveRestore, Pencil, Pin, Trash2 } from 'lucide-react';
import { Note } from '../types/note';
import { countWords, createExcerpt, formatNoteDate } from '../utils/notesLogic';

interface NoteCardProps {
  note: Note;
  onTogglePin: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onRequestDelete: (note: Note) => void;
}

export function NoteCard({
  note,
  onTogglePin,
  onToggleArchive,
  onRequestDelete,
}: NoteCardProps) {
  const words = countWords(note.content);
  const excerpt = createExcerpt(note.content, 150);

  return (
    <article
      data-testid="note-card"
      className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300"
    >
      <div>
        {/* Quiet unboxed metadata line */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-700">{note.category}</span>
          <span aria-hidden="true">·</span>
          <time dateTime={note.updatedAt} className="tabular-nums">
            {formatNoteDate(note.updatedAt)}
          </time>
          {note.pinned && !note.archived && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                <Pin className="h-3 w-3" aria-hidden="true" />
                <span>Pinned</span>
              </span>
            </>
          )}
        </div>

        {/* Title link */}
        <h2 className="mt-2 font-display text-base font-semibold leading-snug text-slate-900">
          <Link
            to={`/notes/${note.id}`}
            className="hover:text-blue-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          >
            {note.title}
          </Link>
        </h2>

        {/* Content preview */}
        <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
          {excerpt}
        </p>

        {/* Unboxed tags */}
        {note.tags.length > 0 && (
          <p className="mt-3 text-xs text-slate-500 truncate">
            {note.tags.map((tag) => `#${tag}`).join(' · ')}
          </p>
        )}
      </div>

      {/* Footer actions */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="font-mono text-xs tabular-nums text-slate-500">
          {words} {words === 1 ? 'word' : 'words'}
        </span>

        <div className="flex items-center gap-1">
          {!note.archived && (
            <button
              type="button"
              onClick={() => onTogglePin(note.id)}
              aria-label={note.pinned ? `Unpin "${note.title}"` : `Pin "${note.title}"`}
              aria-pressed={note.pinned}
              className={`flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                note.pinned
                  ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Pin className="h-4 w-4" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleArchive(note.id)}
            aria-label={
              note.archived ? `Restore "${note.title}"` : `Archive "${note.title}"`
            }
            className="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            {note.archived ? (
              <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Archive className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            to={`/notes/${note.id}/edit`}
            aria-label={`Edit "${note.title}"`}
            className="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => onRequestDelete(note)}
            aria-label={`Delete "${note.title}"`}
            className="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
