'use client';

import React, { useEffect, useState } from 'react';
import {
  Award,
  CalendarDays,
  CheckCircle2,
  Database,
  Download,
  Flame,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  UserCircle2,
} from 'lucide-react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';
import { DEFAULT_SETTINGS, getUserLevelInfo } from '@/lib/store';
import type { BookCategory } from '@/lib/types';

type SettingsTab = 'profil' | 'jadwal' | 'preferensi' | 'pencapaian' | 'data';

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export default function SettingsPage() {
  const {
    user,
    profile,
    updateProfile,
    settings,
    updateSettings,
    settingsTab: activeTab,
    setSettingsTab: setActiveTab,
    books,
    totalAuthorWords,
    exportLibraryJson,
    importLibraryJson,
    loginWithGoogle,
    logoutGoogle,
    showToast,
  } = useKertasLoka();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (
      tab === 'profil' ||
      tab === 'jadwal' ||
      tab === 'preferensi' ||
      tab === 'pencapaian' ||
      tab === 'data'
    ) {
      setActiveTab(tab);
    }
  }, [setActiveTab]);

  const levelInfo = getUserLevelInfo(profile.xp);
  const todayStr = new Date().toISOString().slice(0, 10);
  const checkedInToday = profile.lastCheckInDate === todayStr;
  const releaseDays = profile.releaseDays || ['Sabtu'];

  const handleToggleDay = (day: string) => {
    const next = releaseDays.includes(day)
      ? releaseDays.filter((d) => d !== day)
      : [...releaseDays, day];
    updateProfile({ releaseDays: next });
  };

  const handleCheckIn = () => {
    if (checkedInToday) {
      showToast('Anda sudah check-in menulis hari ini.');
      return;
    }
    updateProfile({
      writingStreak: (profile.writingStreak || 0) + 1,
      lastCheckInDate: todayStr,
      xp: profile.xp + 20,
      coins: profile.coins + 10,
    });
    showToast('Streak bertambah! +20 XP dan +10 Koin.');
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

  const readingHistory: Array<{ id: string; title: string; author: string; at: string }> =
    typeof window !== 'undefined'
      ? (() => {
          try {
            return JSON.parse(localStorage.getItem('kertasloka_reading_history_v2') || '[]');
          } catch {
            return [];
          }
        })()
      : [];

  return (
    <div className="min-h-screen bg-[#121212] text-zinc-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Topbar onOpenMenu={() => setSidebarOpen(true)} breadcrumb="Pengaturan & Pusat Akun" />

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-6 border-b border-white/5 pb-5">
            <h1 className="font-serif text-3xl font-semibold text-zinc-100">
              Pengaturan &amp; Pusat Penulis
            </h1>
            <p className="mt-1 text-xs text-zinc-400">
              Kelola profil pena, jadwal rilis cerita, preferensi studio, pencapaian, serta backup data.
            </p>
          </div>

          <div className="mb-6 flex items-center gap-5 overflow-x-auto border-b border-white/5 pb-2">
            {[
              { id: 'profil', label: 'Profil & Kartu', icon: UserCircle2 },
              { id: 'jadwal', label: 'Jadwal & Target', icon: CalendarDays },
              { id: 'preferensi', label: 'Preferensi Studio', icon: SlidersHorizontal },
              { id: 'pencapaian', label: 'Statistik & Lencana', icon: Award },
              { id: 'data', label: 'Data & Backup', icon: Database },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as SettingsTab)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 pb-2 text-xs font-medium transition sm:text-sm ${
                    active
                      ? 'border-amber-500 text-amber-400'
                      : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'profil' && (
            <div className="grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-4 rounded-lg border border-white/5 bg-[#1A1A1A] p-5">
                <h2 className="font-serif text-lg font-semibold text-zinc-100">
                  Identitas Penulis
                </h2>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">Nama Pena</label>
                  <input
                    type="text"
                    value={profile.penName}
                    onChange={(e) => updateProfile({ penName: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">Bio Singkat</label>
                  <textarea
                    rows={3}
                    value={profile.bio}
                    onChange={(e) => updateProfile({ bio: e.target.value })}
                    className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-sm text-zinc-100 focus:border-amber-500/50 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Spesialisasi Format</label>
                    <select
                      value={profile.specialty || 'Novel'}
                      onChange={(e) => updateProfile({ specialty: e.target.value as BookCategory })}
                      className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-xs text-zinc-100"
                    >
                      <option value="Novel">Novel</option>
                      <option value="Light Novel">Light Novel</option>
                      <option value="Manga">Manga</option>
                      <option value="Cerpen">Cerpen</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">
                      Target Baca Mingguan (Buku)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={profile.weeklyReadGoal || 2}
                      onChange={(e) =>
                        updateProfile({ weeklyReadGoal: Math.max(1, Number(e.target.value) || 2) })
                      }
                      className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-xs text-zinc-100"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-lg border border-amber-500/30 bg-gradient-to-br from-[#231b13] to-[#161616] p-5">
                <div>
                  <span className="inline-block rounded bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                    Kartu Penulis · {levelInfo.level}
                  </span>
                  <h3 className="mt-3 font-serif text-2xl font-semibold text-zinc-100">
                    {profile.penName || profile.displayName}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    Spesialis {profile.specialty || 'Novel'} · {profile.coins} Koin
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-zinc-300">{profile.bio}</p>
                </div>
                <div className="mt-6 border-t border-white/10 pt-3 text-[11px] text-zinc-400">
                  {user ? `Terhubung ke Google (${user.email})` : 'Mode Lokal (Belum Login Google)'}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'jadwal' && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4 rounded-lg border border-white/5 bg-[#1A1A1A] p-5">
                <h2 className="font-serif text-lg font-semibold text-zinc-100">
                  Jadwal Rilis Karya Mingguan
                </h2>
                <div>
                  <label className="mb-2 block text-xs text-zinc-400">Hari Rilis Rutin</label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS_OF_WEEK.map((day) => {
                      const active = releaseDays.includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => handleToggleDay(day)}
                          className={`rounded-md border px-2.5 py-1.5 text-xs transition ${
                            active
                              ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                              : 'border-white/10 bg-[#121212] text-zinc-400 hover:bg-white/5'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Jam Rilis</label>
                    <input
                      type="time"
                      value={profile.releaseTime || '19:00'}
                      onChange={(e) => updateProfile({ releaseTime: e.target.value })}
                      className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-xs text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-400">Target Kata Harian</label>
                    <input
                      type="number"
                      min={100}
                      step={100}
                      value={settings.dailyWordGoal}
                      onChange={(e) =>
                        updateSettings({
                          dailyWordGoal: Math.max(100, Number(e.target.value) || 1000),
                        })
                      }
                      className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-xs text-zinc-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">Catatan Jadwal</label>
                  <input
                    type="text"
                    value={profile.releaseNote || ''}
                    onChange={(e) => updateProfile({ releaseNote: e.target.value })}
                    placeholder="Contoh: Update Bab Baru setiap malam Minggu..."
                    className="w-full rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-xs text-zinc-100"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-lg border border-white/5 bg-[#1A1A1A] p-5">
                <div>
                  <div className="flex items-center gap-2 text-amber-500">
                    <Flame className="h-5 w-5" />
                    <h2 className="font-serif text-lg font-semibold text-zinc-100">
                      Pelacak Streak Menulis
                    </h2>
                  </div>
                  <p className="mt-3 text-4xl font-bold text-amber-400">
                    {profile.writingStreak || 1} Hari
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Check-in setiap hari setelah menulis untuk menjaga streak dan meraih +20 XP.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCheckIn}
                  disabled={checkedInToday}
                  className={`mt-6 inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-xs font-semibold transition ${
                    checkedInToday
                      ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {checkedInToday ? 'Sudah Check-In Hari Ini' : 'Check-In Menulis Hari Ini (+20 XP)'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'preferensi' && (
            <div className="max-w-2xl space-y-3 rounded-lg border border-white/5 bg-[#1A1A1A] p-5 text-xs">
              <h2 className="mb-2 font-serif text-lg font-semibold text-zinc-100">
                Preferensi Studio &amp; Mode Baca
              </h2>
              {[
                {
                  label: 'Efek Suara Balik Halaman 3D',
                  checked: settings.soundFxEnabled,
                  onChange: (v: boolean) => updateSettings({ soundFxEnabled: v }),
                },
                {
                  label: 'Efek Suara Mesin Tik di Editor',
                  checked: settings.typewriterSound,
                  onChange: (v: boolean) => updateSettings({ typewriterSound: v }),
                },
                {
                  label: 'Tampilkan Nomor Halaman di Kertas',
                  checked: settings.showPageNumbers,
                  onChange: (v: boolean) => updateSettings({ showPageNumbers: v }),
                },
                {
                  label: 'Jeda Animasi Latar Kertas (Aksesibilitas)',
                  checked: settings.pausePaperAnimations,
                  onChange: (v: boolean) => updateSettings({ pausePaperAnimations: v }),
                },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex cursor-pointer items-center justify-between rounded-md border border-white/10 bg-[#121212] px-3.5 py-3"
                >
                  <span className="text-zinc-200">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => item.onChange(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                </label>
              ))}

              <div className="rounded-md border border-white/10 bg-[#121212] p-3.5">
                <div className="mb-1.5 flex justify-between text-zinc-300">
                  <span>Kecerahan Kertas Baca</span>
                  <span>{settings.readerBrightness}%</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={110}
                  value={settings.readerBrightness}
                  onChange={(e) => updateSettings({ readerBrightness: Number(e.target.value) })}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>
          )}

          {activeTab === 'pencapaian' && (
            <div className="space-y-5 text-xs">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border border-white/5 bg-[#1A1A1A] p-4">
                  <p className="text-xl font-bold text-amber-400">{totalAuthorWords}</p>
                  <p className="text-zinc-400">Total Kata</p>
                </div>
                <div className="rounded-lg border border-white/5 bg-[#1A1A1A] p-4">
                  <p className="text-xl font-bold text-zinc-100">{books.length}</p>
                  <p className="text-zinc-400">Total Buku</p>
                </div>
                <div className="rounded-lg border border-white/5 bg-[#1A1A1A] p-4">
                  <p className="text-xl font-bold text-amber-400">{levelInfo.level}</p>
                  <p className="text-zinc-400">{profile.xp} XP</p>
                </div>
                <div className="rounded-lg border border-white/5 bg-[#1A1A1A] p-4">
                  <p className="text-xl font-bold text-zinc-100">{profile.writingStreak || 1} Hari</p>
                  <p className="text-zinc-400">Streak Menulis</p>
                </div>
              </div>

              <div className="rounded-lg border border-white/5 bg-[#1A1A1A] p-5">
                <p className="mb-3 font-serif text-base font-semibold text-zinc-100">
                  Lencana Pencapaian
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {[
                    { name: 'Pena Pertama', unlocked: books.some((b) => b.isMine) },
                    { name: 'Penulis 500 Kata', unlocked: totalAuthorWords >= 500 },
                    { name: 'Penerbit Komunitas', unlocked: books.some((b) => b.isMine && b.published) },
                    { name: 'Kolektor Bacaan', unlocked: profile.bookmarkedBookIds.length >= 1 },
                    { name: 'Pembaca Setia', unlocked: readingHistory.length >= 2 },
                    { name: 'Penulis Konsisten', unlocked: (profile.writingStreak || 0) >= 3 },
                  ].map((badge) => (
                    <div
                      key={badge.name}
                      className={`rounded-md border px-3 py-2.5 ${
                        badge.unlocked
                          ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                          : 'border-white/5 bg-[#121212] text-zinc-500'
                      }`}
                    >
                      {badge.name}
                    </div>
                  ))}
                </div>
              </div>

              {readingHistory.length > 0 && (
                <div className="rounded-lg border border-white/5 bg-[#1A1A1A] p-5">
                  <p className="mb-3 font-serif text-base font-semibold text-zinc-100">
                    Riwayat Bacaan Terakhir
                  </p>
                  <div className="space-y-2">
                    {readingHistory.slice(0, 6).map((h) => (
                      <div
                        key={h.id}
                        className="flex items-center justify-between rounded bg-[#121212] px-3 py-2"
                      >
                        <span className="text-zinc-200">
                          {h.title} <span className="text-zinc-500">· {h.author}</span>
                        </span>
                        <span className="text-zinc-500">{h.at}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'data' && (
            <div className="max-w-2xl space-y-5 rounded-lg border border-white/5 bg-[#1A1A1A] p-5 text-xs">
              <div>
                <h2 className="font-serif text-lg font-semibold text-zinc-100">
                  Akun Google &amp; Sinkronisasi Cloud
                </h2>
                <p className="mt-1 text-zinc-400">
                  {user
                    ? `Masuk sebagai ${user.displayName} (${user.email}).`
                    : 'Belum login. Masuk dengan Google untuk sinkronisasi karya & komentar ke Cloud.'}
                </p>
                <div className="mt-3">
                  {user ? (
                    <button
                      type="button"
                      onClick={logoutGoogle}
                      className="rounded-md border border-white/15 px-3.5 py-2 text-zinc-200 hover:bg-white/5"
                    >
                      Keluar dari Akun Google
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={loginWithGoogle}
                      className="rounded-md bg-amber-500 px-3.5 py-2 font-semibold text-zinc-950 hover:bg-amber-400"
                    >
                      Masuk dengan Google
                    </button>
                  )}
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="mb-2 font-semibold text-zinc-200">Backup Perpustakaan (.JSON)</p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={exportLibraryJson}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#121212] px-3.5 py-2 text-zinc-200 hover:bg-white/5"
                  >
                    <Download className="h-3.5 w-3.5 text-amber-500" />
                    Ekspor Semua Buku (.JSON)
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 bg-[#121212] px-3.5 py-2 text-zinc-200 hover:bg-white/5">
                    <Upload className="h-3.5 w-3.5 text-amber-500" />
                    Impor Backup (.JSON)
                    <input
                      type="file"
                      accept="application/json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    updateSettings(DEFAULT_SETTINGS);
                    showToast('Pengaturan dikembalikan ke bawaan.');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-2 text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Pengaturan Bawaan
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

