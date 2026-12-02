'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  BookPlus,
  CheckCircle2,
  FilePlus,
  Trash2,
} from 'lucide-react';
import Sidebar from '@/components/layout/Sidebar';
import {
  MAX_CHARS_PER_PAGE,
  MAX_LINES_PER_PAGE,
  estimateVisualLines,
  isPageOverflowing,
  splitOverflowContent,
  stripHtml,
} from '@/lib/pagination';

interface EditorPageItem {
  id: string;
  label: string;
  type: 'front' | 'chapter' | 'back';
  title: string;
  content: string;
}

const DEFAULT_PAGES: EditorPageItem[] = [
  {
    id: 'p_1',
    label: 'I',
    type: 'front',
    title: 'Halaman Judul Dalam',
    content: '<p>Kronik Langit Kertas — Karya Raka Pratama</p>',
  },
  {
    id: 'p_2',
    label: 'II',
    type: 'front',
    title: 'Persembahan & Epigraf',
    content:
      '<p><i>Untuk siapa pun yang pernah melewati musim dingin yang panjang, dan akhirnya menemukan tempat untuk pulang.</i></p>',
  },
  {
    id: 'p_3',
    label: 'III',
    type: 'front',
    title: 'Kata Pengantar',
    content:
      '<p>Di balik tembok marmer hitam Kerajaan Valdris, hidup tidak pernah diukur dari seberapa besar harapan yang kau simpan, melainkan dari seberapa rapi kau menyembunyikan rahasiamu.</p>',
  },
  {
    id: 'p_4',
    label: '1',
    type: 'chapter',
    title: 'Bab 1 — Awal Perjalanan',
    content:
      '<p>Sepuluh tahun sebelum malam-malam tenang di lembah itu ada, hujan salju turun tanpa suara di pinggiran selatan Valdris.</p>',
  },
];

const STORAGE_KEY = 'kertasloka_next_editor_pages_v1';

export default function EditorPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pages, setPages] = useState<EditorPageItem[]>(DEFAULT_PAGES);
  const [activeIndex, setActiveIndex] = useState(3);
  const [fontSize, setFontSize] = useState(16);
  const [paperTheme, setPaperTheme] = useState<'sepia' | 'white' | 'dark'>('sepia');
  const [overflowNotice, setOverflowNotice] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPages(parsed);
        }
      }
    } catch (_) {}
  }, []);

  const persistPages = (nextPages: EditorPageItem[]) => {
    setPages(nextPages);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPages));
    } catch (_) {}
  };

  const activePage = pages[activeIndex] || pages[0];
  const plainText = stripHtml(activePage?.content || '');
  const currentLines = estimateVisualLines(activePage?.content || '');
  const isOverLimit = isPageOverflowing(activePage?.content || '');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleContentChange = (rawText: string) => {
    const html = rawText
      .split('\n')
      .map((line) => `<p>${line}</p>`)
      .join('');
    const updated = pages.map((p, idx) =>
      idx === activeIndex ? { ...p, content: html } : p
    );
    persistPages(updated);

    if (isPageOverflowing(html)) {
      setOverflowNotice(true);
    }
  };

  const handleAutoSplit = (targetMode: 'page' | 'chapter') => {
    if (!activePage) return;
    const { currentHtml, overflowChunks } = splitOverflowContent(activePage.content);
    if (overflowChunks.length === 0) {
      setOverflowNotice(false);
      return;
    }

    const updated = [...pages];
    updated[activeIndex] = { ...activePage, content: currentHtml };

    const baseChapNum =
      pages.filter((p) => p.type === 'chapter' && /^Bab\s/i.test(p.title)).length + 1;

    const newItems: EditorPageItem[] = overflowChunks.map((chunk, i) => {
      const nextNum = updated.filter((p) => p.type === 'chapter').length + i + 1;
      if (targetMode === 'chapter' && i === 0) {
        return {
          id: `p_${Date.now()}_${i}`,
          label: String(nextNum),
          type: 'chapter',
          title: `Bab ${baseChapNum} — Bab Baru`,
          content: chunk,
        };
      }
      return {
        id: `p_${Date.now()}_${i}`,
        label: String(nextNum),
        type: 'chapter',
        title: `${activePage.title} (Lanjutan ${i + 1})`,
        content: chunk,
      };
    });

    updated.splice(activeIndex + 1, 0, ...newItems);
    persistPages(updated);
    setActiveIndex(activeIndex + 1);
    setOverflowNotice(false);
    showToast(
      targetMode === 'chapter'
        ? `Sisa teks dipindahkan ke Bab Baru (${newItems.length} halaman ditambahkan).`
        : `Sisa teks otomatis dilanjutkan ke ${newItems.length} halaman berikutnya.`
    );
  };

  const addPage = (mode: 'page' | 'chapter') => {
    const chapPages = pages.filter((p) => p.type === 'chapter').length + 1;
    const chapCount =
      pages.filter((p) => p.type === 'chapter' && /^Bab\s/i.test(p.title)).length + 1;
    const newPage: EditorPageItem = {
      id: `p_${Date.now()}`,
      label: String(chapPages),
      type: 'chapter',
      title: mode === 'chapter' ? `Bab ${chapCount} — Judul Bab Baru` : `Halaman Lanjutan ${chapPages}`,
      content: '<p></p>',
    };
    const next = [...pages];
    next.splice(activeIndex + 1, 0, newPage);
    persistPages(next);
    setActiveIndex(activeIndex + 1);
    setOverflowNotice(false);
  };

  const deletePage = () => {
    if (pages.length <= 1) return;
    const next = pages.filter((_, idx) => idx !== activeIndex);
    persistPages(next);
    setActiveIndex(Math.max(0, activeIndex - 1));
    setOverflowNotice(false);
  };

  const plainEditorValue = (activePage?.content || '')
    .replace(/<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .trimEnd();

  const paperBgClass =
    paperTheme === 'white'
      ? 'bg-white text-zinc-900'
      : paperTheme === 'dark'
        ? 'bg-[#18181b] text-zinc-100'
        : 'bg-[#fbf5e6] text-[#2c2219]';

  return (
    <div className="flex min-h-screen bg-[#121212] text-zinc-100">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeMenu="editor"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/5 bg-[#1A1A1A] px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali</span>
            </Link>
            <h1 className="font-serif text-base font-semibold text-zinc-100">
              Studio Penulisan Editorial
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={paperTheme}
              onChange={(e) => setPaperTheme(e.target.value as 'sepia' | 'white' | 'dark')}
              aria-label="Tema kertas"
              className="rounded-md border border-white/10 bg-[#121212] px-2.5 py-1.5 text-xs text-zinc-200"
            >
              <option value="sepia">Kertas Krem</option>
              <option value="white">Kertas Putih</option>
              <option value="dark">Kertas Gelap</option>
            </select>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              aria-label="Ukuran huruf"
              className="rounded-md border border-white/10 bg-[#121212] px-2.5 py-1.5 text-xs text-zinc-200"
            >
              <option value={15}>15px</option>
              <option value={16}>16px</option>
              <option value={18}>18px</option>
            </select>
            <Link
              href="/reader"
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-500"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Baca 3D</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-12 lg:p-8">
          {/* Left Page Navigator */}
          <aside className="space-y-3 rounded-lg border border-white/5 bg-[#1A1A1A] p-4 lg:col-span-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Halaman ({pages.length})
              </span>
              <button
                type="button"
                onClick={deletePage}
                className="rounded p-1 text-zinc-400 hover:bg-white/5 hover:text-rose-400"
                title="Hapus Halaman"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => addPage('page')}
                className="inline-flex items-center justify-center gap-1 rounded-md border border-white/10 bg-[#1E1E1E] py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/50 cursor-pointer"
              >
                <FilePlus className="h-3.5 w-3.5 text-amber-500" />
                <span>+ Halaman</span>
              </button>
              <button
                type="button"
                onClick={() => addPage('chapter')}
                className="inline-flex items-center justify-center gap-1 rounded-md border border-white/10 bg-[#1E1E1E] py-1.5 text-xs font-medium text-zinc-200 hover:border-amber-500/50 cursor-pointer"
              >
                <BookPlus className="h-3.5 w-3.5 text-amber-500" />
                <span>+ Bab Baru</span>
              </button>
            </div>

            <div className="max-h-[520px] space-y-1 overflow-y-auto pr-1">
              {pages.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setOverflowNotice(isPageOverflowing(p.content));
                  }}
                  className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    idx === activeIndex
                      ? 'bg-amber-600/15 font-semibold text-amber-400'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                  }`}
                >
                  <span className="min-w-[2rem] rounded bg-white/5 px-1.5 py-0.5 text-center font-mono text-[10px]">
                    {p.label}
                  </span>
                  <span className="truncate">{p.title}</span>
                </button>
              ))}
            </div>
          </aside>

          {/* Right Paper Sheet with Fixed Physical Page Capacity */}
          <section className="space-y-4 lg:col-span-9">
            {/* Page Meta & Capacity Indicator */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#1A1A1A] p-3.5">
              <input
                type="text"
                value={activePage?.title || ''}
                onChange={(e) => {
                  const updated = pages.map((p, idx) =>
                    idx === activeIndex ? { ...p, title: e.target.value } : p
                  );
                  persistPages(updated);
                }}
                className="min-w-[220px] flex-1 rounded-md border border-white/10 bg-[#121212] px-3 py-1.5 text-sm font-semibold text-zinc-100 focus:border-amber-500/60 focus:outline-none"
              />

              <div className="flex items-center gap-3 text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 font-medium ${
                    isOverLimit ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                >
                  {isOverLimit ? (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {currentLines} / {MAX_LINES_PER_PAGE} baris · {plainText.length} / {MAX_CHARS_PER_PAGE} kar
                  </span>
                </span>
              </div>
            </div>

            {/* Overflow Warning Notification Banner */}
            {overflowNotice && (
              <div
                role="alert"
                className="flex flex-col justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="flex items-center gap-2 text-sm font-semibold text-amber-400">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>Teks Melebihi Batas 1 Halaman Buku</span>
                  </p>
                  <p className="text-xs text-zinc-300">
                    Naskah Anda melebihi kapasitas 1 halaman fisik (±{MAX_LINES_PER_PAGE} baris). Apakah ingin otomatis melanjutkan sisa teks ke halaman berikutnya atau menjadikannya Bab Baru?
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleAutoSplit('page')}
                    className="rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-500 cursor-pointer"
                  >
                    Lanjutkan ke Halaman Berikutnya
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAutoSplit('chapter')}
                    className="rounded-md border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/15 cursor-pointer"
                  >
                    Jadikan Bab Baru
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverflowNotice(false)}
                    className="px-2 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}

            {/* Physical Book Sheet (Fixed Height Matching Reference) */}
            <div className={`mx-auto max-w-3xl rounded-lg border border-white/10 p-8 shadow-xl sm:p-12 ${paperBgClass}`}>
              <div className="mb-4 flex items-center justify-between border-b border-current/15 pb-2 text-xs opacity-60">
                <span>{activePage?.title}</span>
                <span className="font-mono">Hal. {activePage?.label}</span>
              </div>

              <textarea
                value={plainEditorValue}
                onChange={(e) => handleContentChange(e.target.value)}
                spellCheck={false}
                placeholder="Mulai menulis atau tempel (paste) cerita Anda di sini. Jika melebihi batas 1 halaman, sistem akan memberi pilihan lanjut ke halaman atau bab baru..."
                className="h-[620px] w-full resize-none bg-transparent font-serif leading-[1.8] outline-none placeholder:opacity-45"
                style={{ fontSize: `${fontSize}px` }}
              />

              <div className="mt-3 text-center font-mono text-[11px] opacity-50">
                — {activePage?.label} —
              </div>
            </div>
          </section>
        </main>
      </div>

      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 rounded-md border border-amber-500/40 bg-[#1A1A1A] px-4 py-2.5 text-xs font-medium text-amber-400 shadow-lg">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

