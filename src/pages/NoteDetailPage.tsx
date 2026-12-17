import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Archive, ArchiveRestore, ArrowLeft, Pencil, Pin, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Note } from '../types/note';
import { countWords, estimateReadingTimeMinutes, formatNoteDate } from '../utils/notesLogic';

interface NoteDetailPageProps {
  getNoteById: (id: string | undefined) => Note | undefined;
  onTogglePin: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

export function NoteDetailPage({
  getNoteById,
  onTogglePin,
  onToggleArchive,
  onDeleteNote,
}: NoteDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const note = getNoteById(id);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useDocumentTitle(note ? `${note.title} — Folio Notes` : 'Note Not Found — Folio Notes');

  if (!note) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          title="Note not found"
          description="This note may have been deleted or the link is no longer valid."
          actionLabel="Back to All Notes"
          actionTo="/"
        />
      </div>
    );
  }

  const words = countWords(note.content);
  const readMinutes = estimateReadingTimeMinutes(note.content);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={note.archived ? '/archive' : '/'}
          className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{note.archived ? 'Back to Archive' : 'Back to Notes'}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {!note.archived && (
            <button
              type="button"
              onClick={() => onTogglePin(note.id)}
              aria-pressed={note.pinned}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                note.pinned
                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Pin className="h-4 w-4" aria-hidden="true" />
              <span>{note.pinned ? 'Pinned' : 'Pin'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleArchive(note.id)}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            {note.archived ? (
              <>
                <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
                <span>Restore</span>
              </>
            ) : (
              <>
                <Archive className="h-4 w-4" aria-hidden="true" />
                <span>Archive</span>
              </>
            )}
          </button>

          <Link
            to={`/notes/${note.id}/edit`}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Edit</span>
          </Link>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-slate-800">{note.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Updated {formatNoteDate(note.updatedAt)}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {words} {words === 1 ? 'word' : 'words'}
          </span>
          {readMinutes > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{readMinutes} min read</span>
            </>
          )}
          {note.archived && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700">Archived</span>
            </>
          )}
        </div>

        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {note.title}
        </h2>

        {note.tags.length > 0 && (
          <p className="mt-3 text-xs text-slate-500">
            {note.tags.map((tag) => `#${tag}`).join(' · ')}
          </p>
        )}

        <div className="mt-6 border-t border-slate-100 pt-6">
          <div className="whitespace-pre-wrap text-base leading-relaxed text-slate-700">
            {note.content}
          </div>
        </div>
      </article>

      <ConfirmDialog
        open={confirmOpen}
        title={`Delete "${note.title}"?`}
        description="This will permanently remove the note from Local Storage. This action cannot be undone."
        confirmLabel="Delete Note"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          onDeleteNote(note.id);
          setConfirmOpen(false);
          navigate(note.archived ? '/archive' : '/', { replace: true });
        }}
      />
    </div>
  );
}
