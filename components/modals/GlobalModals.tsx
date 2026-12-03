'use client';

import React, { useEffect, useState } from 'react';
import { Award, BookPlus, Check, Download, Settings2, Sparkles, Upload, X } from 'lucide-react';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';
import {
  CHANGELOG_RELEASES,
  COVER_GRADIENTS,
  getActiveChangelogInfo,
  getUserLevelInfo,
} from '@/lib/store';
import type { BookCategory } from '@/lib/types';

export function GlobalModals() {
  const {
    isCreateModalOpen,
    closeCreateModal,
    defaultCreateCategory,
    createBook,
    isSettingsModalOpen,
    closeSettingsModal,
    isStatsModalOpen,
    closeStatsModal,
    isChangelogModalOpen,
    closeChangelogModal,
    settings,
    updateSettings,
    exportLibraryJson,
    importLibraryJson,
    profile,
    updateProfile,
    books,
    totalAuthorWords,
    toastMessage,
  } = useKertasLoka();
  const levelInfo = getUserLevelInfo(profile.xp);
  const readingHistory: Array<{ id: string; title: string; author: string; at: string }> =
    typeof window !== 'undefined' && isStatsModalOpen
      ? (() => {
          try {
            return JSON.parse(localStorage.getItem('kertasloka_reading_history_v2') || '[]');
          } catch {
            return [];
          }
        })()
      : [];

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState(profile.penName || 'Penulis');
  const [category, setCategory] = useState<BookCategory>(defaultCreateCategory);
  const [genre, setGenre] = useState('Fantasi');
  const [synopsis, setSynopsis] = useState('');
  const [selectedGrad, setSelectedGrad] = useState<string>(COVER_GRADIENTS[0].css);
  const [selectedColor, setSelectedColor] = useState<string>(COVER_GRADIENTS[0].hex);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setCategory(defaultCreateCategory);
  }, [defaultCreateCategory, isCreateModalOpen]);

  useEffect(() => {
    if (profile.displayName && profile.displayName !== 'Tamu Penulis') {
      setAuthor(profile.penName || profile.displayName);
    }
  }, [profile.displayName, profile.penName]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || submitting) return;
    setSubmitting(true);
    try {
      await createBook({
        title: title.trim(),
        author: author.trim() || 'Penulis',
        category,
        genre: genre.trim() || 'Fantasi',
        synopsis: synopsis.trim() || 'Kisah baru yang ditulis di KertasLoka.',
        coverGradient: selectedGrad,
        coverColor: selectedColor,
      });
      setTitle('');
      setSynopsis('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importLibraryJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <>
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-lg border border-white/10 bg-[#1A1A1A] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-amber-500">
                <BookPlus className="h-5 w-5" />
                <h2 className="font-serif text-xl font-semibold text-zinc-100">
                  Buat Buku Baru
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCreateModal}
                className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Judul Karya *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Kronik Hujan di Kota Kertas"
                  className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Nama Penulis
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500/60 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-400">
                    Format Karya
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as BookCategory)}
                    className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500/60 focus:outline-none"
                  >
                    <option value="Novel">Novel</option>
                    <option value="Light Novel">Light Novel</option>
                    <option value="Manga">Manga</option>
                    <option value="Cerpen">Cerpen</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Genre
                </label>
                <input
                  type="text"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  placeholder="Fantasi, Misteri, Drama, Aksi..."
                  className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">
                  Sinopsis Singkat
                </label>
                <textarea
                  rows={3}
                  value={synopsis}
                  onChange={(e) => setSynopsis(e.target.value)}
                  placeholder="Ringkasan premis cerita Anda..."
                  className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                  Tema Sampul Awal
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {COVER_GRADIENTS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setSelectedGrad(g.css);
                        setSelectedColor(g.hex);
                      }}
                      title={g.label}
                      className={`h-9 rounded-md border transition ${
                        selectedGrad === g.css
                          ? 'border-amber-400 ring-2 ring-amber-500/40'
                          : 'border-white/15 opacity-80 hover:opacity-100'
                      }`}
                      style={{ background: g.css }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="rounded-md border border-white/15 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || !title.trim()}
                  className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
                >
                  <Check className="h-4 w-4" />
                  {submitting ? 'Membuat...' : 'Buat & Buka Studio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-lg border border-white/10 bg-[#1A1A1A] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-amber-500">
                <Settings2 className="h-5 w-5" />
                <h2 className="font-serif text-xl font-semibold text-zinc-100">
                  Alat & Pengaturan
                </h2>
              </div>
              <button
                type="button"
                onClick={closeSettingsModal}
                className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-md border border-amber-500/25 bg-[#121212] p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
                    <Award className="h-4 w-4" />
                    Level {levelInfo.level}
                  </span>
                  <span className="text-zinc-400">
                    {profile.xp} / {levelInfo.nextXp} XP · {books.length} Karya
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-zinc-400">
                  {profile.penName || profile.displayName} · {profile.coins} Koin
                </p>
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-400">
                  Nama Pena Penulis
                </label>
                <input
                  type="text"
                  value={profile.penName}
                  onChange={(e) => updateProfile({ penName: e.target.value })}
                  className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500/60 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-zinc-400">
                  Target Kata Harian
                </label>
                <input
                  type="number"
                  min={100}
                  max={20000}
                  step={100}
                  value={settings.dailyWordGoal}
                  onChange={(e) =>
                    updateSettings({ dailyWordGoal: Math.max(100, Number(e.target.value) || 1000) })
                  }
                  className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500/60 focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-md border border-white/10 bg-[#121212] px-3 py-2.5">
                <span className="text-xs text-zinc-300">Efek Suara Balik Halaman 3D</span>
                <input
                  type="checkbox"
                  checked={settings.soundFxEnabled}
                  onChange={(e) => updateSettings({ soundFxEnabled: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-md border border-white/10 bg-[#121212] px-3 py-2.5">
                <span className="text-xs text-zinc-300">Tampilkan Nomor Halaman di Kertas</span>
                <input
                  type="checkbox"
                  checked={settings.showPageNumbers}
                  onChange={(e) => updateSettings({ showPageNumbers: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-md border border-white/10 bg-[#121212] px-3 py-2.5">
                <span className="text-xs text-zinc-300">Jeda Animasi Latar Kertas</span>
                <input
                  type="checkbox"
                  checked={settings.pausePaperAnimations}
                  onChange={(e) => updateSettings({ pausePaperAnimations: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
              </label>

              <div className="border-t border-white/10 pt-3">
                <p className="mb-2 text-xs font-medium text-zinc-400">
                  Backup & Pulihkan Perpustakaan (.JSON)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={exportLibraryJson}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#121212] px-3 py-2 text-xs text-zinc-200 hover:bg-white/5"
                  >
                    <Download className="h-3.5 w-3.5 text-amber-500" />
                    Ekspor JSON
                  </button>
                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-white/15 bg-[#121212] px-3 py-2 text-xs text-zinc-200 hover:bg-white/5">
                    <Upload className="h-3.5 w-3.5 text-amber-500" />
                    Impor JSON
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={closeSettingsModal}
                className="rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {isStatsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-white/10 bg-[#1A1A1A] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-amber-500">
                <Award className="h-5 w-5" />
                <h2 className="font-serif text-xl font-semibold text-zinc-100">
                  Statistik, Level &amp; Lencana
                </h2>
              </div>
              <button
                type="button"
                onClick={closeStatsModal}
                className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-md border border-white/10 bg-[#121212] p-3">
                  <p className="text-lg font-bold text-amber-400">{totalAuthorWords}</p>
                  <p className="text-zinc-400">Total Kata</p>
                </div>
                <div className="rounded-md border border-white/10 bg-[#121212] p-3">
                  <p className="text-lg font-bold text-zinc-100">{books.length}</p>
                  <p className="text-zinc-400">Total Buku</p>
                </div>
                <div className="rounded-md border border-white/10 bg-[#121212] p-3">
                  <p className="text-lg font-bold text-amber-400">{levelInfo.level}</p>
                  <p className="text-zinc-400">{profile.xp} XP</p>
                </div>
              </div>

              <div className="rounded-md border border-white/10 bg-[#121212] p-3.5">
                <p className="mb-2 font-semibold text-zinc-200">Distribusi Format Karya</p>
                {(['Novel', 'Light Novel', 'Manga', 'Cerpen'] as const).map((cat) => {
                  const count = books.filter((b) => b.category === cat).length;
                  const pct = books.length ? Math.round((count / books.length) * 100) : 0;
                  return (
                    <div key={cat} className="mb-2 last:mb-0">
                      <div className="mb-1 flex justify-between text-[11px] text-zinc-400">
                        <span>{cat}</span>
                        <span>
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded bg-white/10">
                        <div className="h-full bg-amber-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-md border border-white/10 bg-[#121212] p-3.5">
                <p className="mb-2 font-semibold text-zinc-200">Lencana Pencapaian</p>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  {[
                    { name: 'Pena Pertama', unlocked: books.some((b) => b.isMine) },
                    { name: 'Penulis 500 Kata', unlocked: totalAuthorWords >= 500 },
                    { name: 'Penerbit Komunitas', unlocked: books.some((b) => b.isMine && b.published) },
                    { name: 'Kolektor Bacaan', unlocked: profile.bookmarkedBookIds.length >= 1 },
                  ].map((badge) => (
                    <div
                      key={badge.name}
                      className={`rounded border px-2.5 py-2 ${
                        badge.unlocked
                          ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                          : 'border-white/5 bg-[#1A1A1A] text-zinc-500'
                      }`}
                    >
                      {badge.name}
                    </div>
                  ))}
                </div>
              </div>

              {readingHistory.length > 0 && (
                <div className="rounded-md border border-white/10 bg-[#121212] p-3.5">
                  <p className="mb-2 font-semibold text-zinc-200">Riwayat Bacaan Terakhir</p>
                  <div className="space-y-1.5">
                    {readingHistory.slice(0, 5).map((h) => (
                      <div key={h.id} className="flex items-center justify-between text-[11px]">
                        <span className="truncate text-zinc-300">
                          {h.title} <span className="text-zinc-500">· {h.author}</span>
                        </span>
                        <span className="shrink-0 text-zinc-500">{h.at}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={closeStatsModal}
                className="rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {isChangelogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-white/10 bg-[#1A1A1A] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-amber-500">
                <Sparkles className="h-5 w-5" />
                <h2 className="font-serif text-xl font-semibold text-zinc-100">
                  Update Terbaru KertasLoka
                </h2>
              </div>
              <button
                type="button"
                onClick={closeChangelogModal}
                className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              {CHANGELOG_RELEASES.map((rel) => {
                const info = getActiveChangelogInfo(rel);
                return (
                  <div
                    key={rel.id}
                    className={`rounded-md border p-4 ${
                      info.isActive
                        ? 'border-amber-500/35 bg-[#121212]'
                        : 'border-white/5 bg-[#121212] opacity-70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-amber-400">{rel.version}</span>
                      <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-zinc-300">
                        {info.isMajor ? 'Update Besar (2 Minggu)' : 'Update Reguler (1 Minggu)'} ·{' '}
                        {info.isActive ? `Aktif ${info.remainingDays} hari lagi` : 'Selesai'}
                      </span>
                    </div>
                    <p className="mt-1 font-serif text-sm font-semibold text-zinc-100">
                      {rel.title}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-zinc-300">
                      {rel.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={closeChangelogModal}
                className="rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-md border border-amber-500/30 bg-[#1A1A1A] px-4 py-3 text-xs text-zinc-100 shadow-2xl">
          {toastMessage}
        </div>
      )}
    </>
  );
}

