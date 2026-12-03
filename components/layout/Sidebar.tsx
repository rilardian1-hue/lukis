'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  BookOpen,
  BookText,
  Bookmark,
  Brush,
  ChevronDown,
  Compass,
  Edit3,
  Feather,
  FileText,
  FolderOpen,
  Globe2,
  Image as ImageIcon,
  Library,
  LogIn,
  LogOut,
  Palette,
  PanelsTopLeft,
  PenTool,
  Plus,
  Settings,
  SlidersHorizontal,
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
    openStatsModal,
    loginWithGoogle,
    logoutGoogle,
  } = useKertasLoka();

  const [openGroups, setOpenGroups] = useState<{
    books: boolean;
    editor: boolean;
    tools: boolean;
  }>({
    books: true,
    editor: true,
    tools: false,
  });

  const toggleGroup = (key: 'books' | 'editor' | 'tools') => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const editorBase = activeBookId ? `/editor?bookId=${encodeURIComponent(activeBookId)}` : '/editor';
  const editorJoin = activeBookId ? '&' : '?';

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

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2 text-sm">
          <Link
            href="/"
            onClick={onClose}
            className={`flex items-center gap-3 rounded-md px-3 py-2 transition ${
              pathname === '/'
                ? 'bg-white/10 font-medium text-amber-400'
                : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
            }`}
          >
            <Compass className="h-4 w-4 shrink-0" />
            <span>Halaman Utama</span>
          </Link>

          <Link
            href="/welcome"
            onClick={onClose}
            className={`flex items-center gap-3 rounded-md px-3 py-2 transition ${
              pathname.startsWith('/welcome')
                ? 'bg-white/10 font-medium text-amber-400'
                : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
            }`}
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>Welcome Studio</span>
          </Link>

          <div>
            <button
              type="button"
              onClick={() => toggleGroup('books')}
              className="flex w-full items-center justify-between rounded-md px-3 py-2 text-zinc-300 transition hover:bg-white/5"
            >
              <span className="flex items-center gap-3">
                <Library className="h-4 w-4 shrink-0 text-amber-500" />
                <span>Karya &amp; Buku</span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${
                  openGroups.books ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openGroups.books && (
              <div className="mt-0.5 space-y-0.5 pl-6 text-xs">
                {[
                  { label: 'Semua Buku Saya', href: '/?tab=mine', icon: FolderOpen },
                  { label: 'Novel', href: '/?tab=Novel', icon: BookText },
                  { label: 'Light Novel', href: '/?tab=Light+Novel', icon: Feather },
                  { label: 'Manga & Komik', href: '/?tab=Manga', icon: PanelsTopLeft },
                  { label: 'Cerpen', href: '/?tab=Cerpen', icon: FileText },
                  { label: 'Tersimpan', href: '/?tab=bookmarks', icon: Bookmark },
                ].map((sub) => {
                  const SubIcon = sub.icon;
                  return (
                    <Link
                      key={sub.label}
                      href={sub.href}
                      onClick={onClose}
                      className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
                    >
                      <SubIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{sub.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => toggleGroup('editor')}
              className="flex w-full items-center justify-between rounded-md px-3 py-2 text-zinc-300 transition hover:bg-white/5"
            >
              <span className="flex items-center gap-3">
                <PenTool className="h-4 w-4 shrink-0 text-amber-500" />
                <span>Studio Penulisan</span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${
                  openGroups.editor ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openGroups.editor && (
              <div className="mt-0.5 space-y-0.5 pl-6 text-xs">
                {[
                  { label: 'Tulis Halaman', href: `${editorBase}${editorJoin}tab=naskah`, icon: Edit3 },
                  { label: 'Kertas & Gaya', href: `${editorBase}${editorJoin}tab=kertas`, icon: Palette },
                  { label: 'Sampul / Cover Book', href: `${editorBase}${editorJoin}tab=sampul`, icon: ImageIcon },
                  { label: 'Kanvas Gambar & Eraser', href: `${editorBase}${editorJoin}tab=naskah&openCanvas=1`, icon: Brush },
                  { label: 'Tokoh & Dunia', href: `${editorBase}${editorJoin}tab=dunia`, icon: Globe2 },
                ].map((sub) => {
                  const SubIcon = sub.icon;
                  return (
                    <Link
                      key={sub.label}
                      href={sub.href}
                      onClick={onClose}
                      className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
                    >
                      <SubIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{sub.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href={activeBookId ? `/reader?bookId=${encodeURIComponent(activeBookId)}` : '/reader'}
            onClick={onClose}
            className={`flex items-center gap-3 rounded-md px-3 py-2 transition ${
              pathname.startsWith('/reader')
                ? 'bg-white/10 font-medium text-amber-400'
                : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>Mode Baca 3D</span>
          </Link>

          <div>
            <button
              type="button"
              onClick={() => toggleGroup('tools')}
              className="flex w-full items-center justify-between rounded-md px-3 py-2 text-zinc-300 transition hover:bg-white/5"
            >
              <span className="flex items-center gap-3">
                <Settings className="h-4 w-4 shrink-0 text-amber-500" />
                <span>Alat &amp; Pengaturan</span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${
                  openGroups.tools ? 'rotate-180' : ''
                }`}
              />
            </button>
            {openGroups.tools && (
              <div className="mt-0.5 space-y-0.5 pl-6 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openStatsModal();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
                >
                  <Award className="h-3.5 w-3.5 shrink-0" />
                  <span>Statistik &amp; Lencana</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openSettingsModal();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                  <span>Pengaturan &amp; Backup</span>
                </button>
              </div>
            )}
          </div>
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
