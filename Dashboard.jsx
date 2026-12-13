import { useCallback, useState } from 'react';
import { Menu, Plus, Search, Wifi, WifiOff, X } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import NoteCard from '../components/NoteCard.jsx';
import NoteEditor from '../components/NoteEditor.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useNotes } from '../hooks/useNotes.js';
import { useTheme } from '../hooks/useTheme.js';
import { isRecent, tagCounts, visibleNotes } from '../services/noteUtils.js';
import { exportAllMarkdown, exportNoteMarkdown } from '../services/exportMarkdown.js';
import { exportAllPdf, exportNotePdf } from '../services/exportPdf.js';

const HEADINGS = { all: 'All notes', pinned: 'Pinned notes', recent: 'Updated in the last 7 days' };

export default function Dashboard({ notify }) {
  const { notes, loading, error, live, reload, createNote, updateNote, deleteNote } = useNotes();
  const [theme, toggleTheme] = useTheme();
  const [view, setView] = useState('all');
  const [tag, setTag] = useState('');
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState(false);
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = new note
  const [deleting, setDeleting] = useState(null);

  const tags = tagCounts(notes);
  // If the last note with the chosen tag disappears, stop filtering by it.
  const activeTag = tags.some(([name]) => name === tag) ? tag : '';
  const shown = visibleNotes(notes, { view, tag: activeTag, query });
  const counts = {
    all: notes.length,
    pinned: notes.filter((n) => n.pinned).length,
    recent: notes.filter(isRecent).length,
  };

  const chooseView = (id) => { setView(id); setTag(''); setMenu(false); };
  const chooseTag = (name) => { setTag(name === activeTag ? '' : name); setView('all'); setMenu(false); };
  const closeEditor = useCallback(() => setEditing(undefined), []);
  const cancelDelete = useCallback(() => setDeleting(null), []);

  const quickUpdate = async (note, changes, message) => {
    try {
      await updateNote(note.id, changes);
      notify(message);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    const { id } = deleting;
    setDeleting(null);
    try {
      await deleteNote(id);
      notify('Note deleted');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const runExport = async (task) => {
    try {
      const result = await task();
      if (result?.replaced) {
        notify('PDF saved. Emoji and non-Latin letters show as "?". Markdown export keeps them.', 'error');
      } else {
        notify('Download started');
      }
    } catch (err) {
      console.error(err);
      notify('Export failed.', 'error');
    }
  };

  const sorted = () => visibleNotes(notes, { view: 'all', tag: '', query: '' });
  const section = (title, list) => (
    <section>
      {title && <h2 className="section-title">{title}</h2>}
      <div className="grid">
        {list.map((note) => (
          <NoteCard
            key={note.id}
            note={note}
            onEdit={setEditing}
            onDelete={setDeleting}
            onPin={(n) => quickUpdate(n, { pinned: !n.pinned }, n.pinned ? 'Note unpinned' : 'Note pinned')}
            onColour={(n, colour) => quickUpdate(n, { colour }, 'Colour changed')}
            onPdf={(n) => runExport(() => exportNotePdf(n))}
            onMarkdown={(n) => runExport(() => exportNoteMarkdown(n))}
            onTag={chooseTag}
          />
        ))}
      </div>
    </section>
  );

  const pinned = shown.filter((n) => n.pinned);
  const others = shown.filter((n) => !n.pinned);

  let body;
  if (loading) {
    body = <div className="grid" aria-label="Loading notes">{[1, 2, 3].map((i) => <div key={i} className="card skeleton" />)}</div>;
  } else if (error && notes.length === 0) {
    body = (
      <EmptyState title="Could not load notes" message={error}>
        <button type="button" className="btn primary" onClick={reload}>Try again</button>
      </EmptyState>
    );
  } else if (notes.length === 0) {
    body = (
      <EmptyState title="Your nest is empty" message="Create your first note to get started.">
        <button type="button" className="btn primary" onClick={() => setEditing(null)}><Plus size={18} /> Add New Note</button>
      </EmptyState>
    );
  } else if (shown.length === 0) {
    body = <EmptyState title="No matching notes" message="Try another search, tag or section." />;
  } else {
    body = (
      <>
        {pinned.length > 0 && section('Pinned', pinned)}
        {others.length > 0 && section(pinned.length ? 'Others' : '', others)}
      </>
    );
  }

  return (
    <div className="layout">
      <Sidebar
        open={menu}
        onClose={() => setMenu(false)}
        view={view}
        tag={activeTag}
        counts={counts}
        tags={tags}
        onView={chooseView}
        onTag={chooseTag}
        theme={theme}
        onTheme={toggleTheme}
        hasNotes={notes.length > 0}
        onExportPdf={() => runExport(() => exportAllPdf(sorted()))}
        onExportMarkdown={() => runExport(() => exportAllMarkdown(sorted()))}
      />

      <main>
        <div className="topbar">
          <button type="button" className="icon-btn menu-btn" aria-label="Open menu" onClick={() => setMenu(true)}><Menu size={22} /></button>
          <label className="search">
            <Search size={18} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes…" aria-label="Search notes" />
            {query && <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => setQuery('')}><X size={16} /></button>}
          </label>
          <span className={`status ${live ? 'on' : ''}`} title={live ? 'Live sync is on' : 'Live sync is off, trying to reconnect'}>
            {live ? <Wifi size={15} /> : <WifiOff size={15} />} <span>{live ? 'Live' : 'Offline'}</span>
          </span>
        </div>

        <div className="hero">
          <div>
            <h1>Welcome to your nest</h1>
            <p className="muted">
              <strong>{counts.all}</strong> {counts.all === 1 ? 'note' : 'notes'} · <strong>{counts.pinned}</strong> pinned ·{' '}
              <strong>{tags.length}</strong> {tags.length === 1 ? 'tag' : 'tags'}
            </p>
          </div>
          <button type="button" className="btn primary" onClick={() => setEditing(null)}><Plus size={18} /> Add New Note</button>
        </div>

        {tags.length > 0 && (
          <div className="chips" aria-label="Filter by tag">
            <button type="button" className="chip" aria-pressed={!activeTag} onClick={() => setTag('')}>All tags</button>
            {tags.map(([name]) => (
              <button type="button" key={name} className="chip" aria-pressed={activeTag === name} onClick={() => chooseTag(name)}>#{name}</button>
            ))}
          </div>
        )}

        {error && notes.length > 0 && <p className="banner">{error} <button type="button" className="link" onClick={reload}>Retry</button></p>}
        <p className="view-title">{activeTag ? `Tagged #${activeTag}` : HEADINGS[view]}</p>
        {body}
      </main>

      {editing !== undefined && (
        <NoteEditor
          key={editing?.id ?? 'new'}
          note={editing}
          latest={editing ? notes.find((n) => n.id === editing.id) ?? null : null}
          onCreate={createNote}
          onUpdate={updateNote}
          onClose={closeEditor}
          notify={notify}
        />
      )}
      {deleting && (
        <ConfirmDialog title="Delete note?" message={`"${deleting.title}" will be permanently deleted.`} confirmLabel="Delete" onConfirm={confirmDelete} onCancel={cancelDelete} />
      )}
    </div>
  );
}
