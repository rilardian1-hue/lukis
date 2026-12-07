'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Flame, Plus, Sparkles } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { BookCard } from '@/components/ui/BookCard';
import { useKertasLoka, type DashboardTab } from '@/components/providers/KertasLokaProvider';
import { GENRE_OPTIONS } from '@/lib/store';
import type { Book } from '@/lib/types';

type SortOption = 'populer' | 'terbaru' | 'views' | 'rating';

const FILTER_TABS: DashboardTab[] = [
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
  const railRef = useRef<HTMLDivElement | null>(null);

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
      if (activeTab !== 'Buku Saya' && activeTab !== 'Tersimpan' && !b.published && !isMine) return false;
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

  const published = useMemo(() => books.filter((b) => b.published), [books]);
  const heroBook = useMemo(
    () =>
      [...published].sort((a, b) => b.views + b.likes * 5 - (a.views + a.likes * 5))[0] ||
      books[0] ||
      null,
    [books, published]
  );
  const latest = useMemo(
    () =>
      [...books]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 12),
    [books]
  );
  const ranked = useMemo(
    () => [...published].sort((a, b) => b.views + b.likes * 5 - (a.views + a.likes * 5)).slice(0, 7),
    [published]
  );
  const totalViews = books.reduce((s, b) => s + (b.views || 0), 0);

  const scrollRail = (dir: number) => {
    railRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' });
  };

  return (
    <div className='min-h-screen bg-ink text-mist'>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className='flex min-h-screen flex-col lg:pl-64'>
        <Topbar onOpenMenu={() => setSidebarOpen(true)} breadcrumb='Jelajahi' />

        <main className='mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8'>
          {heroBook && (
            <section className='animate-fade-in-up mb-10 grid items-center gap-8 border-b border-ink-line pb-10 md:grid-cols-[1.1fr_0.9fr]'>
              <div>
                <span className='text-[11px] font-medium uppercase tracking-[0.2em] text-gold'>
                  Karya Unggulan
                </span>
                <h1 className='mt-3 font-serif text-4xl font-bold leading-[1.1] text-mist sm:text-5xl'>
                  {heroBook.title}
                </h1>
                <p className='mt-3 text-sm text-mist-dim'>
                  oleh {heroBook.author} · {heroBook.category} · {heroBook.genre}
                </p>
                <p className='mt-4 max-w-xl text-sm leading-relaxed text-mist-dim'>
                  {heroBook.synopsis}
                </p>
                <div className='mt-6 flex flex-wrap items-center gap-3'>
                  <Link
                    href={`/reader?bookId=${encodeURIComponent(heroBook.id)}`}
                    className='inline-flex items-center gap-2 rounded-[3px] bg-gold px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-gold-soft'
                  >
                    Baca Sekarang <ChevronRight className='h-4 w-4' />
                  </Link>
                  <button
                    type='button'
                    onClick={() => openCreateModal('Novel')}
                    className='inline-flex items-center gap-2 rounded-[3px] border border-ink-line px-5 py-2.5 text-sm font-medium text-mist transition hover:border-gold/50'
                  >
                    <Plus className='h-4 w-4' /> Buat Cerita Baru
                  </button>
                </div>
              </div>
              <div className='flex justify-center md:justify-end'>
                <div className='aspect-[2/3] w-48 overflow-hidden rounded-[3px] sm:w-60'>
                  {heroBook.coverImage ? (
                    <img
                      src={heroBook.coverImage}
                      alt={heroBook.title}
                      className='h-full w-full object-cover'
                    />
                  ) : (
                    <div
                      className='flex h-full w-full flex-col justify-between p-4'
                      style={{ backgroundColor: heroBook.coverColor || 'rgb(var(--surface-2))' }}
                    >
                      <span className='text-[10px] uppercase tracking-widest text-white/70'>
                        {heroBook.category}
                      </span>
                      <div className='text-white'>
                        <p className='font-serif text-2xl font-bold leading-tight'>{heroBook.title}</p>
                        <p className='mt-1 text-xs text-white/80'>{heroBook.author}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          <section className='mb-6 flex items-center gap-2 overflow-x-auto pb-1'>
            {['Semua Genre', ...GENRE_OPTIONS].map((g) => {
              const active = selectedGenre === g;
              return (
                <button
                  key={g}
                  type='button'
                  onClick={() => setSelectedGenre(g)}
                  className={`whitespace-nowrap border-b-2 pb-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-gold text-gold'
                      : 'border-transparent text-mist-dim hover:text-mist'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </section>

          <div className='grid gap-8 xl:grid-cols-[1fr_320px]'>
            <div className='min-w-0'>
              <section className='mb-8'>
                <div className='mb-3 flex items-center justify-between'>
                  <h2 className='flex items-center gap-2 font-serif text-lg font-semibold text-mist'>
                    <Flame className='h-4 w-4 text-gold' /> Rilis Terbaru
                  </h2>
                  <div className='flex items-center gap-1.5'>
                    <button
                      type='button'
                      onClick={() => scrollRail(-1)}
                      className='rounded-md border border-ink-line p-1.5 text-mist-dim hover:text-gold'
                      aria-label='Sebelumnya'
                    >
                      <ChevronLeft className='h-4 w-4' />
                    </button>
                    <button
                      type='button'
                      onClick={() => scrollRail(1)}
                      className='rounded-md border border-ink-line p-1.5 text-mist-dim hover:text-gold'
                      aria-label='Berikutnya'
                    >
                      <ChevronRight className='h-4 w-4' />
                    </button>
                  </div>
                </div>
                <div
                  ref={railRef}
                  className='flex gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
                >
                  {latest.map((b) => (
                    <div key={b.id} className='w-[190px] shrink-0 sm:w-[210px]'>
                      <BookCard book={b} />
                    </div>
                  ))}
                </div>
              </section>

              <section className='mb-5 flex flex-col justify-between gap-3 border-b border-ink-line pb-3 sm:flex-row sm:items-center'>
                <div className='flex items-center gap-5 overflow-x-auto'>
                  {FILTER_TABS.map((tab) => {
                    const active = activeTab === tab;
                    return (
                      <button
                        key={tab}
                        type='button'
                        onClick={() => setActiveTab(tab)}
                        className={`whitespace-nowrap border-b-2 pb-2 text-sm transition ${
                          active
                            ? 'border-gold font-medium text-gold'
                            : 'border-transparent text-mist-dim hover:text-mist'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
                <div className='flex flex-wrap items-center gap-2 self-end sm:self-auto'>
                  <select
                    aria-label='Filter status terbit'
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
                    className='rounded-lg border border-ink-line bg-ink-surface px-2.5 py-1.5 text-xs text-mist focus:border-gold/50 focus:outline-none'
                  >
                    <option value='all'>Semua Status</option>
                    <option value='published'>Terbit</option>
                    <option value='draft'>Draf</option>
                  </select>
                  <select
                    aria-label='Urutkan'
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className='rounded-lg border border-ink-line bg-ink-surface px-2.5 py-1.5 text-xs text-mist focus:border-gold/50 focus:outline-none'
                  >
                    <option value='populer'>Terpopuler</option>
                    <option value='terbaru'>Terbaru</option>
                    <option value='views'>Terbanyak Dibaca</option>
                    <option value='rating'>Rating Tertinggi</option>
                  </select>
                </div>
              </section>

              {filteredBooks.length === 0 ? (
                <div className='rounded-xl2 border border-ink-line bg-ink-surface p-10 text-center'>
                  <p className='font-serif text-lg text-mist'>Belum ada karya di kategori ini</p>
                  <p className='mt-1 text-xs text-mist-dim'>
                    Mulai tulis cerita baru atau ubah kata kunci pencarian.
                  </p>
                  <button
                    type='button'
                    onClick={() => openCreateModal('Novel')}
                    className='mt-4 rounded-lg bg-gold px-4 py-2 text-xs font-semibold text-ink hover:bg-gold-soft'
                  >
                    Buat Cerita Baru
                  </button>
                </div>
              ) : (
                <section className='grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4'>
                  {filteredBooks.map((book, i) => (
                    <div key={book.id} className={i === 0 ? 'col-span-2' : ''}>
                      <BookCard book={book} featured={i === 0} />
                    </div>
                  ))}
                </section>
              )}
            </div>

            <aside className='min-w-0'>
              <div className='xl:sticky xl:top-20'>
                <h2 className='mb-3 flex items-center gap-2 font-serif text-base font-semibold text-mist'>
                  <Flame className='h-4 w-4 text-gold' /> Peringkat Mingguan
                </h2>
                <ol className='border-t border-ink-line'>
                  {ranked.map((b, i) => (
                    <li key={b.id} className='border-b border-dotted border-ink-line'>
                      <Link
                        href={`/reader?bookId=${encodeURIComponent(b.id)}`}
                        className='group flex items-baseline gap-3 py-2.5'
                      >
                        <span className='w-7 shrink-0 font-serif text-2xl font-bold leading-none text-mist-faint'>
                          {i + 1}
                        </span>
                        <span className='min-w-0 flex-1'>
                          <span className='block truncate font-serif text-sm font-medium text-mist transition-colors group-hover:text-gold'>
                            {b.title}
                          </span>
                          <span className='block truncate text-[11px] text-mist-dim'>{b.author}</span>
                        </span>
                        <span className='shrink-0 text-[11px] text-mist-faint'>
                          {b.views.toLocaleString('id-ID')}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
                {ranked.length === 0 && (
                  <p className='text-xs text-mist-dim'>Belum ada karya terbit.</p>
                )}
                <div className='mt-4 text-[11px] text-mist-faint'>
                  {published.length} Karya Terbit · {totalViews.toLocaleString('id-ID')} Total Dibaca
                </div>
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
