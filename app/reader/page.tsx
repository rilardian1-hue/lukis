'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight, Edit3 } from 'lucide-react';

interface ReaderPageItem {
  id: string;
  label: string;
  title: string;
  content: string;
}

const DEFAULT_PAGES: ReaderPageItem[] = [
  {
    id: 'p_1',
    label: 'I',
    title: 'Halaman Judul Dalam',
    content: '<p>Kronik Langit Kertas — Karya Raka Pratama</p>',
  },
  {
    id: 'p_2',
    label: 'II',
    title: 'Persembahan & Epigraf',
    content:
      '<p><i>Untuk siapa pun yang pernah melewati musim dingin yang panjang, dan akhirnya menemukan tempat untuk pulang.</i></p>',
  },
  {
    id: 'p_3',
    label: 'III',
    title: 'Kata Pengantar',
    content:
      '<p>Di balik tembok marmer hitam Kerajaan Valdris, hidup tidak pernah diukur dari seberapa besar harapan yang kau simpan, melainkan dari seberapa rapi kau menyembunyikan rahasiamu.</p>',
  },
  {
    id: 'p_4',
    label: '1',
    title: 'Bab 1 — Awal Perjalanan',
    content:
      '<p>Sepuluh tahun sebelum malam-malam tenang di lembah itu ada, hujan salju turun tanpa suara di pinggiran selatan Valdris.</p>',
  },
];

const STORAGE_KEY = 'kertasloka_next_editor_pages_v1';

export default function ReaderPage() {
  const [pages, setPages] = useState<ReaderPageItem[]>(DEFAULT_PAGES);
  const [spreadIndex, setSpreadIndex] = useState(0);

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

  const maxSpread = Math.max(0, Math.ceil(pages.length / 2) - 1);
  const leftPage = pages[spreadIndex * 2] || null;
  const rightPage = pages[spreadIndex * 2 + 1] || null;

  const renderBody = (html: string) =>
    html
      .replace(/<\/p>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .trim();

  return (
    <div className="min-h-screen bg-[#121212] text-zinc-100 flex flex-col">
      <header className="flex h-16 items-center justify-between border-b border-white/5 bg-[#1A1A1A] px-4 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali</span>
          </Link>
          <span className="font-serif text-base font-semibold">Mode Baca 3D</span>
        </div>

        <Link
          href="/editor"
          className="inline-flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-500"
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>Edit Naskah</span>
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-6 p-4 lg:p-8">
        {/* Fixed Physical Book Spread (Matching Reference Proportions) */}
        <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-white/10 bg-[#fbf5e6] text-[#2c2219] shadow-2xl md:grid-cols-2">
          {/* Left Page */}
          <article className="flex h-[700px] flex-col justify-between border-b border-black/10 p-8 md:border-b-0 md:border-r md:p-10">
            {leftPage ? (
              <>
                <div>
                  <div className="mb-5 flex items-center justify-between border-b border-black/10 pb-2 text-xs opacity-60">
                    <span>{leftPage.title}</span>
                    <span className="font-mono">Hal. {leftPage.label}</span>
                  </div>
                  <div className="h-[540px] overflow-y-auto whitespace-pre-line font-serif text-[16px] leading-[1.85]">
                    {renderBody(leftPage.content)}
                  </div>
                </div>
                <p className="text-center font-mono text-[11px] opacity-50">— {leftPage.label} —</p>
              </>
            ) : (
              <div className="grid h-full place-items-center text-xs opacity-40">Halaman Kosong</div>
            )}
          </article>

          {/* Right Page */}
          <article className="flex h-[700px] flex-col justify-between p-8 md:p-10">
            {rightPage ? (
              <>
                <div>
                  <div className="mb-5 flex items-center justify-between border-b border-black/10 pb-2 text-xs opacity-60">
                    <span>{rightPage.title}</span>
                    <span className="font-mono">Hal. {rightPage.label}</span>
                  </div>
                  <div className="h-[540px] overflow-y-auto whitespace-pre-line font-serif text-[16px] leading-[1.85]">
                    {renderBody(rightPage.content)}
                  </div>
                </div>
                <p className="text-center font-mono text-[11px] opacity-50">— {rightPage.label} —</p>
              </>
            ) : (
              <div className="grid h-full place-items-center text-xs opacity-40">Akhir Buku</div>
            )}
          </article>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#1A1A1A] p-3">
          <button
            type="button"
            disabled={spreadIndex <= 0}
            onClick={() => setSpreadIndex((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-200 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Sebelumnya</span>
          </button>

          <span className="font-mono text-xs text-zinc-400">
            Spread {spreadIndex + 1} / {maxSpread + 1}
          </span>

          <button
            type="button"
            disabled={spreadIndex >= maxSpread}
            onClick={() => setSpreadIndex((s) => Math.min(maxSpread, s + 1))}
            className="inline-flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-zinc-950 disabled:opacity-40 cursor-pointer"
          >
            <span>Berikutnya</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}

