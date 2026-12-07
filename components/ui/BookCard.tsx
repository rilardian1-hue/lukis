'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Bookmark, Check, Eye, Heart, Link2, PenTool, Star } from 'lucide-react';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';
import type { Book } from '@/lib/types';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const {
    user,
    profile,
    setActiveBookId,
    toggleLikeBook,
    toggleBookmarkBook,
    showToast,
  } = useKertasLoka();

  const [copied, setCopied] = useState(false);

  const isLiked = profile.likedBookIds.includes(book.id);
  const isBookmarked = profile.bookmarkedBookIds.includes(book.id);
  const isMine = Boolean(book.isMine || (user && book.ownerUid === user.uid));

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/reader?bookId=${encodeURIComponent(book.id)}`;
    const shareText = `${book.title} — oleh ${book.author}\n${url}`;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const ta = document.createElement('textarea');
        ta.value = shareText;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      showToast('Tautan buku disalin ke clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(url);
    }
  };

  return (
    <article className="group flex flex-col justify-between rounded-lg border border-white/5 bg-[#1E1E1E] p-4 transition duration-200 hover:-translate-y-1 hover:border-amber-500/30">
      <div>
        <div
          className="relative mb-4 flex h-44 w-full flex-col justify-between overflow-hidden rounded-md border border-white/10 p-3.5"
          style={{
            background: book.coverImage
              ? `url(${book.coverImage}) center/cover no-repeat`
              : book.coverGradient || book.coverColor || '#262626',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded bg-black/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-200 backdrop-blur-sm">
              {book.category} · {book.genre}
            </span>

            <div className="flex items-center gap-1">
              {!book.published && (
                <span className="rounded bg-amber-500/90 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-950">
                  Draf
                </span>
              )}
              <button
                type="button"
                onClick={handleCopyLink}
                title={copied ? 'Tautan tersalin!' : 'Salin Tautan Buku'}
                className={`rounded p-1 backdrop-blur-sm transition ${
                  copied
                    ? 'bg-emerald-500 text-zinc-950'
                    : 'bg-black/45 text-zinc-200 hover:bg-black/70'
                }`}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => toggleBookmarkBook(book.id)}
                title={isBookmarked ? 'Hapus dari Simpanan' : 'Simpan ke Daftar Baca'}
                className={`rounded p-1 backdrop-blur-sm transition ${
                  isBookmarked
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-black/45 text-zinc-200 hover:bg-black/70'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-end justify-between text-white/80">
            <BookOpen className="h-5 w-5" />
            <span className="text-[11px] font-medium text-white/80">
              {book.pages?.length || book.pagesCount} hal.
            </span>
          </div>
        </div>

        <h3 className="line-clamp-1 font-serif text-lg font-semibold text-zinc-100 group-hover:text-amber-400">
          {book.title}
        </h3>
        <p className="mt-0.5 text-xs text-zinc-400">oleh {book.author}</p>

        <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
          {book.synopsis}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1">
            <Star className="h-3.5 w-3.5 text-amber-500" />
            <span>{Number(book.rating ?? 5).toFixed(1)}</span>
          </span>
          <button
            type="button"
            onClick={() => toggleLikeBook(book.id)}
            className={`inline-flex items-center gap-1 transition ${
              isLiked ? 'text-rose-400' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            title="Sukai Karya"
          >
            <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-400' : ''}`} />
            <span>{Number(book.likes ?? 0)}</span>
          </button>
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5 text-zinc-500" />
            <span>{Number(book.views ?? 0).toLocaleString('id-ID')}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isMine && (
            <Link
              href={`/editor?bookId=${encodeURIComponent(book.id)}`}
              onClick={() => setActiveBookId(book.id)}
              title="Edit di Studio"
              className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-1 text-[11px] font-medium text-zinc-300 hover:border-amber-500/40 hover:text-amber-400"
            >
              <PenTool className="h-3 w-3" />
              <span>Edit</span>
            </Link>
          )}
          <Link
            href={`/reader?bookId=${encodeURIComponent(book.id)}`}
            onClick={() => setActiveBookId(book.id)}
            className="inline-flex items-center gap-1 text-xs font-medium text-amber-500 transition hover:text-amber-400"
          >
            <span>Baca 3D</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
