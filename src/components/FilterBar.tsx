import { Search, X } from 'lucide-react';
import { NoteCategory, NoteSortBy } from '../types/note';
import { ALL_CATEGORIES } from '../utils/notesLogic';

interface FilterBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  activeCategory: NoteCategory | 'All';
  onCategoryChange: (category: NoteCategory | 'All') => void;
  sortBy: NoteSortBy;
  onSortChange: (sortBy: NoteSortBy) => void;
  resultCount: number;
  onClearAll: () => void;
}

export function FilterBar({
  query,
  onQueryChange,
  activeCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  resultCount,
  onClearAll,
}: FilterBarProps) {
  const hasFilters = query.trim().length > 0 || activeCategory !== 'All';

  return (
    <section aria-label="Search and filter notes" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search input */}
        <div className="relative flex-1 sm:max-w-md">
          <label htmlFor="notes-search" className="sr-only">
            Search notes
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="notes-search"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search titles, content, or tags..."
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Sort control */}
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="font-mono text-xs tabular-nums text-slate-500">
            {resultCount} {resultCount === 1 ? 'note' : 'notes'}
          </span>

          <div className="flex items-center gap-2">
            <label htmlFor="notes-sort" className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Sort by
            </label>
            <select
              id="notes-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as NoteSortBy)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value={NoteSortBy.Updated}>Last Updated</option>
              <option value={NoteSortBy.Created}>Newest Created</option>
              <option value={NoteSortBy.Title}>Title A–Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Interactive category filter segmented bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
        >
          <button
            type="button"
            onClick={() => onCategoryChange('All')}
            aria-pressed={activeCategory === 'All'}
            className={`min-h-[40px] sm:min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
              activeCategory === 'All'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All
          </button>
          {ALL_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                aria-pressed={active}
                className={`min-h-[40px] sm:min-h-[36px] whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[36px] whitespace-nowrap text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded px-1"
          >
            Clear filters
          </button>
        )}
      </div>
    </section>
  );
}
