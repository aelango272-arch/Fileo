import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { NoteEditorForm } from '../components/NoteEditorForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Note, NoteFormValues } from '../types/note';
import { formatTagsInput } from '../utils/notesLogic';

interface EditNotePageProps {
  getNoteById: (id: string | undefined) => Note | undefined;
  onUpdateNote: (id: string, values: NoteFormValues) => Note | null;
}

export function EditNotePage({ getNoteById, onUpdateNote }: EditNotePageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const note = getNoteById(id);

  useDocumentTitle(note ? `Edit: ${note.title} — Folio Notes` : 'Note Not Found — Folio Notes');

  if (!note) {
    return (
      <div className="mx-auto max-w-3xl">
        <EmptyState
          title="Note not found"
          description="The note you tried to edit could not be found."
          actionLabel="Back to All Notes"
          actionTo="/"
        />
      </div>
    );
  }

  const initialValues: NoteFormValues = {
    title: note.title,
    content: note.content,
    category: note.category,
    tagsInput: formatTagsInput(note.tags),
    pinned: note.pinned,
  };

  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-3xl">
        <Link
          to={`/notes/${note.id}`}
          className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Note</span>
        </Link>
      </div>

      <NoteEditorForm
        key={note.id}
        initialValues={initialValues}
        submitLabel="Save Changes"
        onSubmit={(values) => {
          onUpdateNote(note.id, values);
          navigate(`/notes/${note.id}`);
        }}
        onCancel={() => navigate(`/notes/${note.id}`)}
      />
    </div>
  );
}
