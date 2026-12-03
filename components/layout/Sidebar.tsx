'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Compass,
  FolderKanban,
  LogIn,
  LogOut,
  PenTool,
  Plus,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const {
    user,
    profile,
    activeBookId,
    openCreateModal,
    openSettingsModal,
    loginWithGoogle,
    logoutGoogle,
  } = useKertasLoka();

  const navItems = [
    { label: 'Halaman Utama', href: '/', icon: Compass },
    { label: 'Welcome Studio', href: '/welcome', icon: Sparkles },
    { label: 'Karya & Buku', href: '/?tab=mine', icon: FolderKanban },
    {
      label: 'Studio Penulisan',
      href: activeBookId ? `/editor?bookId=${encodeURIComponent(activeBookId)}` : '/editor',
      icon: PenTool,
    },
    {
      label: 'Mode Baca 3D',
      href: activeBookId ? `/reader?bookId=${encodeURIComponent(activeBookId)}` : '/reader',
      icon: BookOpen,
    },
  ];

  const isItemActive = (href: string) => {
    const clean = href.split('?')[0];
    if (clean === '/') return pathname === '/' && !href.includes('tab=mine');
    return pathname.startsWith(clean);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/5 bg-[#1A1A1A] transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/5 px-5">
          <Link href="/" className="flex items-center gap-2.5" onClick={onClose}>
            <span className="font-serif text-xl font-bold tracking-wider text-zinc-100">
              KERTASLOKA
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-100 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4">
          <button
            type="button"
            onClick={() => {
              onClose();
              openCreateModal('Novel');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" />
            <span>Buat Buku Baru</span>
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${
                  active
                    ? 'bg-white/10 font-medium text-amber-400'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => {
              onClose();
              openSettingsModal();
            }}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span>Alat &amp; Pengaturan</span>
          </button>
        </nav>

        <div className="border-t border-white/5 p-3">
          {user ? (
            <div className="flex items-center justify-between gap-2 rounded-md bg-[#121212] p-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                {profile.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.photoURL}
                    alt={profile.displayName}
                    className="h-8 w-8 shrink-0 rounded-md object-cover"
                  />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-xs font-bold text-amber-400">
                    {profile.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-zinc-100">
                    {profile.displayName}
                  </p>
                  <p className="truncate text-[11px] text-zinc-500">{profile.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logoutGoogle}
                title="Keluar"
                className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={loginWithGoogle}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-white/15 bg-[#121212] px-3 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-amber-500/40 hover:bg-white/5"
            >
              <LogIn className="h-4 w-4 text-amber-500" />
              <span>Masuk dengan Google</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
