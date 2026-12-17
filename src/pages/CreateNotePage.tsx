import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { NoteEditorForm } from '../components/NoteEditorForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Note, NoteCategory, NoteFormValues } from '../types/note';

interface CreateNotePageProps {
  onCreateNote: (values: NoteFormValues) => Note;
}

export function CreateNotePage({ onCreateNote }: CreateNotePageProps) {
  useDocumentTitle('New Note — Folio Notes');
  const navigate = useNavigate();

  const initialValues: NoteFormValues = {
    title: '',
    content: '',
    category: NoteCategory.Work,
    tagsInput: '',
    pinned: false,
  };

  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Notes</span>
        </Link>
      </div>

      <NoteEditorForm
        initialValues={initialValues}
        submitLabel="Save Note"
        onSubmit={(values) => {
          const created = onCreateNote(values);
          navigate(`/notes/${created.id}`);
        }}
        onCancel={() => navigate('/')}
      />
    </div>
  );
}
