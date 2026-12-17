import { Link } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';

interface TopBarProps {
  title: string;
  onOpenMobileMenu: () => void;
  showNewNoteButton?: boolean;
}

export function TopBar({
  title,
  onOpenMobileMenu,
  showNewNoteButton = true,
}: TopBarProps) {
  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <h1 className="truncate font-display text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>

      {showNewNoteButton && (
        <div className="shrink-0">
          <Link
            to="/notes/new"
            className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>New Note</span>
          </Link>
        </div>
      )}
    </header>
  );
}
