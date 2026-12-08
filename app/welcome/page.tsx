'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Feather, Layers, PenTool, Plus, RefreshCw, Sparkles } from 'lucide-react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';
import { DAILY_QUOTES } from '@/lib/store';
import type { BookCategory } from '@/lib/types';

const QUICK_FORMATS: Array<{
  category: BookCategory;
  title: string;
  desc: string;
}> = [
    {
      category: 'Novel',
      title: 'Novel Klasik',
      desc: 'Template lengkap dengan halaman Romawi, Prolog, Bab bernomor, dan Kolofon.',
    },
    {
      category: 'Light Novel',
      title: 'Light Novel',
      desc: 'Ritme bab cepat dengan dukungan catatan karakter dan ilustrasi adegan.',
    },
    {
      category: 'Manga',
      title: 'Manga & Komik',
      desc: 'Tata letak bingkai manga dengan kanvas panel dan dialog berurutan.',
    },
    {
      category: 'Cerpen',
      title: 'Cerita Pendek',
      desc: 'Struktur ringkas untuk kisah satu duduk dengan fokus penuh pada prosa.',
    },
  ];

export default function WelcomeStudioPage() {
  const { books, user, openCreateModal, setActiveBookId } = useKertasLoka();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const recentDrafts = books
    .filter((b) => b.isMine || (user && b.ownerUid === user.uid))
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-[#121212] text-zinc-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar onOpenMenu={() => setSidebarOpen(true)} breadcrumb="Welcome Studio" />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          <section className="grid items-center gap-10 border-b border-white/5 pb-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-1 text-xs font-medium text-amber-500">
                <Sparkles className="h-3.5 w-3.5" />
                Welcome Studio Xianlywrts
              </span>

              <h1 className="mt-4 font-serif text-3xl font-semibold leading-tight text-zinc-100 sm:text-4xl">
                Meja Kerja Sastra untuk Merangkai Dunia Cerita Anda
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
                Pilih format karya untuk memulai naskah baru dengan struktur buku otomatis,
                atau lanjutkan draf terakhir Anda langsung ke Studio Penulisan.
              </p>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-md border border-white/10 bg-[#1A1A1A] px-3.5 py-2.5 text-xs italic text-zinc-300">
                <span>&ldquo;{DAILY_QUOTES[quoteIdx % DAILY_QUOTES.length]}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => setQuoteIdx((i) => i + 1)}
                  className="shrink-0 rounded p-1 text-zinc-400 hover:bg-white/5 hover:text-amber-400"
                  title="Kutipan Motivasi Lainnya"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openCreateModal('Novel')}
                  className="inline-flex items-center gap-2 rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400"
                >
                  <Plus className="h-4 w-4" />
                  Buat Buku Baru
                </button>
                <Link
                  href="/editor"
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 px-5 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/5"
                >
                  <PenTool className="h-4 w-4 text-amber-500" />
                  Buka Studio Penulisan
                </Link>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="relative flex h-64 w-52 flex-col justify-between rounded-lg border border-gold/30 bg-[#161F30] p-5 shadow-2xl">
                <div className="flex items-center justify-between text-xs text-gold/90">
                  <span>EDISI STUDIO</span>
                  <Feather className="h-4 w-4" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo.png"
                    alt="Logo Xianlywrts"
                    className="h-6 w-6 rounded bg-white object-contain p-0.5"
                  />
                </div>
                <div>
                  <p className="font-serif text-xl font-semibold text-zinc-100">
                    Lembar Pertama
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    22 baris per halaman · Simulasi buku 3D
                  </p>
                </div>
                <div className="border-t border-white/10 pt-3 text-[11px] text-zinc-500">
                  XIANLYWRTS EDITORIAL
                </div>
              </div>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="font-serif text-xl font-semibold text-zinc-100">
              Mulai Cepat Berdasarkan Format
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {QUICK_FORMATS.map((fmt) => (
                <button
                  key={fmt.category}
                  type="button"
                  onClick={() => openCreateModal(fmt.category)}
                  className="flex flex-col justify-between rounded-lg border border-white/5 bg-[#1E1E1E] p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-500/40"
                >
                  <div>
                    <div className="mb-3 inline-flex rounded-md bg-amber-500/10 p-2 text-amber-500">
                      <Layers className="h-4 w-4" />
                    </div>
                    <h3 className="font-serif text-base font-semibold text-zinc-100">
                      {fmt.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {fmt.desc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-amber-500">
                    Buat {fmt.category}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-zinc-100">
                Lanjutkan Draf &amp; Karya Anda
              </h2>
              <Link href="/?tab=mine" className="text-xs text-amber-500 hover:text-amber-400">
                Lihat Semua
              </Link>
            </div>

            {recentDrafts.length === 0 ? (
              <div className="mt-4 rounded-lg border border-white/5 bg-[#1A1A1A] p-6 text-xs text-zinc-400">
                Belum ada draf pribadi. Klik salah satu format di atas untuk memulai buku pertama Anda.
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {recentDrafts.map((book) => (
                  <div
                    key={book.id}
                    className="flex items-center justify-between gap-4 rounded-lg border border-white/5 bg-[#1E1E1E] p-4"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-amber-500">
                        {book.category} · {book.published ? 'Terbit' : 'Draf'}
                      </p>
                      <h3 className="mt-0.5 truncate font-serif text-base font-semibold text-zinc-100">
                        {book.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {book.pages?.length || book.pagesCount} halaman
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/reader?bookId=${encodeURIComponent(book.id)}`}
                        onClick={() => setActiveBookId(book.id)}
                        className="rounded-md border border-white/15 p-2 text-zinc-300 hover:bg-white/5"
                        title="Baca 3D"
                      >
                        <BookOpen className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/editor?bookId=${encodeURIComponent(book.id)}`}
                        onClick={() => setActiveBookId(book.id)}
                        className="rounded-md bg-amber-500 px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
                      >
                        Tulis
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

