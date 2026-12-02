import Link from 'next/link';
import { ArrowRight, BookOpen, Eye, Star } from 'lucide-react';
import type { Book } from '@/lib/types';

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-white/5 bg-[#1E1E1E] transition-transform duration-200 hover:-translate-y-1 hover:border-white/10">
      <div
        className="flex h-44 flex-col justify-between border-b border-white/5 p-4"
        style={{ backgroundColor: book.coverColor || '#262626' }}
      >
        <div className="flex items-center justify-between text-[11px] font-medium text-zinc-300">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-black/35 px-2 py-0.5">
            <BookOpen className="h-3 w-3 text-amber-500" />
            <span>{book.category}</span>
          </span>
          <span className="text-zinc-400">{book.genre}</span>
        </div>

        <div className="space-y-1">
          <span className="text-[10px] uppercase tracking-widest text-amber-500/90">
            {book.status} · {book.pagesCount} Hal
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between space-y-4 p-4">
        <div className="space-y-1.5">
          <h3 className="font-serif text-lg font-semibold leading-snug text-zinc-100 line-clamp-1">
            {book.title}
          </h3>
          <p className="text-xs text-zinc-400">Oleh {book.author}</p>
          <p className="pt-1 text-xs leading-relaxed text-zinc-400 line-clamp-2">
            {book.synopsis}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/5 pt-3">
          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-amber-500" />
              <span>{book.rating.toFixed(1)}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              <span>{book.views.toLocaleString('id-ID')}</span>
            </span>
          </div>

          <Link
            href="/reader"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-amber-500/60 hover:text-amber-400 cursor-pointer"
          >
            <span>Baca 3D</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </article>
  );
}

