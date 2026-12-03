'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Flame } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { BookCard } from '@/components/ui/BookCard';
import { useKertasLoka, type DashboardTab } from '@/components/providers/KertasLokaProvider';
import { GENRE_OPTIONS } from '@/lib/store';
import type { Book } from '@/lib/types';

type FilterTab = DashboardTab;

type SortOption = 'populer' | 'terbaru' | 'views' | 'rating';

const FILTER_TABS: FilterTab[] = [
  'Semua Karya',
  'Buku Saya',
  'Tersimpan',
  'Novel',
  'Light Novel',
  'Manga',
  'Cerpen',
];

interface DashboardShellProps {
  initialBooks?: Book[];
}

export function DashboardShell({ initialBooks = [] }: DashboardShellProps) {
  const {
    books: contextBooks,
    searchQuery,
    selectedGenre,
    setSelectedGenre,
    openCreateModal,
    profile,
    user,
    dashboardTab: activeTab,
    setDashboardTab: setActiveTab,
  } = useKertasLoka();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('populer');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'mine') setActiveTab('Buku Saya');
    else if (tab === 'bookmarks') setActiveTab('Tersimpan');
    else if (tab === 'Novel' || tab === 'Light Novel' || tab === 'Manga' || tab === 'Cerpen') {
      setActiveTab(tab);
    }
  }, [setActiveTab]);

  const books = contextBooks.length > 0 ? contextBooks : initialBooks;

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = books.filter((b) => {
      const isMine = Boolean(b.isMine || (user && b.ownerUid === user.uid));
      const isSaved = profile.bookmarkedBookIds.includes(b.id);

      if (activeTab === 'Buku Saya' && !isMine) return false;
      if (activeTab === 'Tersimpan' && !isSaved) return false;
      if (
        activeTab !== 'Semua Karya' &&
        activeTab !== 'Buku Saya' &&
        activeTab !== 'Tersimpan' &&
        b.category !== activeTab
      ) {
        return false;
      }

      if (activeTab !== 'Buku Saya' && activeTab !== 'Tersimpan' && !b.published && !isMine) {
        return false;
      }

      if (statusFilter === 'published' && !b.published) return false;
      if (statusFilter === 'draft' && b.published) return false;

      if (selectedGenre !== 'Semua Genre') {
        const gLower = selectedGenre.toLowerCase();
        const inGenre = (b.genre || '').toLowerCase().includes(gLower);
        const inTags = Array.isArray(b.tags) && b.tags.some((t) => t.toLowerCase().includes(gLower));
        if (!inGenre && !inTags) return false;
      }

      if (!q) return true;
      const hay = `${b.title} ${b.author} ${b.genre} ${b.category} ${b.synopsis}`.toLowerCase();
      return hay.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'populer') return b.likes - a.likes;
      if (sortBy === 'views') return b.views - a.views;
      if (sortBy === 'rating') return b.rating - a.rating;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [activeTab, books, profile.bookmarkedBookIds, searchQuery, selectedGenre, sortBy, statusFilter, user]);

  const totalPublished = books.filter((b) => b.published).length;
  const totalViews = books.reduce((sum, b) => sum + (b.views || 0), 0);
  const trendingBooks = useMemo(
    () =>
      [...books]
        .filter((b) => b.published)
        .sort((a, b) => b.views + b.likes * 5 - (a.views + a.likes * 5))
        .slice(0, 3),
    [books]
  );

  return (
    <div className="min-h-screen bg-[#121212] text-zinc-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar onOpenMenu={() => setSidebarOpen(true)} breadcrumb="Dashboard" />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <section className="mb-10 border-b border-white/5 pb-10">
            <span className="inline-block rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-1 text-xs font-medium text-amber-500">
              Platform Menulis &amp; Membaca 3D
            </span>

            <h1 className="mt-4 max-w-3xl font-serif text-3xl font-semibold leading-tight tracking-tight text-zinc-100 sm:text-4xl lg:text-[42px]">
              Tulis Novel, Light Novel, Manga &amp; Cerpen Seperti Buku Nyata
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Studio editorial untuk merangkai naskah, menata tata letak kertas klasik, dan
              membaca karya dalam simulasi buku tiga dimensi yang autentik.
            </p>

            <p className="mt-5 text-xs font-medium tracking-wide text-zinc-400">
              {totalPublished} Karya Terbit · {totalViews.toLocaleString('id-ID')} Total Dibaca · 4 Format Karya
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openCreateModal('Novel')}
                className="rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
              >
                Buat Cerita Baru
              </button>
              <Link
                href="/welcome"
                className="rounded-md border border-white/20 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/40 hover:bg-white/5"
              >
                Masuk Welcome Studio
              </Link>
            </div>
          </section>

          {trendingBooks.length > 0 && (
            <section className="mb-8">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500">
                <Flame className="h-4 w-4" />
                <span>Peringkat Karya Populer (Top Trending)</span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {trendingBooks.map((tb, idx) => (
                  <Link
                    key={tb.id}
                    href={`/reader?bookId=${encodeURIComponent(tb.id)}`}
                    className="flex items-center gap-3 rounded-lg border border-white/5 bg-[#1A1A1A] p-3 transition hover:border-amber-500/35"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-amber-500/15 font-serif text-sm font-bold text-amber-400">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-sm font-semibold text-zinc-100">
                        {tb.title}
                      </p>
                      <p className="truncate text-[11px] text-zinc-400">
                        {tb.author} · {tb.views.toLocaleString('id-ID')} dibaca · {tb.likes} suka
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="mb-6 flex flex-col justify-between gap-4 border-b border-white/5 pb-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-5 overflow-x-auto pb-1 sm:pb-0">
              {FILTER_TABS.map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`whitespace-nowrap border-b-2 pb-2 text-sm transition ${
                      active
                        ? 'border-amber-500 font-medium text-amber-400'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
              <select
                aria-label="Pilih genre karya"
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="rounded-md border border-white/10 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500/50 focus:outline-none sm:hidden"
              >
                <option value="Semua Genre">Semua Genre</option>
                {GENRE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter status terbit"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
                className="rounded-md border border-white/10 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500/50 focus:outline-none"
              >
                <option value="all">Semua Status</option>
                <option value="published">Terbit</option>
                <option value="draft">Draf</option>
              </select>
              <label htmlFor="sort-books" className="text-xs text-zinc-500">
                Urutkan:
              </label>
              <select
                id="sort-books"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-md border border-white/10 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500/50 focus:outline-none"
              >
                <option value="populer">Terpopuler</option>
                <option value="terbaru">Terbaru</option>
                <option value="views">Terbanyak Dibaca</option>
                <option value="rating">Rating Tertinggi</option>
              </select>
            </div>
          </section>

          {filteredBooks.length === 0 ? (
            <div className="rounded-lg border border-white/5 bg-[#1A1A1A] p-10 text-center">
              <p className="font-serif text-lg text-zinc-200">
                Belum ada karya di kategori ini
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Mulai tulis cerita baru atau ubah kata kunci pencarian Anda.
              </p>
              <button
                type="button"
                onClick={() => openCreateModal('Novel')}
                className="mt-4 rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
              >
                Buat Cerita Baru
              </button>
            </div>
          ) : (
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
