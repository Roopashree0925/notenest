import { formatDate } from './noteUtils.js';
import { downloadFile, safeName } from './download.js';

// Close a code block the writer forgot to close, so it cannot swallow later notes.
function closeFences(text) {
  const fences = text.match(/^\s*```/gm)?.length ?? 0;
  return fences % 2 ? `${text}\n\`\`\`` : text;
}

export function noteToMarkdown(note, level = 1) {
  const tags = note.tags.length ? note.tags.join(', ') : 'none';
  return [
    `${'#'.repeat(level)} ${note.title}`,
    '',
    `**Tags:** ${tags}  `,
    `**Created:** ${formatDate(note.createdAt)}  `,
    `**Updated:** ${formatDate(note.updatedAt)}`,
    '',
    closeFences(note.content),
    '',
  ].join('\n');
}

export const allToMarkdown = (notes) =>
  `# NoteNest notes\n\n${notes.map((n) => noteToMarkdown(n, 2)).join('\n---\n\n')}`;

const save = (text, name) =>
  downloadFile(new Blob([text], { type: 'text/markdown;charset=utf-8' }), name);

export const exportNoteMarkdown = (note) => save(noteToMarkdown(note), `${safeName(note.title)}.md`);
export const exportAllMarkdown = (notes) => save(allToMarkdown(notes), 'notenest-notes.md');
