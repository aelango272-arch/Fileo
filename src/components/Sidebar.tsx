import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Archive, BookOpen, Briefcase, Folder, Lightbulb, NotebookPen, Pin, User, X } from 'lucide-react';
import { NoteCategory, NoteStats } from '../types/note';
import { ALL_CATEGORIES } from '../utils/notesLogic';

interface SidebarProps {
  stats: NoteStats;
  activeCategory: NoteCategory | 'All';
  onSelectCategory: (category: NoteCategory | 'All') => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const CATEGORY_ICONS: Record<NoteCategory, typeof Briefcase> = {
  [NoteCategory.Work]: Briefcase,
  [NoteCategory.Personal]: User,
  [NoteCategory.Ideas]: Lightbulb,
  [NoteCategory.Study]: BookOpen,
};

export function Sidebar({
  stats,
  activeCategory,
  onSelectCategory,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleCategoryClick = (category: NoteCategory | 'All') => {
    onSelectCategory(category);
    if (location.pathname !== '/') {
      navigate('/');
    }
    onCloseMobile();
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[42px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/80'
        : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900'
    }`;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-100 px-4 py-5 border-r border-slate-200">
      <div>
        <div className="flex items-center justify-between px-2 pb-6">
          <NavLink
            to="/"
            onClick={() => {
              onSelectCategory('All');
              onCloseMobile();
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          >
            Folio
          </NavLink>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Note views" className="space-y-1">
          <NavLink
            to="/"
            end
            onClick={() => onCloseMobile()}
            className={navLinkClass}
          >
            <span className="flex items-center gap-2.5">
              <NotebookPen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>All Notes</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {stats.totalActive}
            </span>
          </NavLink>

          <NavLink
            to="/pinned"
            onClick={() => onCloseMobile()}
            className={navLinkClass}
          >
            <span className="flex items-center gap-2.5">
              <Pin className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Pinned</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {stats.totalPinned}
            </span>
          </NavLink>

          <NavLink
            to="/archive"
            onClick={() => onCloseMobile()}
            className={navLinkClass}
          >
            <span className="flex items-center gap-2.5">
              <Archive className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Archive</span>
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {stats.totalArchived}
            </span>
          </NavLink>
        </nav>

        <div className="mt-8">
          <div className="px-3 pb-2 text-xs font-semibold text-slate-500">
            Categories
          </div>
          <nav aria-label="Categories" className="space-y-1">
            <button
              type="button"
              onClick={() => handleCategoryClick('All')}
              className={`flex w-full min-h-[40px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                activeCategory === 'All'
                  ? 'bg-slate-200/80 text-slate-900'
                  : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Folder className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>All Categories</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {stats.totalActive}
              </span>
            </button>

            {ALL_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category];
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  className={`flex w-full min-h-[40px] items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isSelected
                      ? 'bg-slate-200/80 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{category}</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {stats.categoryCounts[category]}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="border-t border-slate-200 px-3 pt-4">
        <p className="text-xs text-slate-500">
          Saved locally in your browser
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden w-[260px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="presentation">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[280px] max-w-[85vw] bg-slate-100 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
