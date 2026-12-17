import { FormEvent, useState } from 'react';
import { NoteCategory, NoteFormValues, NoteValidationErrors } from '../types/note';
import {
  ALL_CATEGORIES,
  countWords,
  estimateReadingTimeMinutes,
  validateNoteInput,
} from '../utils/notesLogic';

interface NoteEditorFormProps {
  initialValues: NoteFormValues;
  submitLabel: string;
  onSubmit: (values: NoteFormValues) => void;
  onCancel: () => void;
}

export function NoteEditorForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: NoteEditorFormProps) {
  const [title, setTitle] = useState(initialValues.title);
  const [content, setContent] = useState(initialValues.content);
  const [category, setCategory] = useState<NoteCategory>(initialValues.category);
  const [tagsInput, setTagsInput] = useState(initialValues.tagsInput);
  const [pinned, setPinned] = useState(initialValues.pinned);
  const [errors, setErrors] = useState<NoteValidationErrors>({});

  const wordCount = countWords(content);
  const readMinutes = estimateReadingTimeMinutes(content);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values: NoteFormValues = {
      title,
      content,
      category,
      tagsInput,
      pinned,
    };
    const nextErrors = validateNoteInput(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    onSubmit(values);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
    >
      <div className="space-y-6">
        {/* Title */}
        <div>
          <label
            htmlFor="note-title"
            className="block text-sm font-medium text-slate-800"
          >
            Title
          </label>
          <input
            id="note-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            placeholder="e.g. Quarterly Engineering Roadmap"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'note-title-error' : undefined}
            className={`mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.title
                ? 'border-red-500 focus:border-red-600 focus:ring-red-600/20'
                : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/20'
            }`}
          />
          {errors.title && (
            <p id="note-title-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
              {errors.title}
            </p>
          )}
        </div>

        {/* Category & Tags row */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="note-category"
              className="block text-sm font-medium text-slate-800"
            >
              Category
            </label>
            <select
              id="note-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as NoteCategory)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="note-tags"
              className="block text-sm font-medium text-slate-800"
            >
              Tags <span className="font-normal text-slate-500">(comma separated)</span>
            </label>
            <input
              id="note-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. react, architecture, q1"
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>
        </div>

        {/* Content */}
        <div>
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="note-content"
              className="block text-sm font-medium text-slate-800"
            >
              Content
            </label>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
              {readMinutes > 0 ? ` · ${readMinutes} min read` : ''}
            </span>
          </div>
          <textarea
            id="note-content"
            rows={11}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (errors.content) {
                setErrors((prev) => ({ ...prev, content: undefined }));
              }
            }}
            placeholder="Write your note here..."
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? 'note-content-error' : undefined}
            className={`mt-1.5 w-full rounded-lg border bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 ${
              errors.content
                ? 'border-red-500 focus:border-red-600 focus:ring-red-600/20'
                : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/20'
            }`}
          />
          {errors.content && (
            <p id="note-content-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
              {errors.content}
            </p>
          )}
        </div>

        {/* Pin toggle */}
        <div className="flex items-center gap-2.5">
          <input
            id="note-pinned"
            type="checkbox"
            checked={pinned}
            onChange={(e) => setPinned(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <label htmlFor="note-pinned" className="text-sm font-medium text-slate-700">
            Pin this note to the top
          </label>
        </div>

        {/* Form actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[44px] whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
