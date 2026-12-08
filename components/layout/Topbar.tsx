'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Menu, Search } from 'lucide-react';
import {
  MetronicBell,
  MetronicCoins,
  MetronicSparkles,
} from '@/components/ui/MetronicIcons';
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
    <header className='sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ink-line bg-ink-surface/90 px-4 backdrop-blur-md sm:px-6'>
      <div className='flex items-center gap-3'>
        <button
          type='button'
          onClick={onOpenMenu}
          className='rounded-md p-2 text-mist-dim hover:bg-white/5 hover:text-mist lg:hidden'
          aria-label='Buka menu'
        >
          <Menu className='h-5 w-5' />
        </button>

        <div className='hidden items-center gap-2 text-xs text-mist-dim sm:flex'>
          <span className='text-mist-faint'>Xianlywrts</span>
          <span>/</span>
          <span className='font-medium text-mist'>{breadcrumb}</span>
        </div>
      </div>

      <div className='flex flex-1 items-center justify-center gap-2 px-2'>
        <div className='relative w-full max-w-sm'>
          <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist-faint' />
          <input
            ref={searchInputRef}
            type='search'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder='Cari judul buku, penulis... (Ctrl+K)'
            className='w-full rounded-full border border-ink-line bg-ink py-1.5 pl-9 pr-3 text-xs text-mist placeholder:text-mist-faint focus:border-gold/50 focus:outline-none sm:text-sm'
          />
        </div>
        <select
          aria-label='Filter genre'
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
          className='hidden rounded-full border border-ink-line bg-ink px-3 py-1.5 text-xs text-mist focus:border-gold/50 focus:outline-none sm:block'
        >
          <option value='Semua Genre'>Semua Genre</option>
          {GENRE_OPTIONS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div className='relative flex items-center gap-2.5 sm:gap-3'>
        <span className='hidden rounded-full border border-ink-line bg-ink px-2.5 py-1 text-xs text-mist-dim md:inline-block'>
          {totalAuthorWords}/{settings.dailyWordGoal} kata
        </span>

        <div
          className='hidden items-center gap-1.5 rounded-full border border-ink-line bg-ink px-2.5 py-1 text-xs text-gold sm:flex'
          title='Koin Penulis'
        >
          <MetronicCoins className='h-4 w-4' />
          <span className='font-medium'>{profile.coins}</span>
        </div>

        <button
          type='button'
          onClick={openChangelogModal}
          className='relative inline-flex items-center gap-1.5 rounded-full border border-ink-line bg-ink px-2.5 py-1.5 text-xs text-mist hover:border-gold/40 hover:text-gold'
          title='Lihat Update Terbaru'
        >
          <MetronicSparkles className='h-4 w-4 text-gold' />
          <span className='hidden md:inline'>Update</span>
          {activeReleases.length > 0 && <span className='h-2 w-2 rounded-full bg-gold' />}
        </button>

        <button
          type='button'
          onClick={() => {
            setNotifOpen((v) => !v);
            if (!notifOpen && unreadCount > 0) markNotificationsRead();
          }}
          className='relative rounded-full p-2 text-mist-dim hover:bg-white/5 hover:text-mist'
          aria-label='Notifikasi'
        >
          <MetronicBell className='h-4 w-4' />
          {unreadCount > 0 && (
            <span className='absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold' />
          )}
        </button>

        {notifOpen && (
          <div className='absolute right-0 top-12 z-50 w-72 rounded-xl border border-ink-line bg-ink-surface p-3 shadow-lift'>
            <div className='mb-2 flex items-center justify-between border-b border-ink-line pb-1.5'>
              <span className='text-xs font-semibold text-mist'>Aktivitas &amp; Notifikasi</span>
              <button
                type='button'
                onClick={() => setNotifOpen(false)}
                className='text-[11px] text-mist-faint hover:text-mist'
              >
                Tutup
              </button>
            </div>
            <div className='max-h-56 space-y-2 overflow-y-auto'>
              {profile.notifications.slice(0, 6).map((n) => (
                <div key={n.id} className='rounded-lg bg-ink p-2 text-xs text-mist-dim'>
                  <p>{n.text}</p>
                  <p className='mt-1 text-[10px] text-mist-faint'>{n.time}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {user && profile.photoURL ? (
          <Link href='/settings?tab=profil' title='Profil & Pengaturan'>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={profile.photoURL}
              alt={profile.displayName}
              className='h-8 w-8 rounded-full border border-ink-line object-cover transition hover:border-gold/50'
            />
          </Link>
        ) : user ? (
          <Link
            href='/settings?tab=profil'
            title='Profil & Pengaturan'
            className='flex h-8 w-8 items-center justify-center rounded-full border border-ink-line bg-gold/15 text-xs font-semibold text-gold hover:bg-gold/25'
          >
            {profile.displayName.slice(0, 2).toUpperCase()}
          </Link>
        ) : (
          <button
            type='button'
            onClick={loginWithGoogle}
            title='Masuk dengan Google'
            className='flex h-8 w-8 items-center justify-center rounded-full border border-ink-line bg-gold/15 text-xs font-semibold text-gold hover:bg-gold/25'
          >
            {profile.displayName.slice(0, 2).toUpperCase()}
          </button>
        )}
      </div>
    </header>
  );
}
