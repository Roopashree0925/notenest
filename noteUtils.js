export const COLOURS = ['yellow', 'peach', 'pink', 'lavender', 'blue', 'mint', 'white'];

const WEEK = 7 * 24 * 60 * 60 * 1000;

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const isRecent = (note) => Date.now() - new Date(note.updatedAt).getTime() < WEEK;

export function visibleNotes(notes, { view, tag, query }) {
  const q = query.trim().toLowerCase();
  const dateKey = view === 'recent' ? 'updatedAt' : 'createdAt';
  return notes
    .filter((n) => view !== 'pinned' || n.pinned)
    .filter((n) => view !== 'recent' || isRecent(n))
    .filter((n) => !tag || n.tags.includes(tag))
    .filter((n) => !q || [n.title, n.content, ...n.tags].join('\n').toLowerCase().includes(q))
    // Pinned notes always come first, then newest first.
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b[dateKey].localeCompare(a[dateKey]));
}

export function tagCounts(notes) {
  const counts = new Map();
  notes.forEach((n) => n.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
  return [...counts].sort(([a], [b]) => a.localeCompare(b));
}

// Plain-text version of Markdown, for the card preview.
export const plainText = (markdown) =>
  markdown
    .replace(/^\s*```.*$/gm, '')
    .replace(/^\s{0,3}(#{1,6}|>)\s?/gm, '')
    .replace(/^(\s*)[-*+]\s+/gm, '$1• ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|`/g, '')
    .trim();
