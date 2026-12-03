'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, Coins, Menu, Search, Sparkles } from 'lucide-react';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';
import { CHANGELOG_RELEASES, GENRE_OPTIONS, getActiveChangelogInfo } from '@/lib/store';

interface TopbarProps {
  onOpenMenu: () => void;
  breadcrumb?: string;
}

export function Topbar({ onOpenMenu, breadcrumb = 'Dashboard' }: TopbarProps) {
  const {
    user,
    profile,
    settings,
    totalAuthorWords,
    searchQuery,
    setSearchQuery,
    selectedGenre,
    setSelectedGenre,
    loginWithGoogle,
    markNotificationsRead,
    openChangelogModal,
  } = useKertasLoka();

  const [notifOpen, setNotifOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const unreadCount = profile.notifications.filter((n) => !n.read).length;
  const activeReleases = CHANGELOG_RELEASES.filter((r) => getActiveChangelogInfo(r).isActive);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/5 bg-[#1A1A1A]/95 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-md p-2 text-zinc-400 hover:bg-white/5 hover:text-zinc-100 lg:hidden"
          aria-label="Buka menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden items-center gap-2 text-xs text-zinc-400 sm:flex">
          <span className="text-zinc-500">Halaman Utama</span>
          <span>/</span>
          <span className="font-medium text-zinc-100">{breadcrumb}</span>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center gap-2 px-2">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul buku, penulis... (Ctrl+K)"
            className="w-full rounded-md border border-white/10 bg-[#121212] py-1.5 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/50 focus:outline-none sm:text-sm"
          />
        </div>
        <select
          aria-label="Filter genre"
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
          className="hidden rounded-md border border-white/10 bg-[#121212] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-amber-500/50 focus:outline-none sm:block"
        >
          <option value="Semua Genre">Semua Genre</option>
          {GENRE_OPTIONS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div className="relative flex items-center gap-2.5 sm:gap-3">
        <span className="hidden rounded-md border border-white/10 bg-[#121212] px-2.5 py-1 text-xs text-zinc-400 md:inline-block">
          {totalAuthorWords}/{settings.dailyWordGoal} kata
        </span>

        <div
          className="hidden items-center gap-1.5 rounded-md border border-white/10 bg-[#121212] px-2.5 py-1 text-xs text-amber-400 sm:flex"
          title="Koin Penulis"
        >
          <Coins className="h-3.5 w-3.5" />
          <span className="font-medium">{profile.coins}</span>
        </div>

        <button
          type="button"
          onClick={openChangelogModal}
          className="relative inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#121212] px-2.5 py-1.5 text-xs text-zinc-200 hover:border-amber-500/40 hover:text-amber-400"
          title="Lihat Update Terbaru"
        >
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          <span className="hidden md:inline">Update</span>
          {activeReleases.length > 0 && (
            <span className="h-2 w-2 rounded-full bg-amber-500" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setNotifOpen((v) => !v);
            if (!notifOpen && unreadCount > 0) markNotificationsRead();
          }}
          className="relative rounded-md p-2 text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
          aria-label="Notifikasi"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500" />
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-12 z-50 w-72 rounded-md border border-white/10 bg-[#1A1A1A] p-3 shadow-2xl">
            <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
              <span className="text-xs font-semibold text-zinc-200">Aktivitas &amp; Notifikasi</span>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className="text-[11px] text-zinc-500 hover:text-zinc-200"
              >
                Tutup
              </button>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto">
              {profile.notifications.slice(0, 6).map((n) => (
                <div key={n.id} className="rounded-md bg-[#121212] p-2 text-xs text-zinc-300">
                  <p>{n.text}</p>
                  <p className="mt-1 text-[10px] text-zinc-500">{n.time}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {user && profile.photoURL ? (
          <Link href="/settings?tab=profil" title="Profil & Pengaturan">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={profile.photoURL}
              alt={profile.displayName}
              className="h-8 w-8 rounded-md border border-white/10 object-cover transition hover:border-amber-500/50"
            />
          </Link>
        ) : user ? (
          <Link
            href="/settings?tab=profil"
            title="Profil & Pengaturan"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-amber-500/15 text-xs font-semibold text-amber-400 hover:bg-amber-500/25"
          >
            {profile.displayName.slice(0, 2).toUpperCase()}
          </Link>
        ) : (
          <button
            type="button"
            onClick={loginWithGoogle}
            title="Masuk dengan Google"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-amber-500/15 text-xs font-semibold text-amber-400 hover:bg-amber-500/25"
          >
            {profile.displayName.slice(0, 2).toUpperCase()}
          </button>
        )}
      </div>
    </header>
  );
}
