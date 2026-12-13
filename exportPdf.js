import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { formatDate } from './noteUtils.js';
import { downloadFile, safeName } from './download.js';

const WIDTH = 595; // A4 in points
const HEIGHT = 842;
const MARGIN = 56;
const INK = rgb(0.12, 0.11, 0.18);
const GREY = rgb(0.42, 0.4, 0.5);

// Removes Markdown symbols inside a line of normal text.
const inline = (text) =>
  text
    .split('`')
    .map((part, i) =>
      i % 2
        ? part // inline code stays exactly as typed
        : part
            .replace(/\[([^\]]+)\]\(([^)]*)\)/g, '$1 ($2)')
            .replace(/\*\*(.+?)\*\*/g, '$1')
            .replace(/\*(?!\s)([^*]+?)\*/g, '$1')
    )
    .join('');

export async function buildPdf(notes) {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdf.embedFont(StandardFonts.Courier);
  const supported = new Set(regular.getCharacterSet());
  let replaced = false;
  let page = pdf.addPage([WIDTH, HEIGHT]);
  let y = HEIGHT - MARGIN;

  // The built-in PDF fonts only cover Latin characters. Others become "?".
  const clean = (text) =>
    Array.from(text.replace(/\t/g, '    ').replace(/[\r️‍]/g, ''), (ch) => {
      if (supported.has(ch.codePointAt(0))) return ch;
      replaced = true;
      return '?';
    }).join('');

  const newPage = () => {
    page = pdf.addPage([WIDTH, HEIGHT]);
    y = HEIGHT - MARGIN;
  };

  // Splits one line of text so that each piece fits the page width.
  function wrap(text, font, size, width) {
    const lines = [];
    let line = '';
    for (const token of text.split(/(\s+)/)) {
      if (font.widthOfTextAtSize(line + token, size) <= width) {
        line += token;
        continue;
      }
      if (line.trim()) lines.push(line.trimEnd());
      line = '';
      for (const ch of token.trim()) {
        // very long words (such as web links) are cut
        if (font.widthOfTextAtSize(line + ch, size) > width) {
          lines.push(line);
          line = '';
        }
        line += ch;
      }
    }
    lines.push(line);
    return lines;
  }

  function write(text, { font = regular, size = 11, indent = 0, colour = INK, after = 0 } = {}) {
    const leading = size * 1.45;
    for (const line of wrap(clean(text), font, size, WIDTH - MARGIN * 2 - indent)) {
      if (y - leading < MARGIN) newPage();
      y -= leading;
      page.drawText(line, { x: MARGIN + indent, y, size, font, color: colour });
    }
    y -= after;
  }

  notes.forEach((note, i) => {
    if (i > 0) {
      y -= 14;
      if (y < MARGIN + 110) newPage();
      else {
        page.drawLine({ start: { x: MARGIN, y }, end: { x: WIDTH - MARGIN, y }, thickness: 0.7, color: GREY });
        y -= 10;
      }
    }
    write(note.title, { font: bold, size: 18, after: 4 });
    write(`Tags: ${note.tags.join(', ') || 'none'}`, { size: 9, colour: GREY });
    write(`Created: ${formatDate(note.createdAt)}   Updated: ${formatDate(note.updatedAt)}`, {
      size: 9,
      colour: GREY,
      after: 10,
    });

    let code = false;
    for (const raw of note.content.split('\n')) {
      let match;
      if (/^\s*```/.test(raw)) code = !code;
      else if (code) write(raw, { font: mono, size: 10, indent: 14 });
      else if (!raw.trim()) y -= 8;
      else if ((match = raw.match(/^(#{1,6})\s+(.*)/))) {
        write(inline(match[2]), { font: bold, size: Math.max(16 - match[1].length, 11), after: 3 });
      } else if ((match = raw.match(/^(\s*)[-*+]\s+(.*)/))) {
        write(`•  ${inline(match[2])}`, { indent: 10 + match[1].length * 5 });
      } else if ((match = raw.match(/^>\s?(.*)/))) {
        write(inline(match[1]), { indent: 18, colour: GREY });
      } else write(inline(raw));
    }
  });

  pdf.getPages().forEach((p, i, all) =>
    p.drawText(`NoteNest  |  Page ${i + 1} of ${all.length}`, {
      x: MARGIN,
      y: 28,
      size: 8,
      font: regular,
      color: GREY,
    })
  );

  return { bytes: await pdf.save(), replaced };
}

async function save(notes, filename) {
  const { bytes, replaced } = await buildPdf(notes);
  downloadFile(new Blob([bytes], { type: 'application/pdf' }), filename);
  return { replaced };
}

export const exportNotePdf = (note) => save([note], `${safeName(note.title)}.pdf`);
export const exportAllPdf = (notes) => save(notes, 'notenest-notes.pdf');
