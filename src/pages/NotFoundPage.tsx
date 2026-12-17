import { EmptyState } from '../components/EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('Page Not Found — Folio Notes');

  return (
    <div className="mx-auto max-w-3xl">
      <EmptyState
        title="Page not found"
        description="The page you requested does not exist in this workspace."
        actionLabel="Return to All Notes"
        actionTo="/"
      />
    </div>
  );
}
