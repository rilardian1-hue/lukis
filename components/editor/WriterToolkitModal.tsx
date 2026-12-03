'use client';

import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  Clock,
  RefreshCw,
  Search,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import {
  PLOT_IDEAS,
  RANDOM_NAMES,
  RANDOM_TITLES,
  SCENE_TEMPLATES,
  SYNONYM_DICT,
} from '@/lib/store';

interface WriterToolkitModalProps {
  onClose: () => void;
  onReplaceText: (find: string, replaceWith: string) => number;
  onInsertTemplate: (html: string) => void;
}

export function WriterToolkitModal({
  onClose,
  onReplaceText,
  onInsertTemplate,
}: WriterToolkitModalProps) {
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [replaceStatus, setReplaceStatus] = useState('');
  const [generatedName, setGeneratedName] = useState(RANDOM_NAMES[0]);
  const [generatedTitle, setGeneratedTitle] = useState(RANDOM_TITLES[0]);
  const [generatedPlot, setGeneratedPlot] = useState(PLOT_IDEAS[0]);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const t = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [timerRunning]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleReplace = () => {
    if (!findText.trim()) return;
    const count = onReplaceText(findText, replaceText);
    setReplaceStatus(`Berhasil mengganti ${count} kecocokan.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-white/10 bg-[#1A1A1A] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2 text-amber-500">
            <Wand2 className="h-5 w-5" />
            <h2 className="font-serif text-xl font-semibold text-zinc-100">
              Alat Bantu Penulis Xianlywrts
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="rounded-md border border-white/10 bg-[#121212] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Clock className="h-4 w-4" />
              Timer Fokus Menulis (Pomodoro / Sprint)
            </div>
            <p className="mt-3 font-mono text-3xl font-bold text-zinc-100">
              {mins}:{secs}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((v) => !v)}
                className="rounded bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950"
              >
                {timerRunning ? 'Jeda' : 'Mulai'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(25 * 60);
                }}
                className="rounded border border-white/15 px-2.5 py-1.5 text-xs text-zinc-300"
              >
                25m Pomodoro
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(5 * 60);
                }}
                className="rounded border border-white/15 px-2.5 py-1.5 text-xs text-zinc-300"
              >
                5m Sprint
              </button>
            </div>
          </div>

          <div className="rounded-md border border-white/10 bg-[#121212] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <Search className="h-4 w-4" />
              Cari &amp; Ganti Kata (Find &amp; Replace)
            </div>
            <div className="mt-3 space-y-2">
              <input
                type="text"
                value={findText}
                onChange={(e) => setFindText(e.target.value)}
                placeholder="Cari kata di halaman aktif..."
                className="w-full rounded border border-white/10 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-zinc-100"
              />
              <input
                type="text"
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
                placeholder="Ganti dengan..."
                className="w-full rounded border border-white/10 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-zinc-100"
              />
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleReplace}
                  className="rounded bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950"
                >
                  Ganti Semua
                </button>
                {replaceStatus && <span className="text-[11px] text-emerald-400">{replaceStatus}</span>}
              </div>
            </div>
          </div>

          <div className="rounded-md border border-white/10 bg-[#121212] p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                <Sparkles className="h-4 w-4" />
                Generator Nama, Judul &amp; Plot
              </span>
              <button
                type="button"
                onClick={() => {
                  setGeneratedName(RANDOM_NAMES[Math.floor(Math.random() * RANDOM_NAMES.length)]);
                  setGeneratedTitle(RANDOM_TITLES[Math.floor(Math.random() * RANDOM_TITLES.length)]);
                  setGeneratedPlot(PLOT_IDEAS[Math.floor(Math.random() * PLOT_IDEAS.length)]);
                }}
                className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-amber-400"
              >
                <RefreshCw className="h-3 w-3" />
                Acak
              </button>
            </div>
            <div className="mt-3 space-y-2 text-xs text-zinc-300">
              <p>
                <strong className="text-zinc-100">Tokoh:</strong> {generatedName}
              </p>
              <p>
                <strong className="text-zinc-100">Judul:</strong> {generatedTitle}
              </p>
              <p>
                <strong className="text-zinc-100">Konflik:</strong> {generatedPlot}
              </p>
            </div>
          </div>

          <div className="rounded-md border border-white/10 bg-[#121212] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
              <BookMarked className="h-4 w-4" />
              Template Adegan Cepat
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {SCENE_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.name}
                  type="button"
                  onClick={() => {
                    onInsertTemplate(tpl.html);
                    onClose();
                  }}
                  className="rounded border border-white/10 bg-[#1A1A1A] px-2.5 py-2 text-left text-xs text-zinc-200 hover:border-amber-500/40"
                >
                  + {tpl.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-md border border-white/10 bg-[#121212] p-4">
          <p className="mb-2 text-xs font-semibold text-amber-400">
            Kamus Sinonim Sastra Indonesia
          </p>
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
            {SYNONYM_DICT.map((item) => (
              <div key={item.word} className="rounded border border-white/5 bg-[#1A1A1A] p-2 text-xs">
                <p className="font-semibold text-zinc-100">{item.word}</p>
                <p className="mt-0.5 text-[11px] text-zinc-400">{item.alts.join(', ')}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

