import { useState } from 'react';
import { Pin, PinOff, Pencil, Trash2, Palette, FileDown, FileText } from 'lucide-react';
import ColourPicker from './ColourPicker.jsx';
import { formatDate, plainText } from '../services/noteUtils.js';

function IconButton({ label, onClick, children, ...rest }) {
  return (
    <button type="button" className="icon-btn" title={label} aria-label={label} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}

export default function NoteCard({ note, onEdit, onDelete, onPin, onColour, onPdf, onMarkdown, onTag }) {
  const [picking, setPicking] = useState(false);
  const edited = note.updatedAt !== note.createdAt;

  return (
    <article className={`card c-${note.colour}`}>
      <header>
        <h3>
          <button type="button" className="title-btn" onClick={() => onEdit(note)}>{note.title}</button>
        </h3>
        <IconButton label={note.pinned ? 'Unpin note' : 'Pin note'} aria-pressed={note.pinned} onClick={() => onPin(note)}>
          {note.pinned ? <PinOff size={17} /> : <Pin size={17} />}
        </IconButton>
      </header>

      {note.content && <p className="excerpt">{plainText(note.content.slice(0, 600))}</p>}

      {note.tags.length > 0 && (
        <div className="tags">
          {note.tags.map((t) => (
            <button type="button" key={t} className="tag" onClick={() => onTag(t)}>#{t}</button>
          ))}
        </div>
      )}

      <p className="date">{edited ? 'Updated' : 'Created'} {formatDate(edited ? note.updatedAt : note.createdAt)}</p>

      <footer>
        <IconButton label="Edit note" onClick={() => onEdit(note)}><Pencil size={16} /></IconButton>
        <IconButton label="Change colour" aria-expanded={picking} onClick={() => setPicking((p) => !p)}>
          <Palette size={16} />
        </IconButton>
        <IconButton label="Download as PDF" onClick={() => onPdf(note)}><FileDown size={16} /></IconButton>
        <IconButton label="Download as Markdown" onClick={() => onMarkdown(note)}><FileText size={16} /></IconButton>
        <span className="spacer" />
        <IconButton label="Delete note" onClick={() => onDelete(note)}><Trash2 size={16} /></IconButton>
      </footer>

      {picking && (
        <ColourPicker
          value={note.colour}
          onChange={(colour) => {
            setPicking(false);
            if (colour !== note.colour) onColour(note, colour);
          }}
        />
      )}
    </article>
  );
}
