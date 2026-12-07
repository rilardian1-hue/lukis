'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Bookmark, Check, Eye, Heart, Link2, PenTool, Star } from 'lucide-react';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';
import { countDisplayPages } from '@/lib/pagination';
import type { Book } from '@/lib/types';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const {
    user,
    profile,
    settings,
    setActiveBookId,
    toggleLikeBook,
    toggleBookmarkBook,
    showToast,
  } = useKertasLoka();

  const [copied, setCopied] = useState(false);

  const isLiked = profile.likedBookIds.includes(book.id);
  const isBookmarked = profile.bookmarkedBookIds.includes(book.id);
  const isMine = Boolean(book.isMine || (user && book.ownerUid === user.uid));

  const stepSize = settings.readerSpreadMode === 'single' ? 1 : 2;
  const totalPages = useMemo(
    () => Math.max(1, Math.ceil((1 + countDisplayPages(book.pages)) / stepSize)),
    [book.pages, stepSize]
  );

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
    <article className='group flex flex-col rounded-xl2 border border-ink-line bg-ink-surface p-3 transition duration-200 hover:-translate-y-1 hover:border-gold/30 hover:shadow-lift'>
      <div
        className='relative mb-3 flex aspect-[2/3] w-full flex-col justify-between overflow-hidden rounded-lg border border-ink-line p-3'
        style={{
          background: book.coverImage
            ? `url(${book.coverImage}) center/cover no-repeat`
            : book.coverGradient || book.coverColor || 'linear-gradient(135deg,#EDE4D2,#F7F1E6)',
        }}
      >
        <div className='flex items-start justify-between gap-2'>
          <span className='rounded bg-black/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white/90 backdrop-blur-sm'>
            {book.category}
          </span>

          <div className='flex items-center gap-1'>
            {!book.published && (
              <span className='rounded bg-gold/90 px-1.5 py-0.5 text-[10px] font-semibold text-ink'>
                Draf
              </span>
            )}
            <button
              type='button'
              onClick={handleCopyLink}
              title={copied ? 'Tautan tersalin!' : 'Salin Tautan Buku'}
              className={`rounded-md p-1 backdrop-blur-sm transition ${
                copied ? 'bg-emerald-500 text-ink' : 'bg-black/45 text-white/90 hover:bg-black/70'
              }`}
            >
              {copied ? <Check className='h-3.5 w-3.5' /> : <Link2 className='h-3.5 w-3.5' />}
            </button>
            <button
              type='button'
              onClick={() => toggleBookmarkBook(book.id)}
              title={isBookmarked ? 'Hapus dari Simpanan' : 'Simpan ke Daftar Baca'}
              className={`rounded-md p-1 backdrop-blur-sm transition ${
                isBookmarked ? 'bg-gold text-ink' : 'bg-black/45 text-white/90 hover:bg-black/70'
              }`}
            >
              <Bookmark className='h-3.5 w-3.5' />
            </button>
          </div>
        </div>

        <div className='pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/20 to-transparent' />
        <div className='relative flex items-end justify-between text-white/85'>
          <BookOpen className='h-5 w-5' />
          <span className='text-[11px] font-medium'>
            {totalPages} hal.
          </span>
        </div>
      </div>

      <div className='flex-1'>
        <h3 className='line-clamp-1 font-serif text-[15px] font-semibold text-mist group-hover:text-gold'>
          {book.title}
        </h3>
        <p className='mt-0.5 text-xs text-mist-dim'>oleh {book.author}</p>

        <p className='mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-mist-faint'>
          {book.synopsis}
        </p>
      </div>

      <div className='mt-3 flex items-center justify-between border-t border-ink-line pt-2.5'>
        <div className='flex items-center gap-2.5 text-[11px] text-mist-dim'>
          <span className='inline-flex items-center gap-1'>
            <Star className='h-3.5 w-3.5 text-gold' />
            <span>{Number(book.rating ?? 5).toFixed(1)}</span>
          </span>
          <button
            type='button'
            onClick={() => toggleLikeBook(book.id)}
            className={`inline-flex items-center gap-1 transition ${
              isLiked ? 'text-rose-400' : 'text-mist-dim hover:text-mist'
            }`}
            title='Sukai Karya'
          >
            <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-400' : ''}`} />
            <span>{Number(book.likes ?? 0)}</span>
          </button>
          <span className='inline-flex items-center gap-1'>
            <Eye className='h-3.5 w-3.5 text-mist-faint' />
            <span>{Number(book.views ?? 0).toLocaleString('id-ID')}</span>
          </span>
        </div>

        <div className='flex items-center gap-2'>
          {isMine && (
            <Link
              href={`/editor?bookId=${encodeURIComponent(book.id)}`}
              onClick={() => setActiveBookId(book.id)}
              title='Edit di Studio'
              className='inline-flex items-center gap-1 rounded-md border border-ink-line px-2 py-1 text-[11px] font-medium text-mist-dim hover:border-gold/40 hover:text-gold'
            >
              <PenTool className='h-3 w-3' />
              <span>Edit</span>
            </Link>
          )}
          <Link
            href={`/reader?bookId=${encodeURIComponent(book.id)}`}
            onClick={() => setActiveBookId(book.id)}
            className='inline-flex items-center gap-1 rounded-md bg-gold/10 px-2.5 py-1 text-[11px] font-semibold text-gold transition hover:bg-gold/20'
          >
            <span>Baca</span>
            <ArrowRight className='h-3.5 w-3.5' />
          </Link>
        </div>
      </div>
    </article>
  );
}
