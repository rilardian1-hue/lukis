'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bookmark, Check, Eye, Heart, Link2, PenTool, Star } from 'lucide-react';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';
import { countDisplayPages } from '@/lib/pagination';
import type { Book } from '@/lib/types';

interface BookCardProps {
  book: Book;
  featured?: boolean;
}

const COVER_TONES = [
  { bg: '#7A4A2E', fg: '#F3E7D6' },
  { bg: '#5C6642', fg: '#EDE7D6' },
  { bg: '#6E4A3A', fg: '#F0E4DA' },
  { bg: '#7A6A3E', fg: '#F1EAD6' },
  { bg: '#6B3A3A', fg: '#EFE0DA' },
  { bg: '#4A4A3A', fg: '#E9E7D8' },
];

function toneForTitle(title: string) {
  let h = 0;
  const t = title || 'x';
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
  return COVER_TONES[h % COVER_TONES.length];
}

export function BookCard({ book, featured = false }: BookCardProps) {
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

  const tone = toneForTitle(book.title);

  return (
    <article className={featured ? 'group flex flex-col gap-4 sm:flex-row' : 'group flex flex-col'}>
      <div className={featured ? 'relative aspect-[2/3] w-full shrink-0 overflow-hidden rounded-[3px] sm:w-36' : 'relative mb-3 aspect-[2/3] w-full overflow-hidden rounded-[3px]'}>
        {book.coverImage ? (
          <img src={book.coverImage} alt={book.title} className='h-full w-full object-cover' />
        ) : (
          <div
            className='flex h-full w-full flex-col justify-between p-3'
            style={{ backgroundColor: tone.bg, color: tone.fg }}
          >
            <span className='text-[10px] uppercase tracking-widest opacity-70'>
              {book.category}
            </span>
            <div>
              <h4 className='font-serif text-xl font-bold leading-tight'>{book.title}</h4>
              <p className='mt-1 text-[11px] opacity-80'>{book.author}</p>
              <div className='mt-2 h-px w-8 opacity-50' style={{ backgroundColor: tone.fg }} />
            </div>
          </div>
        )}

        <div className='absolute right-1.5 top-1.5 flex items-center gap-1'>
          <button
            type='button'
            onClick={handleCopyLink}
            title={copied ? 'Tersalin!' : 'Salin Tautan'}
            className='rounded-[3px] bg-black/40 p-1 text-white/90 backdrop-blur-sm transition hover:bg-black/60'
          >
            {copied ? <Check className='h-3.5 w-3.5' /> : <Link2 className='h-3.5 w-3.5' />}
          </button>
          <button
            type='button'
            onClick={() => toggleBookmarkBook(book.id)}
            title={isBookmarked ? 'Hapus Simpanan' : 'Simpan'}
            className={`rounded-[3px] p-1 backdrop-blur-sm transition ${
              isBookmarked ? 'bg-gold text-white' : 'bg-black/40 text-white/90 hover:bg-black/60'
            }`}
          >
            <Bookmark className='h-3.5 w-3.5' />
          </button>
        </div>
      </div>

      <div className={featured ? 'flex flex-1 flex-col justify-center' : 'flex flex-1 flex-col'}>
        <h3 className='line-clamp-1 font-serif text-[15px] font-semibold text-mist transition-colors group-hover:text-gold'>
          {book.title}
        </h3>
        <p className='mt-0.5 text-xs text-mist-dim'>oleh {book.author}</p>
        {featured ? (
          <p className='mt-2 line-clamp-2 text-xs leading-relaxed text-mist-dim'>{book.synopsis}</p>
        ) : null}

        <div className='mt-2 flex items-center gap-3 border-t border-ink-line pt-2 text-[11px] text-mist-faint'>
          <span className='inline-flex items-center gap-1'>
            <Star className='h-3 w-3 text-gold' />
            {Number(book.rating ?? 5).toFixed(1)}
          </span>
          <button
            type='button'
            onClick={() => toggleLikeBook(book.id)}
            className={`inline-flex items-center gap-1 transition-colors ${
              isLiked ? 'text-gold' : 'hover:text-mist'
            }`}
            title='Sukai'
          >
            <Heart className={`h-3 w-3 ${isLiked ? 'fill-gold' : ''}`} />
            {Number(book.likes ?? 0)}
          </button>
          <span className='inline-flex items-center gap-1'>
            <Eye className='h-3 w-3' />
            {Number(book.views ?? 0).toLocaleString('id-ID')}
          </span>
          <span className='ml-auto'>{totalPages} hal.</span>
        </div>

        <div className='mt-2 flex items-center justify-between'>
          {isMine ? (
            <Link
              href={`/editor?bookId=${encodeURIComponent(book.id)}`}
              onClick={() => setActiveBookId(book.id)}
              className='inline-flex items-center gap-1 text-[11px] font-medium text-mist-dim transition-colors hover:text-gold'
            >
              <PenTool className='h-3 w-3' />
              Edit
            </Link>
          ) : (
            <span />
          )}
          <Link
            href={`/reader?bookId=${encodeURIComponent(book.id)}`}
            onClick={() => setActiveBookId(book.id)}
            className='inline-flex items-center gap-1 text-[11px] font-semibold text-gold transition-colors hover:opacity-80'
          >
            Baca
            <ArrowRight className='h-3.5 w-3.5' />
          </Link>
        </div>
      </div>
    </article>
  );
}
