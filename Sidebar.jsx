import { Notebook, Pin, Clock, Hash, Moon, Sun, FileDown, FileText, Feather, X } from 'lucide-react';

export default function Sidebar({ open, onClose, view, tag, counts, tags, onView, onTag, theme, onTheme, onExportPdf, onExportMarkdown, hasNotes }) {
  const views = [
    ['all', 'All Notes', Notebook, counts.all],
    ['pinned', 'Pinned Notes', Pin, counts.pinned],
    ['recent', 'Recently Updated', Clock, counts.recent],
  ];

  return (
    <>
      {open && <div className="scrim" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="logo">
          <span><Feather size={20} /></span>
          NoteNest
          <button type="button" className="icon-btn close-menu" aria-label="Close menu" onClick={onClose}><X size={20} /></button>
        </div>

        <nav>
          {views.map(([id, label, Icon, count]) => (
            <button type="button" key={id} className="nav-item" aria-current={view === id && !tag ? 'page' : undefined} onClick={() => onView(id)}>
              <Icon size={18} /> {label} <em>{count}</em>
            </button>
          ))}
        </nav>

        <h4>Tags</h4>
        <nav className="tag-list">
          {tags.length === 0 && <p className="muted">Tags you add appear here.</p>}
          {tags.map(([name, count]) => (
            <button type="button" key={name} className="nav-item" aria-current={tag === name ? 'page' : undefined} onClick={() => onTag(name)}>
              <Hash size={16} /> <span>{name}</span> <em>{count}</em>
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <button type="button" className="nav-item" disabled={!hasNotes} onClick={onExportPdf}><FileDown size={18} /> Export all as PDF</button>
          <button type="button" className="nav-item" disabled={!hasNotes} onClick={onExportMarkdown}><FileText size={18} /> Export all as Markdown</button>
          <button type="button" className="nav-item" onClick={onTheme}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />} {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>
      </aside>
    </>
  );
}
