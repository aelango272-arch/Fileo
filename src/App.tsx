import { useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { useNotes } from './hooks/useNotes';
import { CreateNotePage } from './pages/CreateNotePage';
import { EditNotePage } from './pages/EditNotePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { NoteDetailPage } from './pages/NoteDetailPage';
import { NotesListPage } from './pages/NotesListPage';
import { NoteCategory, NoteSortBy } from './types/note';

function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'All Notes';
  if (pathname === '/pinned') return 'Pinned Notes';
  if (pathname === '/archive') return 'Archive';
  if (pathname === '/notes/new') return 'New Note';
  if (pathname.endsWith('/edit')) return 'Edit Note';
  if (pathname.startsWith('/notes/')) return 'Note Details';
  return 'Folio Notes';
}

export default function App() {
  const {
    notes,
    stats,
    getNoteById,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
    toggleArchive,
    restoreSampleNotes,
  } = useNotes();

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<NoteCategory | 'All'>('All');
  const [sortBy, setSortBy] = useState<NoteSortBy>(NoteSortBy.Updated);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);
  const isEditorRoute =
    location.pathname === '/notes/new' || location.pathname.endsWith('/edit');

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        stats={stats}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          title={pageTitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          showNewNoteButton={!isEditorRoute}
        />

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">
            <Routes>
              <Route
                path="/"
                element={
                  <NotesListPage
                    view="active"
                    notes={notes}
                    query={query}
                    onQueryChange={setQuery}
                    activeCategory={activeCategory}
                    onCategoryChange={setActiveCategory}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    onTogglePin={togglePin}
                    onToggleArchive={toggleArchive}
                    onDeleteNote={deleteNote}
                    onRestoreSamples={restoreSampleNotes}
                  />
                }
              />
              <Route
                path="/pinned"
                element={
                  <NotesListPage
                    view="pinned"
                    notes={notes}
                    query={query}
                    onQueryChange={setQuery}
                    activeCategory={activeCategory}
                    onCategoryChange={setActiveCategory}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    onTogglePin={togglePin}
                    onToggleArchive={toggleArchive}
                    onDeleteNote={deleteNote}
                    onRestoreSamples={restoreSampleNotes}
                  />
                }
              />
              <Route
                path="/archive"
                element={
                  <NotesListPage
                    view="archive"
                    notes={notes}
                    query={query}
                    onQueryChange={setQuery}
                    activeCategory={activeCategory}
                    onCategoryChange={setActiveCategory}
                    sortBy={sortBy}
                    onSortChange={setSortBy}
                    onTogglePin={togglePin}
                    onToggleArchive={toggleArchive}
                    onDeleteNote={deleteNote}
                    onRestoreSamples={restoreSampleNotes}
                  />
                }
              />
              <Route
                path="/notes/new"
                element={<CreateNotePage onCreateNote={createNote} />}
              />
              <Route
                path="/notes/:id"
                element={
                  <NoteDetailPage
                    getNoteById={getNoteById}
                    onTogglePin={togglePin}
                    onToggleArchive={toggleArchive}
                    onDeleteNote={deleteNote}
                  />
                }
              />
              <Route
                path="/notes/:id/edit"
                element={
                  <EditNotePage
                    getNoteById={getNoteById}
                    onUpdateNote={updateNote}
                  />
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}
