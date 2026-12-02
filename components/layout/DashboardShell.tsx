'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import BookCard from '@/components/ui/BookCard';
import type { Book } from '@/lib/types';

const TABS = [
  'Semua Karya',
  'Buku Saya',
  'Novel',
  'Light Novel',
  'Manga',
  'Cerpen',
] as const;

type TabType = (typeof TABS)[number];
type SortType = 'newest' | 'popular' | 'rating';

export default function DashboardShell({ initialBooks }: { initialBooks: Book[] }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('home');
  const [activeTab, setActiveTab] = useState<TabType>('Semua Karya');
  const [sortBy, setSortBy] = useState<SortType>('newest');
  const [searchQuery, setSearchQuery] = useState('');

  const totalViews = useMemo(
    () => initialBooks.reduce((acc, b) => acc + b.views, 0),
    [initialBooks]
  );

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = initialBooks.filter((book) => {
      if (activeTab === 'Buku Saya' && book.ownerUid !== 'editorial-1') return false;
      if (
        ['Novel', 'Light Novel', 'Manga', 'Cerpen'].includes(activeTab) &&
        book.category !== activeTab
      ) {
        return false;
      }
      if (q) {
        const hay = `${book.title} ${book.author} ${book.genre} ${book.synopsis}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'popular') {
      return [...list].sort((a, b) => b.views - a.views);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return [...list].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [initialBooks, activeTab, sortBy, searchQuery]);

  return (
    <div className="flex min-h-screen bg-[#121212]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeMenu={activeMenu}
        onSelectMenu={setActiveMenu}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenSidebar={() => setSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-10 px-4 py-8 lg:px-8 lg:py-10">
          <section className="space-y-5 border-b border-white/5 pb-9">
            <span className="inline-block rounded-md border border-amber-500/30 px-2.5 py-1 text-xs font-medium text-amber-500">
              Platform Menulis &amp; Membaca 3D
            </span>

            <h1 className="max-w-3xl font-serif text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl lg:text-5xl lg:leading-[1.15]">
              Tulis Novel, Light Novel, Manga &amp; Cerpen Seperti Buku Nyata
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Rancang sampul karya Anda, susun naskah dengan tipografi editorial yang nyaman, dan terbitkan ke perpustakaan pembaca dengan animasi halaman fisik 3D.
            </p>

            <p className="text-xs font-medium text-zinc-400">
              {initialBooks.length} Karya Terbit · {totalViews.toLocaleString('id-ID')} Total Dibaca · 4 Format Karya
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/editor"
                className="rounded-md bg-amber-600 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-500 cursor-pointer"
              >
                Buat Cerita Baru
              </Link>
              <Link
                href="/reader"
                className="rounded-md border border-white/20 px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-white/40 hover:bg-white/5 cursor-pointer"
              >
                Mode Baca 3D
              </Link>
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex flex-col justify-between gap-4 border-b border-white/5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-6 overflow-x-auto">
                {TABS.map((tab) => {
                  const active = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`whitespace-nowrap border-b-2 pb-3 text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-amber-500 text-amber-500'
                          : 'border-transparent text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              <div className="pb-2 sm:pb-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortType)}
                  aria-label="Urutkan karya"
                  className="rounded-md border border-white/10 bg-[#1A1A1A] px-3 py-1.5 text-xs font-medium text-zinc-200 focus:border-amber-500/60 focus:outline-none"
                >
                  <option value="newest">Terbaru</option>
                  <option value="popular">Terbanyak Dibaca</option>
                  <option value="rating">Rating Tertinggi</option>
                </select>
              </div>
            </div>

            {filteredBooks.length === 0 ? (
              <div className="rounded-lg border border-white/5 bg-[#1A1A1A] p-12 text-center text-sm text-zinc-400">
                Tidak ada karya yang sesuai dengan pencarian Anda.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {filteredBooks.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

