import type { BookPage } from './types';

// Batas kapasitas 1 halaman fisik buku (sesuai referensi ~22 baris / ~1450 karakter)
export const MAX_LINES_PER_PAGE = 22;
export const MAX_CHARS_PER_PAGE = 1450;

export function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function estimateVisualLines(html: string): number {
  if (!html) return 0;
  // Hitung paragraf/baris + perkiraan wrapping (~68 karakter per baris)
  const blocks = html
    .replace(/<\/p>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .split('\n');

  let totalLines = 0;
  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) {
      totalLines += 1;
    } else {
      totalLines += Math.max(1, Math.ceil(trimmed.length / 68));
    }
  }
  return totalLines;
}

export function isPageOverflowing(html: string): boolean {
  const plain = stripHtml(html);
  if (plain.length > MAX_CHARS_PER_PAGE) return true;
  return estimateVisualLines(html) > MAX_LINES_PER_PAGE;
}

export function splitOverflowContent(html: string): {
  currentHtml: string;
  overflowChunks: string[];
} {
  // Pecah berdasarkan paragraf atau kalimat agar tidak memotong kata di tengah
  const rawParagraphs = html
    .replace(/<\/p>/gi, '</p>\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .split('\n')
    .map((s) => s.replace(/<\/?p[^>]*>/gi, '').trim())
    .filter(Boolean);

  if (rawParagraphs.length === 0) {
    return { currentHtml: html, overflowChunks: [] };
  }

  // Jika hanya 1 paragraf sangat panjang (hasil copy-paste), pecah per kalimat/kata
  const units: string[] = [];
  for (const p of rawParagraphs) {
    if (p.length <= MAX_CHARS_PER_PAGE) {
      units.push(p);
    } else {
      const words = p.split(/\s+/);
      let buf = '';
      for (const w of words) {
        if ((buf + ' ' + w).trim().length > 650) {
          units.push(buf.trim());
          buf = w;
        } else {
          buf = (buf + ' ' + w).trim();
        }
      }
      if (buf) units.push(buf);
    }
  }

  const pages: string[][] = [[]];
  let currentLines = 0;
  let currentChars = 0;

  for (const unit of units) {
    const unitLines = Math.max(1, Math.ceil(unit.length / 68)) + 1;
    const pageIdx = pages.length - 1;

    if (
      pages[pageIdx].length > 0 &&
      (currentLines + unitLines > MAX_LINES_PER_PAGE ||
        currentChars + unit.length > MAX_CHARS_PER_PAGE)
    ) {
      pages.push([unit]);
      currentLines = unitLines;
      currentChars = unit.length;
    } else {
      pages[pageIdx].push(unit);
      currentLines += unitLines;
      currentChars += unit.length;
    }
  }

  const toHtml = (arr: string[]) => arr.map((u) => `<p>${u}</p>`).join('');
  return {
    currentHtml: toHtml(pages[0] || []),
    overflowChunks: pages.slice(1).map(toHtml),
  };
}

// Hitung jumlah halaman "tampil" (setelah pemecahan otomatis) persis seperti di Reader.
// Dipakai agar jumlah halaman di kartu buku SAMA dengan yang tampil di Reader.
export function countDisplayPages(pages: BookPage[] | undefined): number {
  let count = 0;
  for (const p of pages || []) {
    const content = p.content || '';
    if (p.type === 'chapter' && !content.includes('<img') && isPageOverflowing(content)) {
      const { overflowChunks } = splitOverflowContent(content);
      count += 1 + overflowChunks.length;
    } else {
      count += 1;
    }
  }
  return count;
}

