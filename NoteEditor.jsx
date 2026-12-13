import { useCallback, useEffect, useState } from 'react';
import { X, Eye, PenLine } from 'lucide-react';
import ColourPicker from './ColourPicker.jsx';
import TagInput, { addTag } from './TagInput.jsx';
import MarkdownPreview from './MarkdownPreview.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';

const EMPTY = { title: '', content: '', tags: [], colour: 'yellow', pinned: false };
const fields = Object.keys(EMPTY);
const pick = (note) => Object.fromEntries(fields.map((f) => [f, note[f]]));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const changed = (a, b) => Object.fromEntries(fields.filter((f) => !same(a[f], b[f])).map((f) => [f, a[f]]));

/**
 * note:   the note as it was when the editor opened (null for a new note)
 * latest: the same note as it is now (null if it was deleted in another tab)
 */
export default function NoteEditor({ note, latest, onCreate, onUpdate, onClose, notify }) {
  const [base, setBase] = useState(note);
  const [form, setForm] = useState(() => (note ? pick(note) : EMPTY));
  const [tagText, setTagText] = useState('');
  const [mode, setMode] = useState('edit');
  const [titleError, setTitleError] = useState('');
  const [saving, setSaving] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const dirty = !same(form, base ? pick(base) : EMPTY) || tagText.trim() !== '';
  const gone = !saving && base && !latest;
  const stale = !saving && base && latest && latest.version > base.version && !same(pick(latest), pick(base));

  const requestClose = useCallback(() => (dirty ? setDiscarding(true) : onClose()), [dirty, onClose]);
  const keepEditing = useCallback(() => setDiscarding(false), []);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !discarding && requestClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose, discarding]);

  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setTitleError('Please give your note a title.');
      setMode('edit');
      return;
    }
    const data = { ...form, title: form.title.trim(), tags: addTag(form.tags, tagText) };
    setSaving(true);
    try {
      if (!base || gone) {
        await onCreate(data);
        notify('Note created');
      } else {
        // Send only what you changed, so changes from other tabs are kept.
        const changes = changed(data, pick(base));
        if (Object.keys(changes).length) {
          await onUpdate(base.id, changes);
          notify('Note saved');
        }
      }
      onClose();
    } catch (err) {
      notify(err.message, 'error');
      setSaving(false);
    }
  }

  return (
    <>
      <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && requestClose()}>
        <form className={`dialog editor c-${form.colour}`} onSubmit={submit} role="dialog" aria-modal="true" aria-label={note ? 'Edit note' : 'New note'}>
          <div className="editor-head">
            <h2>{note ? 'Edit note' : 'New note'}</h2>
            <button type="button" className="icon-btn" aria-label="Close" onClick={requestClose}><X size={20} /></button>
          </div>

          {gone && <p className="banner">This note was deleted in another tab. You can save your text as a new note.</p>}
          {stale && (
            <p className="banner">
              This note was changed in another tab.{' '}
              <button type="button" className="link" onClick={() => { setBase(latest); setForm(pick(latest)); setTagText(''); }}>
                Load the latest version
              </button>
            </p>
          )}

          <label htmlFor="note-title">Title</label>
          <input
            id="note-title"
            autoFocus
            maxLength={120}
            value={form.title}
            aria-invalid={Boolean(titleError)}
            placeholder="e.g. Daily Routine"
            onChange={(e) => { set('title')(e.target.value); setTitleError(''); }}
          />
          {titleError && <p className="field-error" role="alert">{titleError}</p>}

          <div className="content-head">
            <label htmlFor="note-content">Content (Markdown)</label>
            <div className="toggle">
              <button type="button" aria-pressed={mode === 'edit'} onClick={() => setMode('edit')}><PenLine size={14} /> Edit</button>
              <button type="button" aria-pressed={mode === 'preview'} onClick={() => setMode('preview')}><Eye size={14} /> Preview</button>
            </div>
          </div>
          {mode === 'edit' ? (
            <textarea
              id="note-content"
              rows={10}
              maxLength={50000}
              value={form.content}
              placeholder={'# Heading\n**bold**, *italic*\n- bullet list\n1. numbered list\n> quote\n[link](https://example.com)'}
              onChange={(e) => set('content')(e.target.value)}
            />
          ) : (
            <div className="preview"><MarkdownPreview content={form.content} /></div>
          )}

          <label htmlFor="note-tags">Tags</label>
          <TagInput tags={form.tags} text={tagText} onTags={set('tags')} onText={setTagText} />

          <div className="options">
            <ColourPicker value={form.colour} onChange={set('colour')} />
            <label className="check">
              <input type="checkbox" checked={form.pinned} onChange={(e) => set('pinned')(e.target.checked)} />
              Pin to top
            </label>
          </div>

          <div className="actions">
            <button type="button" className="btn" onClick={requestClose}>Cancel</button>
            <button type="submit" className="btn primary" disabled={saving}>
              {saving ? 'Saving…' : gone ? 'Save as new note' : 'Save note'}
            </button>
          </div>
        </form>
      </div>
      {discarding && (
        <ConfirmDialog title="Discard changes?" message="Your unsaved changes will be lost." confirmLabel="Discard" onConfirm={onClose} onCancel={keepEditing} />
      )}
    </>
  );
}
