'use client';

import { Bell, Coins, Menu, Search } from 'lucide-react';

interface TopbarProps {
  onOpenSidebar: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function Topbar({
  onOpenSidebar,
  searchQuery,
  onSearchChange,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/5 bg-[#1A1A1A] px-4 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-md border border-white/10 p-2 text-zinc-300 hover:bg-white/5 lg:hidden"
          aria-label="Buka navigasi"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium text-zinc-100">Halaman Utama</span>
          <span className="hidden text-zinc-600 sm:inline">/</span>
          <span className="hidden text-zinc-400 sm:inline">Dashboard</span>
        </div>
      </div>

      <div className="relative hidden max-w-sm flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari judul, penulis, atau genre..."
          className="w-full rounded-md border border-white/10 bg-[#121212] py-1.5 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/60 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden text-xs font-medium text-zinc-400 xl:inline">
          320/1000 kata
        </span>

        <div className="hidden items-center gap-1.5 rounded-md border border-white/5 bg-[#1E1E1E] px-2.5 py-1 text-xs font-medium text-amber-500 sm:flex">
          <Coins className="h-3.5 w-3.5" />
          <span>120</span>
        </div>

        <button
          type="button"
          className="rounded-md p-2 text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-100 cursor-pointer"
          aria-label="Notifikasi"
        >
          <Bell className="h-4 w-4" />
        </button>

        <div
          className="grid h-8 w-8 place-items-center rounded-md border border-white/10 bg-[#1E1E1E] text-xs font-semibold text-amber-500"
          title="Profil Akun"
        >
          RP
        </div>
      </div>
    </header>
  );
}

