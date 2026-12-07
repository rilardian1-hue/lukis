'use client';

import React, { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('KertasLoka client error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0E1524] p-6 text-center text-mist">
      <h2 className="font-serif text-2xl font-semibold text-gold">
        Terjadi Gangguan Saat Memuat Halaman
      </h2>
      <p className="mt-2 max-w-md text-xs text-mist-dim">
        {error?.message || 'Silakan muat ulang halaman untuk memulihkan sesi Anda.'}
      </p>
      <div className="mt-5 flex gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-md bg-gold px-4 py-2 text-xs font-semibold text-ink hover:bg-gold"
        >
          Coba Lagi
        </button>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-md border border-white/15 px-4 py-2 text-xs text-mist hover:bg-white/5"
        >
          Muat Ulang Browser
        </button>
      </div>
    </div>
  );
}

