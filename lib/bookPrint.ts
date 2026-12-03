import { sanitizeHtml } from './store';
import type { Book } from './types';

function escapeHtmlText(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printBookAsRealBook(book: Book): boolean {
  if (typeof window === 'undefined') return false;
  const win = window.open('', '_blank', 'width=900,height=1000');
  if (!win) return false;

  const publisher = book.publisher?.trim() || 'Penerbit KertasLoka';
  const printYear = book.printYear?.trim() || String(new Date().getFullYear());
  const isbn = book.isbn?.trim() || 'Dalam Proses Pengajuan ISBN';
  const edition = book.edition?.trim() || 'Cetakan Pertama';

  const pages = book.pages || [];
  const frontPages = pages.filter((p) => p.type === 'front');
  const chapterPages = pages.filter((p) => p.type === 'chapter');
  const backPages = pages.filter((p) => p.type === 'back');

  const tocHtml = chapterPages
    .map(
      (p, idx) =>
        `<div class="toc-row"><span>${escapeHtmlText(p.title)}</span><span>${idx + 1}</span></div>`
    )
    .join('');

  const renderPageBlocks = (list: typeof pages, showRunningTitle = true) =>
    list
      .map(
        (p) => `
      <section class="book-page">
        ${
          showRunningTitle
            ? `<div class="running-head"><span>${escapeHtmlText(book.title)}</span><span>${escapeHtmlText(p.title)}</span></div>`
            : ''
        }
        <h2 class="chapter-title">${escapeHtmlText(p.title)}</h2>
        <div class="chapter-body">${sanitizeHtml(p.content)}</div>
        <div class="page-num">— ${escapeHtmlText(p.label)} —</div>
      </section>`
      )
      .join('');

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Cetak Buku — ${escapeHtmlText(book.title)}</title>
  <style>
    @page {
      size: A5 portrait;
      margin: 18mm 16mm 20mm 16mm;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      color: #1c1917;
      background: #ffffff;
      line-height: 1.75;
      font-size: 11pt;
    }
    .book-page {
      page-break-after: always;
      min-height: 170mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 4mm 0;
    }
    .cover-page {
      text-align: center;
      justify-content: space-between;
      border: 1.5pt solid #292524;
      padding: 18mm 12mm;
    }
    .cover-kicker {
      font-size: 9pt;
      letter-spacing: 2pt;
      text-transform: uppercase;
      color: #78716c;
    }
    .cover-title {
      font-size: 24pt;
      line-height: 1.25;
      margin: 12mm 0 4mm;
      font-weight: bold;
    }
    .cover-author {
      font-size: 12pt;
      color: #44403c;
    }
    .cover-publisher {
      font-size: 10pt;
      letter-spacing: 1.5pt;
      text-transform: uppercase;
      color: #57534e;
    }
    .inner-title-page {
      text-align: center;
      justify-content: center;
    }
    .copyright-page {
      justify-content: flex-end;
      font-size: 9.5pt;
      color: #44403c;
      line-height: 1.6;
    }
    .running-head {
      display: flex;
      justify-content: space-between;
      font-size: 8.5pt;
      color: #78716c;
      border-bottom: 0.5pt solid #d6d3d1;
      padding-bottom: 3pt;
      margin-bottom: 8mm;
    }
    .chapter-title {
      font-size: 15pt;
      margin: 0 0 6mm;
      font-weight: bold;
    }
    .chapter-body {
      flex: 1;
      text-align: justify;
    }
    .chapter-body p {
      margin: 0 0 3.5mm;
      text-indent: 5mm;
    }
    .chapter-body p:first-child {
      text-indent: 0;
    }
    .chapter-body img {
      max-width: 100%;
      height: auto;
      display: block;
      margin: 4mm auto;
    }
    .page-num {
      text-align: center;
      font-size: 9pt;
      color: #78716c;
      margin-top: 6mm;
    }
    .toc-row {
      display: flex;
      justify-content: space-between;
      border-bottom: 0.5pt dotted #d6d3d1;
      padding: 2.5mm 0;
      font-size: 10.5pt;
    }
    .back-cover {
      justify-content: space-between;
      border: 1pt solid #d6d3d1;
      padding: 16mm 12mm;
      background: #fafaf9;
    }
    .blurb-box {
      font-size: 10.5pt;
      line-height: 1.7;
      text-align: justify;
    }
    @media print {
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  <!-- 1. HALAMAN SAMPUL DEPAN -->
  <section class="book-page cover-page">
    <div class="cover-kicker">${escapeHtmlText(book.category)} · ${escapeHtmlText(book.genre)}</div>
    <div>
      <h1 class="cover-title">${escapeHtmlText(book.title)}</h1>
      <p class="cover-author">Oleh ${escapeHtmlText(book.author)}</p>
    </div>
    <div class="cover-publisher">${escapeHtmlText(publisher)}</div>
  </section>

  <!-- 2. HALAMAN JUDUL DALAM -->
  <section class="book-page inner-title-page">
    <h1 class="cover-title">${escapeHtmlText(book.title)}</h1>
    <p class="cover-author">Karya ${escapeHtmlText(book.author)}</p>
    <p style="margin-top: 14mm; font-size: 9.5pt; color: #57534e;">
      ${escapeHtmlText(publisher)} · ${escapeHtmlText(printYear)}
    </p>
  </section>

  <!-- 3. HALAMAN HAK CIPTA -->
  <section class="book-page copyright-page">
    <div>
      <p><strong>${escapeHtmlText(book.title)}</strong></p>
      <p>Penulis: ${escapeHtmlText(book.author)}</p>
      ${book.contributors?.editor ? `<p>Editor: ${escapeHtmlText(book.contributors.editor)}</p>` : ''}
      ${book.contributors?.illustrator ? `<p>Ilustrator: ${escapeHtmlText(book.contributors.illustrator)}</p>` : ''}
      <p>Penerbit: ${escapeHtmlText(publisher)}</p>
      <p>Tahun Terbit: ${escapeHtmlText(printYear)} · ${escapeHtmlText(edition)}</p>
      <p>ISBN: ${escapeHtmlText(isbn)}</p>
      <p style="margin-top: 6mm; font-size: 8.5pt; color: #78716c;">
        Hak cipta dilindungi undang-undang. Dilarang memperbanyak sebagian atau seluruh isi buku ini tanpa izin tertulis dari penulis dan penerbit.
      </p>
    </div>
  </section>

  <!-- 4. HALAMAN PEMBUKAAN / KATA PENGANTAR -->
  ${renderPageBlocks(frontPages, false)}

  <!-- 5. DAFTAR ISI OTOMATIS -->
  <section class="book-page">
    <div>
      <h2 class="chapter-title">Daftar Isi</h2>
      ${tocHtml || '<p>Belum ada bab.</p>'}
    </div>
    <div class="page-num">— Daftar Isi —</div>
  </section>

  <!-- 6. BAGIAN ISI (BAB 1, 2, 3, ...) -->
  ${renderPageBlocks(chapterPages, true)}

  <!-- 7. BAGIAN AKHIR (PENUTUP / KOLOFON) -->
  ${renderPageBlocks(backPages, false)}

  <!-- 8. TENTANG PENULIS -->
  <section class="book-page">
    <div>
      <h2 class="chapter-title">Tentang Penulis</h2>
      <p><strong>${escapeHtmlText(book.author)}</strong> adalah penulis karya <em>${escapeHtmlText(book.title)}</em> (${escapeHtmlText(book.category)} · ${escapeHtmlText(book.genre)}) yang diterbitkan melalui platform KertasLoka.</p>
    </div>
    <div class="page-num">— Tentang Penulis —</div>
  </section>

  <!-- 9. SAMPUL BELAKANG (BLURB / SINOPSIS) -->
  <section class="book-page back-cover" style="page-break-after: auto;">
    <div class="cover-kicker">Sinopsis · Sampul Belakang</div>
    <div class="blurb-box">
      <h2 style="font-size: 14pt; margin-bottom: 4mm;">${escapeHtmlText(book.title)}</h2>
      <p>${escapeHtmlText(book.synopsis || 'Kisah yang ditulis di studio KertasLoka.')}</p>
    </div>
    <div style="display:flex; justify-content:space-between; font-size:8.5pt; color:#57534e; border-top:0.5pt solid #d6d3d1; padding-top:4mm;">
      <span>${escapeHtmlText(publisher)}</span>
      <span>ISBN: ${escapeHtmlText(isbn)}</span>
    </div>
  </section>

  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 250);
    };
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}

