'use client';

import React, { useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { GENRE_OPTIONS } from '@/lib/store';

interface GenreMultiSelectProps {
  value: string;
  onChange: (nextGenre: string) => void;
  maxGenres?: number;
}

export function GenreMultiSelect({
  value,
  onChange,
  maxGenres = 5,
}: GenreMultiSelectProps) {
  const [open, setOpen] = useState(false);

  const selected = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const toggleGenre = (genre: string) => {
    const exists = selected.includes(genre);
    let next: string[];
    if (exists) {
      next = selected.filter((g) => g !== genre);
      if (next.length === 0) next = ['Fantasi'];
    } else {
      if (selected.length >= maxGenres) {
        next = [...selected.slice(1), genre];
      } else {
        next = [...selected, genre];
      }
    }
    onChange(next.join(', ').slice(0, 60));
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[38px] w-full items-center justify-between gap-2 rounded-md border border-white/10 bg-[#0E1524] px-3 py-1.5 text-left text-xs text-mist focus:border-gold/60 focus:outline-none"
      >
        <div className="flex flex-wrap gap-1.5">
          {selected.length === 0 ? (
            <span className="text-mist-faint">Pilih genre...</span>
          ) : (
            selected.map((g) => (
              <span
                key={g}
                className="inline-flex items-center gap-1 rounded bg-gold/15 px-2 py-0.5 text-[11px] font-medium text-gold-soft"
              >
                {g}
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleGenre(g);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation();
                      toggleGenre(g);
                    }
                  }}
                  className="cursor-pointer hover:text-white"
                >
                  <X className="h-3 w-3" />
                </span>
              </span>
            ))
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-mist-dim transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 rounded-md border border-white/10 bg-[#161F30] p-2.5 shadow-2xl">
          <div className="mb-2 flex items-center justify-between text-[11px] text-mist-dim">
            <span>Pilih hingga {maxGenres} genre</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-gold hover:underline"
            >
              Selesai
            </button>
          </div>
          <div className="grid max-h-48 grid-cols-2 gap-1.5 overflow-y-auto sm:grid-cols-3">
            {GENRE_OPTIONS.map((g) => {
              const active = selected.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGenre(g)}
                  className={`flex items-center justify-between rounded border px-2.5 py-1.5 text-left text-xs transition ${
                    active
                      ? 'border-gold/50 bg-gold/15 text-gold-soft'
                      : 'border-white/5 bg-[#0E1524] text-mist-dim hover:bg-white/5'
                  }`}
                >
                  <span className="truncate">{g}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-gold" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

