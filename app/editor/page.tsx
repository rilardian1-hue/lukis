'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bold,
  BookOpen,
  Brush,
  CalendarClock,
  CaseSensitive,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  FilePlus2,
  Globe,
  ImagePlus,
  Italic,
  Keyboard,
  List,
  ListOrdered,
  Lock,
  MapPin,
  Maximize2,
  Minimize2,
  Palette,
  PenTool,
  Plus,
  Printer,
  Quote,
  Redo2,
  Search,
  Send,
  Sparkles,
  StickyNote,
  Superscript,
  Trash2,
  Underline,
  Undo2,
  Unlock,
  Users,
  Wand2,
} from 'lucide-react';
import { RichCanvasStudio } from '@/components/editor/RichCanvasStudio';
import { WriterToolkitModal } from '@/components/editor/WriterToolkitModal';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';
import { GenreMultiSelect } from '@/components/ui/GenreMultiSelect';
import { printBookAsRealBook } from '@/lib/bookPrint';
import {
  estimateVisualLines,
  isPageOverflowing,
  MAX_LINES_PER_PAGE,
  splitOverflowContent,
} from '@/lib/pagination';
import {
  COVER_GRADIENTS,
  FONT_OPTIONS,
  PAPER_BG_OPTIONS,
  PAPER_LINE_OPTIONS,
  sanitizeHtml,
  stripHtmlToText,
} from '@/lib/store';
import type { Book, BookCategory, BookPage, BookStatus, RevisionStatus } from '@/lib/types';

type EditorTab = 'naskah' | 'kertas' | 'sampul' | 'dunia';

export default function EditorPage() {
  const router = useRouter();
  const {
    books,
    activeBook,
    setActiveBookId,
    editorTab: activeTab,
    setEditorTab: setActiveTab,
    editorCanvasTrigger,
    updateBook,
    publishBook,
    deleteBook,
    settings,
    updateSettings,
    showToast,
  } = useKertasLoka();

  const [activePageIndex, setActivePageIndex] = useState(0);
  const [pageSearch, setPageSearch] = useState('');
  const [zenMode, setZenMode] = useState(false);
  const [autoPaginate, setAutoPaginate] = useState(true);
  const [overflowNotice, setOverflowNotice] = useState(false);
  const [splitModalOpen, setSplitModalOpen] = useState(false);
  const [canvasOpen, setCanvasOpen] = useState(false);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [newCharName, setNewCharName] = useState('');
  const [newCharRole, setNewCharRole] = useState('');
  const [newCharDesc, setNewCharDesc] = useState('');
  const [newLocName, setNewLocName] = useState('');
  const [newLocType, setNewLocType] = useState('');
  const [newLocDesc, setNewLocDesc] = useState('');
  const [publishing, setPublishing] = useState(false);
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (editorCanvasTrigger > 0) {
      setCanvasOpen(true);
    }
  }, [editorCanvasTrigger]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('bookId');
    if (id && books.some((b) => b.id === id)) {
      setActiveBookId(id);
    }
    const tab = params.get('tab');
    if (tab === 'naskah' || tab === 'kertas' || tab === 'sampul' || tab === 'dunia') {
      setActiveTab(tab);
    }
    if (params.get('openCanvas') === '1') {
      setCanvasOpen(true);
    }
  }, [books, setActiveBookId, setActiveTab]);

  const book: Book | null = activeBook;
  const pages = book?.pages || [];
  const safePageIndex = Math.min(activePageIndex, Math.max(0, pages.length - 1));
  const currentPage: BookPage | undefined = pages[safePageIndex];

  useEffect(() => {
    if (!editorRef.current || !currentPage) return;
    const clean = sanitizeHtml(currentPage.content || '');
    if (editorRef.current.innerHTML !== clean) {
      editorRef.current.innerHTML = clean;
    }
  }, [currentPage?.id, safePageIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  const plainText = useMemo(
    () => (currentPage ? stripHtmlToText(currentPage.content) : ''),
    [currentPage]
  );

  const visualLines = useMemo(
    () => (currentPage ? estimateVisualLines(currentPage.content) : 0),
    [currentPage]
  );

  const pageWords = useMemo(
    () => (plainText ? plainText.split(/\s+/).filter(Boolean).length : 0),
    [plainText]
  );

  const styleStats = useMemo(() => {
    const paragraphs = plainText ? plainText.split(/\n+/).filter(Boolean).length : 0;
    const sentences = plainText ? plainText.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
    const avgWordsPerSentence = sentences > 0 ? Math.round(pageWords / sentences) : 0;
    return { paragraphs, avgWordsPerSentence };
  }, [pageWords, plainText]);

  useEffect(() => {
    if (!currentPage) {
      setOverflowNotice(false);
      return;
    }
    setOverflowNotice(isPageOverflowing(currentPage.content));
  }, [currentPage]);

  if (!book || !currentPage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0E1524] p-6 text-mist">
        <p className="font-serif text-xl">Belum ada buku aktif untuk diedit.</p>
        <Link
          href="/"
          className="mt-4 rounded-md bg-gold px-4 py-2 text-xs font-semibold text-ink"
        >
          Kembali ke Halaman Utama
        </Link>
      </div>
    );
  }

  const playTypewriterClick = () => {
    if (!settings.typewriterSound || typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.025);
      gain.gain.setValueAtTime(0.025, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.03);
    } catch {
      // ignore
    }
  };

  const handleChangeCase = (mode: 'upper' | 'lower' | 'title') => {
    if (currentPage.locked) {
      showToast('Halaman sedang dikunci.');
      return;
    }
    const sel = window.getSelection();
    const selectedText = sel?.toString() || '';
    if (!selectedText) {
      showToast('Blok/pilih teks terlebih dahulu untuk mengubah huruf.');
      return;
    }
    const transformed =
      mode === 'upper'
        ? selectedText.toUpperCase()
        : mode === 'lower'
          ? selectedText.toLowerCase()
          : selectedText.replace(/\b\w/g, (c) => c.toUpperCase());
    document.execCommand('insertText', false, transformed);
    if (editorRef.current) commitEditorHtml(editorRef.current.innerHTML);
  };

  const handleInsertTimestamp = () => {
    const nowStr = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    insertHtmlAtCursor(`<p><em>[${nowStr}]</em></p><p></p>`);
  };

  const handleInsertFootnote = () => {
    const noteNum = (currentPage.content.match(/\[Catatan/g) || []).length + 1;
    insertHtmlAtCursor(`<sup>[${noteNum}]</sup>`);
    const nextNote = `${currentPage.authorNote ? currentPage.authorNote + '\n' : ''}[${noteNum}] Catatan kaki...`;
    // Ambil konten terbaru dari editor agar penanda <sup> yang baru disisipkan tidak tertimpa
    const newContent = editorRef.current
      ? sanitizeHtml(editorRef.current.innerHTML)
      : currentPage.content;
    const nextPages = pages.map((p, idx) =>
      idx === safePageIndex ? { ...p, content: newContent, authorNote: nextNote } : p
    );
    updateBook({ ...book, pages: nextPages });
    setNoteOpen(true);
    showToast(`Footnote [${noteNum}] disisipkan.`);
  };

  const commitEditorHtml = (rawHtml: string) => {
    if (currentPage.locked) {
      showToast('Halaman ini sedang dikunci.');
      return;
    }
    const clean = sanitizeHtml(rawHtml);

    if (
      autoPaginate &&
      currentPage.type === 'chapter' &&
      !clean.includes('<img') &&
      isPageOverflowing(clean)
    ) {
      const { currentHtml, overflowChunks } = splitOverflowContent(clean);
      if (overflowChunks.length > 0) {
        const updatedPages = [...pages];
        updatedPages[safePageIndex] = { ...currentPage, content: currentHtml };

        const chapterCount = pages.filter((p) => p.type === 'chapter').length;
        const newPages: BookPage[] = overflowChunks.map((chunk, i) => ({
          id: `p_${Date.now()}_${i}`,
          label: String(chapterCount + i + 1),
          type: 'chapter',
          layout: 'text',
          title: `${currentPage.title.replace(/\s*\(Hal\.\s*\d+\)$/i, '')} (Hal. ${i + 2})`,
          content: chunk,
        }));

        const insertAt = safePageIndex + 1;
        updatedPages.splice(insertAt, 0, ...newPages);
        updateBook({ ...book, pages: updatedPages });
        const targetIndex = insertAt + newPages.length - 1;
        setActivePageIndex(targetIndex);
        setOverflowNotice(false);
        showToast('Teks penuh — otomatis dilanjutkan ke halaman berikutnya.');

        requestAnimationFrame(() => {
          const el = editorRef.current;
          if (!el) return;
          el.focus();
          const range = document.createRange();
          range.selectNodeContents(el);
          range.collapse(false);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
        });
        return;
      }
    }

    const nextPages = pages.map((p, idx) =>
      idx === safePageIndex ? { ...p, content: clean } : p
    );
    updateBook({ ...book, pages: nextPages });
  };

  const execFormat = (cmd: string, val?: string) => {
    if (currentPage.locked) {
      showToast('Halaman sedang dikunci.');
      return;
    }
    editorRef.current?.focus();
    document.execCommand(cmd, false, val);
    if (editorRef.current) {
      commitEditorHtml(editorRef.current.innerHTML);
    }
  };

  const insertHtmlAtCursor = (htmlSnippet: string) => {
    if (currentPage.locked) {
      showToast('Halaman sedang dikunci.');
      return;
    }
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('insertHTML', false, htmlSnippet);
      commitEditorHtml(editorRef.current.innerHTML);
    } else {
      commitEditorHtml(`${currentPage.content}${htmlSnippet}`);
    }
  };

  const handleInsertImageDataUrl = (dataUrl: string) => {
    insertHtmlAtCursor(
      `<p style="text-align:center;margin:12px 0;"><img src="${dataUrl}" alt="Ilustrasi" style="max-width:100%;border-radius:6px;" /></p><p></p>`
    );
    showToast('Gambar berhasil disisipkan ke halaman.');
  };

  const handleUploadPageImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleInsertImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleReplaceInPage = (find: string, replaceWith: string): number => {
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'g');
    const matches = currentPage.content.match(regex);
    if (!matches) return 0;
    const updatedHtml = currentPage.content.replace(regex, replaceWith);
    if (editorRef.current) editorRef.current.innerHTML = updatedHtml;
    commitEditorHtml(updatedHtml);
    return matches.length;
  };

  const handleApplySplit = (destination: 'next-page' | 'new-chapter') => {
    const { currentHtml, overflowChunks } = splitOverflowContent(currentPage.content);
    if (overflowChunks.length === 0) {
      setSplitModalOpen(false);
      return;
    }

    const updatedPages = [...pages];
    updatedPages[safePageIndex] = { ...currentPage, content: currentHtml };
    if (editorRef.current) editorRef.current.innerHTML = currentHtml;

    const chapterCount = pages.filter((p) => p.type === 'chapter').length;
    const newPages: BookPage[] = overflowChunks.map((chunk, i) => ({
      id: `p_${Date.now()}_${i}`,
      label: String(chapterCount + i + 1),
      type: 'chapter',
      layout: 'text',
      title:
        destination === 'new-chapter'
          ? `Bab ${chapterCount + i + 1} — Lanjutan`
          : `${currentPage.title} (Hal. ${i + 2})`,
      content: chunk,
    }));

    const insertAt = currentPage.type === 'back' ? safePageIndex : safePageIndex + 1;
    updatedPages.splice(insertAt, 0, ...newPages);

    updateBook({ ...book, pages: updatedPages });
    setActivePageIndex(insertAt);
    setSplitModalOpen(false);
    setOverflowNotice(false);
    showToast(
      destination === 'new-chapter'
        ? `Teks berlebih dipindahkan ke ${newPages.length} Bab baru.`
        : `Teks berlebih dilanjutkan ke ${newPages.length} Halaman berikutnya.`
    );
  };

  const handleAddPage = (asChapter: boolean) => {
    const chapNums = pages.filter((p) => p.type === 'chapter').length;
    const nextPage: BookPage = {
      id: `p_${Date.now()}`,
      label: String(chapNums + 1),
      type: 'chapter',
      layout: book.category === 'Manga' ? 'manga-full' : 'text',
      title: asChapter ? `Bab ${chapNums + 1} — Judul Baru` : `Halaman ${chapNums + 1}`,
      content: '<p>Tulis lanjutan cerita di sini...</p>',
    };
    const backIdx = pages.findIndex((p) => p.type === 'back');
    const insertAt = backIdx >= 0 ? backIdx : pages.length;
    const nextPages = [...pages];
    nextPages.splice(insertAt, 0, nextPage);
    updateBook({ ...book, pages: nextPages });
    setActivePageIndex(insertAt);
    showToast(asChapter ? 'Bab baru ditambahkan.' : 'Halaman baru ditambahkan.');
  };

  const handleDuplicatePage = () => {
    const clone: BookPage = {
      ...currentPage,
      id: `p_${Date.now()}`,
      title: `${currentPage.title} (Salinan)`,
      locked: false,
    };
    const nextPages = [...pages];
    nextPages.splice(safePageIndex + 1, 0, clone);
    updateBook({ ...book, pages: nextPages });
    setActivePageIndex(safePageIndex + 1);
    showToast('Halaman berhasil diduplikasi.');
  };

  const handleMovePage = (dir: -1 | 1) => {
    const target = safePageIndex + dir;
    if (target < 0 || target >= pages.length) return;
    const nextPages = [...pages];
    const [moved] = nextPages.splice(safePageIndex, 1);
    nextPages.splice(target, 0, moved);
    updateBook({ ...book, pages: nextPages });
    setActivePageIndex(target);
  };

  const handleDeletePage = () => {
    if (pages.length <= 1) {
      showToast('Minimal harus tersisa 1 halaman.');
      return;
    }
    if (currentPage.locked) {
      showToast('Buka kunci halaman terlebih dahulu sebelum menghapus.');
      return;
    }
    const nextPages = pages.filter((_, idx) => idx !== safePageIndex);
    updateBook({ ...book, pages: nextPages });
    setActivePageIndex(Math.max(0, safePageIndex - 1));
    showToast('Halaman dihapus.');
  };

  const handleToggleLock = () => {
    const nextPages = pages.map((p, idx) =>
      idx === safePageIndex ? { ...p, locked: !p.locked } : p
    );
    updateBook({ ...book, pages: nextPages });
  };

  const handleExportMarkdown = () => {
    const md = [
      `# ${book.title}`,
      `Oleh: ${book.author} (${book.category} · ${book.genre})`,
      '',
      ...pages.map((p) => `## ${p.label}. ${p.title}\n\n${stripHtmlToText(p.content)}\n`),
    ].join('\n');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Naskah Markdown (.md) berhasil diunduh.');
  };

  const handleExportTxt = () => {
    const txt = [
      book.title.toUpperCase(),
      `Oleh: ${book.author}`,
      '====================================',
      '',
      ...pages.map((p) => `${p.label}. ${p.title}\n\n${stripHtmlToText(p.content)}\n\n`),
    ].join('\n');
    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Naskah Teks (.txt) berhasil diunduh.');
  };

  const handleExportHtml = () => {
    const htmlDoc = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${book.title}</title><style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;line-height:1.8;color:#1c1917;padding:0 20px}h1,h2{font-family:Georgia,serif}article{margin-bottom:40px;border-bottom:1px solid #e7e5e4;padding-bottom:24px}</style></head><body><h1>${book.title}</h1><p><em>Oleh ${book.author} · ${book.category} (${book.genre})</em></p><hr/>${pages
      .map((p) => `<article><h2>${p.label}. ${p.title}</h2>${p.content}</article>`)
      .join('')}</body></html>`;
    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Buku HTML siap cetak (.html) berhasil diunduh.');
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const raw = reader.result;
      const img = new Image();
      img.onload = () => {
        let compressed = raw;
        try {
          const maxW = 640;
          const scale = Math.min(1, maxW / img.width);
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (ctx) ctx.drawImage(img, 0, 0, w, h);
          compressed = canvas.toDataURL('image/jpeg', 0.8);
        } catch {
          compressed = raw;
        }
        const updatedBook = { ...book, coverImage: compressed };
        updateBook(updatedBook);
        if (book.published) publishBook(updatedBook, true);
        showToast('Gambar sampul diperbarui & disinkron ke Cloud.');
      };
      img.onerror = () => {
        const updatedBook = { ...book, coverImage: raw };
        updateBook(updatedBook);
        if (book.published) publishBook(updatedBook, true);
        showToast('Gambar sampul diperbarui.');
      };
      img.src = raw;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePublishToggle = async () => {
    setPublishing(true);
    try {
      await publishBook(book, !book.published);
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteBook = async () => {
    await deleteBook(book.id);
    router.push('/');
  };

  const activePaperBg =
    PAPER_BG_OPTIONS.find((x) => x.id === book.paperBg) || PAPER_BG_OPTIONS[1];
  const activeFont =
    FONT_OPTIONS.find((x) => x.id === book.fontFamily) || FONT_OPTIONS[0];

  const filteredPages = pages
    .map((p, idx) => ({ p, idx }))
    .filter(({ p }) => {
      if (!pageSearch.trim()) return true;
      const q = pageSearch.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.label.toLowerCase().includes(q) ||
        stripHtmlToText(p.content).toLowerCase().includes(q)
      );
    });

  const readTimeMin = Math.max(1, Math.ceil(pageWords / 200));

  return (
    <div className="flex min-h-screen flex-col bg-[#0E1524] text-mist">
      {!zenMode && (
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#161F30] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-mist-dim hover:bg-white/5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Beranda
            </Link>
            <div>
              <h1 className="font-serif text-base font-semibold text-mist sm:text-lg">
                {book.title}
              </h1>
              <p className="text-[11px] text-mist-dim">
                {book.category} · {pages.length} Halaman ·{' '}
                <span className={book.published ? 'text-emerald-400' : 'text-gold'}>
                  {book.published ? 'Terbit di Komunitas' : 'Draf Pribadi'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setToolkitOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold hover:bg-gold/20"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Alat Penulis</span>
            </button>

            <button
              type="button"
              onClick={() => setCanvasOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 text-xs text-mist hover:bg-white/5"
            >
              <Brush className="h-3.5 w-3.5 text-gold" />
              <span className="hidden sm:inline">Kanvas Manga</span>
            </button>

            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-mist-dim hover:bg-white/5"
              title="Ekspor ke Markdown (.md)"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">.MD</span>
            </button>

            <button
              type="button"
              onClick={handleExportTxt}
              className="hidden items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-mist-dim hover:bg-white/5 md:inline-flex"
              title="Ekspor ke Teks Polos (.txt)"
            >
              .TXT
            </button>

            <button
              type="button"
              onClick={handleExportHtml}
              className="hidden items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-mist-dim hover:bg-white/5 md:inline-flex"
              title="Ekspor Buku Siap Cetak (.html)"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              .HTML
            </button>

            <button
              type="button"
              onClick={() => {
                if (!printBookAsRealBook(book)) {
                  showToast('Izinkan popup browser untuk membuka pratinjau cetak buku.');
                }
              }}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-mist-dim hover:bg-white/5"
              title="Cetak Buku Fisik / Simpan PDF (A5)"
            >
              <Printer className="h-3.5 w-3.5 text-gold" />
              <span className="hidden md:inline">Cetak Buku</span>
            </button>

            <button
              type="button"
              onClick={() => setZenMode(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-mist-dim hover:bg-white/5"
              title="Mode Fokus"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>

            <Link
              href={`/reader?bookId=${encodeURIComponent(book.id)}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-xs font-medium text-mist hover:bg-white/5"
            >
              <BookOpen className="h-3.5 w-3.5 text-gold" />
              Baca 3D
            </Link>

            <button
              type="button"
              onClick={handlePublishToggle}
              disabled={publishing}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                book.published
                  ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                  : 'bg-gold text-ink hover:bg-gold'
              }`}
            >
              {book.published ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Terbit
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Terbitkan
                </>
              )}
            </button>
          </div>
        </header>
      )}

      {!zenMode && (
        <div className="border-b border-white/5 bg-[#161F30] px-4 sm:px-6">
          <div className="flex items-center gap-6 overflow-x-auto">
            {[
              { id: 'naskah', label: 'Naskah & Halaman', icon: PenTool },
              { id: 'kertas', label: 'Kertas & Gaya', icon: Palette },
              { id: 'sampul', label: 'Sampul & Info', icon: Globe },
              { id: 'dunia', label: 'Karakter & Dunia', icon: Users },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as EditorTab)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 py-3 text-xs font-medium transition ${
                    active
                      ? 'border-gold text-gold'
                      : 'border-transparent text-mist-dim hover:text-mist'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'naskah' && (
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:flex-row">
          {!zenMode && (
            <aside className="w-full shrink-0 rounded-lg border border-white/5 bg-[#161F30] p-4 lg:w-72">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-mist-dim">
                  Daftar Halaman ({pages.length})
                </h2>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAddPage(false)}
                    className="rounded border border-white/10 px-2 py-1 text-[11px] text-mist hover:bg-white/5"
                  >
                    + Hal
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddPage(true)}
                    className="rounded bg-gold/15 px-2 py-1 text-[11px] font-medium text-gold hover:bg-gold/25"
                  >
                    + Bab
                  </button>
                </div>
              </div>

              <div className="relative mb-3">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mist-faint" />
                <input
                  type="text"
                  value={pageSearch}
                  onChange={(e) => setPageSearch(e.target.value)}
                  placeholder="Cari halaman..."
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] py-1.5 pl-8 pr-2.5 text-xs text-mist placeholder:text-mist-faint focus:border-gold/50 focus:outline-none"
                />
              </div>

              <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
                {filteredPages.map(({ p, idx }) => {
                  const active = idx === safePageIndex;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setActivePageIndex(idx)}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs transition ${
                        active
                          ? 'border border-gold/40 bg-gold/10 text-gold-soft'
                          : 'border border-transparent bg-[#0E1524] text-mist-dim hover:bg-white/5'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="mr-1.5 text-[10px] font-semibold text-mist-faint">
                          {p.label}.
                        </span>
                        <span className="truncate">{p.title}</span>
                      </div>
                      {p.locked && <Lock className="h-3 w-3 shrink-0 text-gold" />}
                    </button>
                  );
                })}
              </div>
            </aside>
          )}

          <section className="flex flex-1 flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#161F30] px-4 py-3">
              <div className="flex flex-1 items-center gap-2">
                <input
                  type="text"
                  value={currentPage.label}
                  onChange={(e) => {
                    const nextPages = pages.map((p, idx) =>
                      idx === safePageIndex ? { ...p, label: e.target.value } : p
                    );
                    updateBook({ ...book, pages: nextPages });
                  }}
                  className="w-14 rounded border border-white/10 bg-[#0E1524] px-2 py-1 text-center text-xs text-gold"
                />
                <input
                  type="text"
                  value={currentPage.title}
                  onChange={(e) => {
                    const nextPages = pages.map((p, idx) =>
                      idx === safePageIndex ? { ...p, title: e.target.value } : p
                    );
                    updateBook({ ...book, pages: nextPages });
                  }}
                  className="flex-1 rounded border border-white/10 bg-[#0E1524] px-3 py-1 text-sm font-medium text-mist"
                  placeholder="Judul halaman atau bab..."
                />
              </div>

              <div className="flex items-center gap-1">
                <select
                  aria-label="Status revisi halaman"
                  value={currentPage.revision || 'draft'}
                  onChange={(e) => {
                    const nextPages = pages.map((p, idx) =>
                      idx === safePageIndex
                        ? { ...p, revision: e.target.value as RevisionStatus }
                        : p
                    );
                    updateBook({ ...book, pages: nextPages });
                  }}
                  className="mr-1 rounded border border-white/10 bg-[#0E1524] px-2 py-1 text-[11px] text-mist-dim"
                  title="Status Revisi Halaman"
                >
                  <option value="draft">Draf</option>
                  <option value="revision">Revisi</option>
                  <option value="final">Final</option>
                </select>
                <button
                  type="button"
                  onClick={() => handleMovePage(-1)}
                  className="rounded p-1.5 text-mist-dim hover:bg-white/5 hover:text-mist"
                  title="Geser Naik"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMovePage(1)}
                  className="rounded p-1.5 text-mist-dim hover:bg-white/5 hover:text-mist"
                  title="Geser Turun"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleDuplicatePage}
                  className="rounded p-1.5 text-mist-dim hover:bg-white/5 hover:text-mist"
                  title="Duplikat Halaman"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleLock}
                  className="rounded p-1.5 text-mist-dim hover:bg-white/5 hover:text-gold"
                  title={currentPage.locked ? 'Buka Kunci' : 'Kunci Halaman'}
                >
                  {currentPage.locked ? <Lock className="h-4 w-4 text-gold" /> : <Unlock className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleDeletePage}
                  className="rounded p-1.5 text-mist-dim hover:bg-rose-500/10 hover:text-rose-400"
                  title="Hapus Halaman"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                {zenMode && (
                  <button
                    type="button"
                    onClick={() => setZenMode(false)}
                    className="ml-2 inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1 text-xs text-mist hover:bg-white/5"
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                    Keluar Fokus
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/5 bg-[#161F30] px-3 py-2 text-xs">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('undo')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Undo"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('redo')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Redo"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
              <span className="mx-0.5 h-4 w-px bg-white/10" />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('bold')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Tebal (Bold)"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('italic')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Miring (Italic)"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('underline')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Garis Bawah"
              >
                <Underline className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('formatBlock', 'blockquote')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Kutipan (Blockquote)"
              >
                <Quote className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('insertUnorderedList')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Daftar Poin"
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('insertOrderedList')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Daftar Angka"
              >
                <ListOrdered className="h-3.5 w-3.5" />
              </button>
              <span className="mx-0.5 h-4 w-px bg-white/10" />
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('justifyLeft')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Rata Kiri"
              >
                <AlignLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('justifyCenter')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Rata Tengah"
              >
                <AlignCenter className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('justifyRight')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Rata Kanan"
              >
                <AlignRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execFormat('justifyFull')}
                className="rounded p-1.5 text-mist-dim hover:bg-white/10"
                title="Rata Kanan-Kiri (Justify)"
              >
                <AlignJustify className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  insertHtmlAtCursor('<p style="text-align:center;">✦ &nbsp; ✦ &nbsp; ✦</p><p></p>')
                }
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-mist-dim hover:bg-white/10"
                title="Sisip Pemisah Adegan"
              >
                <Sparkles className="h-3 w-3 text-gold" />
                Pemisah
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] text-mist-dim hover:bg-white/10">
                <ImagePlus className="h-3.5 w-3.5 text-gold" />
                Gambar
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadPageImage}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => setCanvasOpen(true)}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-mist-dim hover:bg-white/10"
              >
                <Brush className="h-3.5 w-3.5 text-gold" />
                Sketsa
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleChangeCase('upper')}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-mist-dim hover:bg-white/10"
                title="Ubah Teks Terpilih ke HURUF BESAR"
              >
                <CaseSensitive className="h-3.5 w-3.5" />
                AA
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleChangeCase('title')}
                className="rounded px-2 py-1 text-[11px] text-mist-dim hover:bg-white/10"
                title="Ubah ke Judul Kapital"
              >
                Aa
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleInsertTimestamp}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-mist-dim hover:bg-white/10"
                title="Sisip Cap Tanggal & Waktu"
              >
                <CalendarClock className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleInsertFootnote}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-mist-dim hover:bg-white/10"
                title="Sisip Catatan Kaki (Footnote)"
              >
                <Superscript className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setNoteOpen((v) => !v)}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] ${
                  noteOpen ? 'bg-gold/20 text-gold-soft' : 'text-mist-dim hover:bg-white/10'
                }`}
                title="Catatan Pinggir Penulis (Author Note)"
              >
                <StickyNote className="h-3.5 w-3.5" />
                Catatan
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ typewriterSound: !settings.typewriterSound })}
                className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] ${
                  settings.typewriterSound
                    ? 'bg-gold/20 text-gold-soft'
                    : 'text-mist-dim hover:bg-white/10'
                }`}
                title="Efek Suara Mesin Tik"
              >
                <Keyboard className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setAutoPaginate((v) => !v)}
                className={`ml-auto rounded border px-2 py-1 text-[11px] transition ${
                  autoPaginate
                    ? 'border-gold/40 bg-gold/15 text-gold-soft'
                    : 'border-white/10 text-mist-dim hover:bg-white/5'
                }`}
                title="Otomatis buat & pindah ke halaman berikutnya jika melebihi 22 baris"
              >
                Auto Lanjut: {autoPaginate ? 'Aktif' : 'Manual'}
              </button>
            </div>

            {overflowNotice && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-xs text-gold-soft">
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-gold" />
                  <span>
                    Teks melebihi batas <strong>{MAX_LINES_PER_PAGE} baris</strong> ({visualLines}{' '}
                    baris). Pilih apakah ingin dilanjutkan ke halaman berikutnya atau dipisah ke bab
                    baru.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSplitModalOpen(true)}
                  className="rounded-md bg-gold px-3 py-1.5 text-xs font-semibold text-ink hover:bg-gold"
                >
                  Pilih Tujuan Lanjutan
                </button>
              </div>
            )}

            <div
              className="relative mx-auto w-full max-w-3xl rounded-lg border p-6 shadow-xl sm:p-10"
              style={{
                backgroundColor: activePaperBg.bg,
                color: activePaperBg.text,
                borderColor: activePaperBg.border,
                fontFamily: activeFont.css,
              }}
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-current/10 pb-2 text-[11px] opacity-60">
                <span>{currentPage.title}</span>
                <span>
                  {visualLines}/{MAX_LINES_PER_PAGE} baris · {pageWords} kata · {styleStats.paragraphs} paragraf · ~{styleStats.avgWordsPerSentence} kata/kalimat · ~{readTimeMin} mnt
                </span>
              </div>

              <div
                ref={editorRef}
                contentEditable={!currentPage.locked}
                suppressContentEditableWarning
                onKeyDown={() => playTypewriterClick()}
                onInput={(e) => commitEditorHtml(e.currentTarget.innerHTML)}
                className="min-h-[520px] w-full space-y-3 outline-none"
                style={{
                  fontSize: `${book.fontSize || 17}px`,
                  lineHeight: book.lineHeight || 1.75,
                  backgroundImage:
                    book.paperLines === 'lined'
                      ? 'repeating-linear-gradient(transparent, transparent 29px, rgba(120,113,108,0.16) 30px)'
                      : book.paperLines === 'grid'
                        ? 'linear-gradient(to right, rgba(120,113,108,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(120,113,108,0.12) 1px, transparent 1px)'
                        : undefined,
                  backgroundSize: book.paperLines === 'grid' ? '24px 24px' : undefined,
                }}
              />

              {settings.showPageNumbers && (
                <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-2 text-[11px] opacity-60">
                  <span>{book.title}</span>
                  <span>— {currentPage.label} —</span>
                </div>
              )}
            </div>

            {noteOpen && (
              <div className="mx-auto w-full max-w-3xl rounded-lg border border-gold/30 bg-[#161F30] p-4">
                <p className="mb-2 text-xs font-semibold text-gold">
                  Catatan Pinggir Penulis (Rahasia — Tidak Tampil ke Pembaca)
                </p>
                <textarea
                  rows={3}
                  value={currentPage.authorNote || ''}
                  onChange={(e) => {
                    const nextPages = pages.map((p, idx) =>
                      idx === safePageIndex ? { ...p, authorNote: e.target.value } : p
                    );
                    updateBook({ ...book, pages: nextPages });
                  }}
                  placeholder="Tulis pengingat plot, riset, atau catatan kaki untuk halaman ini..."
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] p-2.5 text-xs text-mist focus:border-gold/50 focus:outline-none"
                />
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'kertas' && (
        <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
          <div className="rounded-lg border border-white/5 bg-[#161F30] p-5">
            <h2 className="font-serif text-lg font-semibold text-mist">
              Latar Belakang Kertas
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {PAPER_BG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateBook({ ...book, paperBg: opt.id })}
                  className={`rounded-md border p-3 text-left text-xs transition ${
                    book.paperBg === opt.id
                      ? 'border-gold ring-1 ring-gold/40'
                      : 'border-white/10 hover:border-white/25'
                  }`}
                  style={{ backgroundColor: opt.bg, color: opt.text }}
                >
                  <p className="font-medium">{opt.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/5 bg-[#161F30] p-5">
            <h2 className="font-serif text-lg font-semibold text-mist">
              Garis &amp; Pola Kertas
            </h2>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {PAPER_LINE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateBook({ ...book, paperLines: opt.id })}
                  className={`rounded-md border px-3.5 py-2 text-xs font-medium transition ${
                    book.paperLines === opt.id
                      ? 'border-gold bg-gold/15 text-gold'
                      : 'border-white/10 bg-[#0E1524] text-mist-dim hover:bg-white/5'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-white/5 bg-[#161F30] p-5">
            <h2 className="font-serif text-lg font-semibold text-mist">
              Tipografi Buku (13 Pilihan Font)
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Jenis Huruf (Font)</label>
                <select
                  value={book.fontFamily || 'Playfair Display'}
                  onChange={(e) => updateBook({ ...book, fontFamily: e.target.value })}
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-2 text-xs text-mist"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">
                  Ukuran Huruf ({book.fontSize || 17}px)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateBook({ ...book, fontSize: Math.max(12, (book.fontSize || 17) - 1) })
                    }
                    className="rounded border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs hover:bg-white/5"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateBook({ ...book, fontSize: Math.min(32, (book.fontSize || 17) + 1) })
                    }
                    className="rounded border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs hover:bg-white/5"
                  >
                    A+
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">
                  Spasi Baris ({book.lineHeight || 1.75})
                </label>
                <div className="flex items-center gap-2">
                  {[1.5, 1.75, 2.0].map((lh) => (
                    <button
                      key={lh}
                      type="button"
                      onClick={() => updateBook({ ...book, lineHeight: lh })}
                      className={`rounded border px-3 py-1.5 text-xs ${
                        (book.lineHeight || 1.75) === lh
                          ? 'border-gold bg-gold/15 text-gold'
                          : 'border-white/10 bg-[#0E1524] text-mist-dim'
                      }`}
                    >
                      {lh}x
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-end">
                <label className="flex w-full cursor-pointer items-center justify-between rounded border border-white/10 bg-[#0E1524] px-3 py-2 text-xs text-mist">
                  <span>Huruf Awal Besar (Drop Cap)</span>
                  <input
                    type="checkbox"
                    checked={Boolean(book.dropCap)}
                    onChange={(e) => updateBook({ ...book, dropCap: e.target.checked })}
                    className="h-4 w-4 accent-gold"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'sampul' && (
        <div className="mx-auto w-full max-w-3xl space-y-6 p-6">
          <div className="space-y-4 rounded-lg border border-white/5 bg-[#161F30] p-5">
            <h2 className="font-serif text-lg font-semibold text-mist">
              Informasi, Kontributor &amp; Sampul Buku
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Judul Buku</label>
                <input
                  type="text"
                  value={book.title}
                  onChange={(e) => updateBook({ ...book, title: e.target.value })}
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-2 text-sm text-mist"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Nama Penulis</label>
                <input
                  type="text"
                  value={book.author}
                  onChange={(e) => updateBook({ ...book, author: e.target.value })}
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-2 text-sm text-mist"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Format</label>
                <select
                  value={book.category}
                  onChange={(e) => updateBook({ ...book, category: e.target.value as BookCategory })}
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-2 text-sm text-mist"
                >
                  <option value="Novel">Novel</option>
                  <option value="Light Novel">Light Novel</option>
                  <option value="Manga">Manga</option>
                  <option value="Cerpen">Cerpen</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Status Seri</label>
                <select
                  value={book.status}
                  onChange={(e) => updateBook({ ...book, status: e.target.value as BookStatus })}
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-2 text-sm text-mist"
                >
                  <option value="On-Going">On-Going</option>
                  <option value="Tamat">Tamat</option>
                  <option value="Hiatus">Hiatus</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-mist-dim">
                Genre (Bisa Pilih Lebih dari Satu)
              </label>
              <GenreMultiSelect
                value={book.genre}
                onChange={(nextGenre) => updateBook({ ...book, genre: nextGenre })}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-mist-dim">Sinopsis</label>
              <textarea
                rows={3}
                value={book.synopsis}
                onChange={(e) => updateBook({ ...book, synopsis: e.target.value })}
                className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-2 text-sm text-mist"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Penerbit</label>
                <input
                  type="text"
                  value={book.publisher || ''}
                  onChange={(e) => updateBook({ ...book, publisher: e.target.value })}
                  placeholder="Penerbit Xianlywrts"
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">ISBN (Opsional)</label>
                <input
                  type="text"
                  value={book.isbn || ''}
                  onChange={(e) => updateBook({ ...book, isbn: e.target.value })}
                  placeholder="978-602-xxxxx-x-x"
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Tahun Terbit</label>
                <input
                  type="text"
                  value={book.printYear || ''}
                  onChange={(e) => updateBook({ ...book, printYear: e.target.value })}
                  placeholder="2026"
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Cetakan / Edisi</label>
                <input
                  type="text"
                  value={book.edition || ''}
                  onChange={(e) => updateBook({ ...book, edition: e.target.value })}
                  placeholder="Cetakan Pertama"
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Ilustrator</label>
                <input
                  type="text"
                  value={book.contributors?.illustrator || ''}
                  onChange={(e) =>
                    updateBook({
                      ...book,
                      contributors: { ...book.contributors, illustrator: e.target.value },
                    })
                  }
                  placeholder="Opsional..."
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-mist-dim">Editor</label>
                <input
                  type="text"
                  value={book.contributors?.editor || ''}
                  onChange={(e) =>
                    updateBook({
                      ...book,
                      contributors: { ...book.contributors, editor: e.target.value },
                    })
                  }
                  placeholder="Opsional..."
                  className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-mist-dim">
                Warna Gradien Sampul atau Unggah Gambar
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {COVER_GRADIENTS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() =>
                      updateBook({
                        ...book,
                        coverGradient: g.css,
                        coverColor: g.hex,
                        coverImage: undefined,
                      })
                    }
                    className={`h-9 w-12 rounded-md border ${
                      book.coverGradient === g.css && !book.coverImage
                        ? 'border-gold ring-2 ring-gold/40'
                        : 'border-white/15'
                    }`}
                    style={{ background: g.css }}
                    title={g.label}
                  />
                ))}
                <label className="cursor-pointer rounded-md border border-white/15 bg-[#0E1524] px-3 py-2 text-xs text-mist-dim hover:bg-white/5">
                  Unggah Cover
                  <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={handleDeleteBook}
                className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus Buku Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'dunia' && (
        <div className="mx-auto grid w-full max-w-4xl gap-6 p-6 md:grid-cols-2">
          <div className="rounded-lg border border-white/5 bg-[#161F30] p-5">
            <div className="mb-3 flex items-center gap-2 text-gold">
              <Users className="h-4 w-4" />
              <h2 className="font-serif text-lg font-semibold text-mist">
                Karakter &amp; Tokoh
              </h2>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                value={newCharName}
                onChange={(e) => setNewCharName(e.target.value)}
                placeholder="Nama tokoh..."
                className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
              />
              <input
                type="text"
                value={newCharRole}
                onChange={(e) => setNewCharRole(e.target.value)}
                placeholder="Peran (Protagonis, Antagonis...)"
                className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
              />
              <input
                type="text"
                value={newCharDesc}
                onChange={(e) => setNewCharDesc(e.target.value)}
                placeholder="Deskripsi singkat..."
                className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newCharName.trim()) return;
                  const next = [
                    ...(book.characters || []),
                    {
                      id: `ch_${Date.now()}`,
                      name: newCharName.trim(),
                      role: newCharRole.trim() || 'Tokoh',
                      trait: '',
                      description: newCharDesc.trim(),
                    },
                  ];
                  updateBook({ ...book, characters: next });
                  setNewCharName('');
                  setNewCharRole('');
                  setNewCharDesc('');
                }}
                className="inline-flex items-center gap-1 rounded-md bg-gold px-3 py-1.5 text-xs font-semibold text-ink"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Tokoh
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {(book.characters || []).map((ch) => (
                <div
                  key={ch.id}
                  className="flex items-start justify-between rounded-md border border-white/5 bg-[#0E1524] p-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-mist">
                      {ch.name} <span className="text-gold">· {ch.role}</span>
                    </p>
                    {ch.description && <p className="mt-0.5 text-mist-dim">{ch.description}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateBook({
                        ...book,
                        characters: (book.characters || []).filter((x) => x.id !== ch.id),
                      })
                    }
                    className="text-mist-faint hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-white/5 bg-[#161F30] p-5">
            <div className="mb-3 flex items-center gap-2 text-gold">
              <MapPin className="h-4 w-4" />
              <h2 className="font-serif text-lg font-semibold text-mist">
                Lokasi &amp; Dunia Cerita
              </h2>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                value={newLocName}
                onChange={(e) => setNewLocName(e.target.value)}
                placeholder="Nama lokasi..."
                className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
              />
              <input
                type="text"
                value={newLocType}
                onChange={(e) => setNewLocType(e.target.value)}
                placeholder="Jenis (Kota, Hutan, Akademi...)"
                className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
              />
              <input
                type="text"
                value={newLocDesc}
                onChange={(e) => setNewLocDesc(e.target.value)}
                placeholder="Suasana & catatan dunia..."
                className="w-full rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-xs text-mist"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newLocName.trim()) return;
                  const next = [
                    ...(book.locations || []),
                    {
                      id: `loc_${Date.now()}`,
                      name: newLocName.trim(),
                      type: newLocType.trim() || 'Lokasi',
                      atmosphere: '',
                      description: newLocDesc.trim(),
                    },
                  ];
                  updateBook({ ...book, locations: next });
                  setNewLocName('');
                  setNewLocType('');
                  setNewLocDesc('');
                }}
                className="inline-flex items-center gap-1 rounded-md bg-gold px-3 py-1.5 text-xs font-semibold text-ink"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Lokasi
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {(book.locations || []).map((loc) => (
                <div
                  key={loc.id}
                  className="flex items-start justify-between rounded-md border border-white/5 bg-[#0E1524] p-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-mist">
                      {loc.name} <span className="text-gold">· {loc.type}</span>
                    </p>
                    {loc.description && <p className="mt-0.5 text-mist-dim">{loc.description}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateBook({
                        ...book,
                        locations: (book.locations || []).filter((x) => x.id !== loc.id),
                      })
                    }
                    className="text-mist-faint hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {splitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border border-white/10 bg-[#161F30] p-6 shadow-2xl">
            <h3 className="font-serif text-xl font-semibold text-mist">
              Pindahkan Teks yang Melebihi Batas
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-mist-dim">
              Naskah pada halaman ini melebihi kapasitas {MAX_LINES_PER_PAGE} baris kertas buku.
              Tentukan ke mana sisa teks akan ditempatkan:
            </p>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => handleApplySplit('next-page')}
                className="flex w-full items-start gap-3 rounded-md border border-white/10 bg-[#0E1524] p-3 text-left hover:border-gold/50"
              >
                <FilePlus2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <div>
                  <p className="text-xs font-semibold text-mist">
                    Lanjutkan di Halaman Berikutnya
                  </p>
                  <p className="mt-0.5 text-[11px] text-mist-dim">
                    Cocok jika adegan masih berada dalam bab yang sama.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleApplySplit('new-chapter')}
                className="flex w-full items-start gap-3 rounded-md border border-white/10 bg-[#0E1524] p-3 text-left hover:border-gold/50"
              >
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <div>
                  <p className="text-xs font-semibold text-mist">
                    Buat sebagai Bab Baru
                  </p>
                  <p className="mt-0.5 text-[11px] text-mist-dim">
                    Cocok jika teks hasil tempel memuat awal bab baru.
                  </p>
                </div>
              </button>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSplitModalOpen(false)}
                className="rounded-md border border-white/15 px-3.5 py-1.5 text-xs text-mist-dim hover:bg-white/5"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {canvasOpen && (
        <RichCanvasStudio
          onClose={() => setCanvasOpen(false)}
          onInsertImage={handleInsertImageDataUrl}
        />
      )}

      {toolkitOpen && (
        <WriterToolkitModal
          onClose={() => setToolkitOpen(false)}
          onReplaceText={handleReplaceInPage}
          onInsertTemplate={(html) => insertHtmlAtCursor(html)}
        />
      )}
    </div>
  );
}
