'use client';

import Link from 'next/link';
import {
  BookOpen,
  Compass,
  Library,
  PenTool,
  Plus,
  Settings,
  Sparkles,
  LogOut,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeMenu?: string;
  onSelectMenu?: (key: string) => void;
}

const NAV_ITEMS = [
  { key: 'home', label: 'Halaman Utama', icon: Compass, href: '/' },
  { key: 'welcome', label: 'Welcome Studio', icon: Sparkles, href: '/' },
  { key: 'library', label: 'Karya & Buku', icon: Library, href: '/' },
  { key: 'editor', label: 'Studio Penulisan', icon: PenTool, href: '/editor' },
  { key: 'reader', label: 'Mode Baca 3D', icon: BookOpen, href: '/reader' },
  { key: 'settings', label: 'Alat & Pengaturan', icon: Settings, href: '/' },
];

export default function Sidebar({
  isOpen,
  onClose,
  activeMenu = 'home',
  onSelectMenu,
}: SidebarProps) {
  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/5 bg-[#1A1A1A] transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Navigasi Utama"
      >
        <div className="flex items-center justify-between px-5 py-5">
          <span className="font-serif text-xl font-bold tracking-wider text-zinc-100">
            KERTAS<span className="text-amber-500">LOKA</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-100 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-4 pb-5">
          <Link
            href="/editor"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-amber-600 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-500 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" />
            <span>Buat Buku Baru</span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.key;
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={() => {
                  onSelectMenu?.(item.key);
                  onClose();
                }}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white/10 text-amber-500'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/5 p-3">
          <div className="flex items-center justify-between gap-2 rounded-md border border-white/5 bg-[#1E1E1E] p-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-amber-600/20 text-xs font-bold text-amber-500">
                RP
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-zinc-100">Raka Pratama</p>
                <p className="truncate text-[11px] text-zinc-400">raka@kertasloka.id</p>
              </div>
            </div>
            <button
              type="button"
              className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-100 cursor-pointer"
              title="Keluar"
              aria-label="Keluar"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

