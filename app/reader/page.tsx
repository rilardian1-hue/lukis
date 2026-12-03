'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CloudRain,
  Columns2,
  CopyPlus,
  Eye,
  Heart,
  Highlighter,
  List,
  Maximize2,
  MessageSquare,
  Moon,
  PenTool,
  Play,
  Printer,
  Send,
  Share2,
  Shuffle,
  Square,
  Star,
  Sun,
  Trash2,
  UserPlus,
  Volume2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useKertasLoka } from '@/components/providers/KertasLokaProvider';
import { printBookAsRealBook } from '@/lib/bookPrint';
import {
  FONT_OPTIONS,
  PAPER_BG_OPTIONS,
  sanitizeHtml,
  stripHtmlToText,
} from '@/lib/store';
import { isPageOverflowing, splitOverflowContent } from '@/lib/pagination';
import type { BookComment, BookPage } from '@/lib/types';

type ReaderSlot =
  | {
      kind: 'cover';
      title: string;
      author: string;
      category: string;
      genre: string;
      coverGradient?: string;
      coverColor: string;
      coverImage?: string;
    }
  | { kind: 'page'; page: BookPage };

export default function ReaderPage() {
  const router = useRouter();
  const {
    user,
    books,
    activeBook,
    setActiveBookId,
    createBook,
    profile,
    settings,
    updateSettings,
    toggleLikeBook,
    toggleBookmarkBook,
    rateBook,
    incrementBookViews,
    toggleFollowAuthor,
    loadComments,
    postComment,
    removeComment,
    loginWithGoogle,
    showToast,
  } = useKertasLoka();

  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);
  const [comments, setComments] = useState<BookComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const [autoFlip, setAutoFlip] = useState(false);
  const [rainOn, setRainOn] = useState(false);
  const [nightPaper, setNightPaper] = useState(false);
  const [ttsRate, setTtsRate] = useState<number>(1);
  const [eyeCareOn, setEyeCareOn] = useState(false);
  const [highlights, setHighlights] = useState<Array<{ id: string; text: string; page: string }>>([]);
  const [highlightsOpen, setHighlightsOpen] = useState(false);
  const viewedBookRef = useRef<string | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const rainCtxRef = useRef<AudioContext | null>(null);
  const readerContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('bookId');
    if (id && books.some((b) => b.id === id)) {
      setActiveBookId(id);
    }
  }, [books, setActiveBookId]);

  const book = activeBook;

  useEffect(() => {
    if (!book) return;
    try {
      const savedMap = JSON.parse(localStorage.getItem('kertasloka_last_read_v2') || '{}');
      const savedIdx = Number(savedMap[book.id] || 0);
      setSpreadIndex(Number.isFinite(savedIdx) ? savedIdx : 0);

      const hlMap = JSON.parse(localStorage.getItem('kertasloka_highlights_v2') || '{}');
      setHighlights(Array.isArray(hlMap[book.id]) ? hlMap[book.id] : []);

      const hist: Array<{ id: string; title: string; author: string; at: string }> = JSON.parse(
        localStorage.getItem('kertasloka_reading_history_v2') || '[]'
      );
      const nextHist = [
        { id: book.id, title: book.title, author: book.author, at: new Date().toLocaleDateString('id-ID') },
        ...hist.filter((h) => h.id !== book.id),
      ].slice(0, 10);
      localStorage.setItem('kertasloka_reading_history_v2', JSON.stringify(nextHist));
    } catch {
      setSpreadIndex(0);
    }

    if (viewedBookRef.current !== book.id) {
      viewedBookRef.current = book.id;
      incrementBookViews(book.id);
    }
    loadComments(book.id).then((list) => {
      setComments(list);
    });
  }, [book?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!eyeCareOn) return;
    const t = setInterval(() => {
      showToast('Pengingat Mata 20-20-20: Istirahatkan mata 20 detik ke objek jauh.');
    }, 20 * 60 * 1000);
    return () => clearInterval(t);
  }, [eyeCareOn, showToast]);

  useEffect(() => {
    return () => {
      if (rainCtxRef.current) {
        rainCtxRef.current.close().catch(() => {});
        rainCtxRef.current = null;
      }
    };
  }, []);

  const slots: ReaderSlot[] = useMemo(() => {
    if (!book) return [];
    const coverSlot: ReaderSlot = {
      kind: 'cover',
      title: book.title,
      author: book.author,
      category: book.category,
      genre: book.genre,
      coverGradient: book.coverGradient,
      coverColor: book.coverColor,
      coverImage: book.coverImage,
    };
    const pageSlots: ReaderSlot[] = [];
    for (const page of book.pages || []) {
      if (page.type === 'chapter' && !page.content.includes('<img') && isPageOverflowing(page.content)) {
        const { currentHtml, overflowChunks } = splitOverflowContent(page.content);
        pageSlots.push({ kind: 'page', page: { ...page, content: currentHtml } });
        overflowChunks.forEach((chunk, i) => {
          pageSlots.push({
            kind: 'page',
            page: {
              ...page,
              id: `${page.id}_auto_${i}`,
              label: `${page.label}.${i + 2}`,
              title: `${page.title} (${i + 2})`,
              content: chunk,
            },
          });
        });
      } else {
        pageSlots.push({ kind: 'page', page });
      }
    }
    return [coverSlot, ...pageSlots];
  }, [book]);

  const isSingleMode = settings.readerSpreadMode === 'single';
  const stepSize = isSingleMode ? 1 : 2;
  const maxIndex = Math.max(0, Math.ceil(slots.length / stepSize) - 1);
  const safeSpread = Math.min(spreadIndex, maxIndex);

  const leftSlot = slots[safeSpread * stepSize] || null;
  const rightSlot = isSingleMode ? null : slots[safeSpread * stepSize + 1] || null;

  const playPageSound = useCallback(() => {
    if (!settings.soundFxEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {
      // ignore
    }
  }, [settings.soundFxEnabled]);

  const goToSpread = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(maxIndex, target));
      if (clamped === safeSpread) return;
      setFlipDirection(clamped > safeSpread ? 'next' : 'prev');
      playPageSound();
      setSpreadIndex(clamped);
      if (book && typeof window !== 'undefined') {
        try {
          const savedMap = JSON.parse(localStorage.getItem('kertasloka_last_read_v2') || '{}');
          savedMap[book.id] = clamped;
          localStorage.setItem('kertasloka_last_read_v2', JSON.stringify(savedMap));
        } catch {
          // ignore
        }
      }
      setTimeout(() => setFlipDirection(null), 260);
    },
    [book, maxIndex, playPageSound, safeSpread]
  );

  useEffect(() => {
    if (!autoFlip) return;
    const t = setInterval(() => {
      if (safeSpread >= maxIndex) {
        setAutoFlip(false);
        return;
      }
      goToSpread(safeSpread + 1);
    }, 6000);
    return () => clearInterval(t);
  }, [autoFlip, goToSpread, maxIndex, safeSpread]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'INPUT'
      ) {
        return;
      }
      if (e.key === 'ArrowRight') goToSpread(safeSpread + 1);
      if (e.key === 'ArrowLeft') goToSpread(safeSpread - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToSpread, safeSpread]);

  const handleToggleRain = () => {
    if (rainOn) {
      if (rainCtxRef.current) {
        rainCtxRef.current.close().catch(() => {});
        rainCtxRef.current = null;
      }
      setRainOn(false);
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.08;
      }
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = buffer;
      whiteNoise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 650;

      const gain = ctx.createGain();
      gain.gain.value = 0.25;

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start(0);

      rainCtxRef.current = ctx;
      setRainOn(true);
      showToast('Suara hujan lembut diaktifkan.');
    } catch {
      showToast('Audio tidak didukung di browser ini.');
    }
  };

  const handleToggleTts = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      showToast('Browser ini belum mendukung fitur suara (TTS).');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const textParts: string[] = [];
    if (leftSlot?.kind === 'page') {
      textParts.push(`${leftSlot.page.title}. ${stripHtmlToText(leftSlot.page.content)}`);
    }
    if (rightSlot?.kind === 'page') {
      textParts.push(`${rightSlot.page.title}. ${stripHtmlToText(rightSlot.page.content)}`);
    }
    const spoken = textParts.join(' ').trim();
    if (!spoken) {
      showToast('Tidak ada teks untuk dibacakan di halaman ini.');
      return;
    }
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = 'id-ID';
    utter.rate = ttsRate;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
  };

  const handleSaveHighlight = () => {
    if (!book) return;
    const sel = window.getSelection()?.toString().trim();
    const fallback =
      leftSlot?.kind === 'page' ? stripHtmlToText(leftSlot.page.content).slice(0, 140) : '';
    const quote = sel || fallback;
    if (!quote) {
      showToast('Pilih/blok teks kutipan terlebih dahulu.');
      return;
    }
    const pageLabel = leftSlot?.kind === 'page' ? leftSlot.page.label : 'Sampul';
    const next = [{ id: `hl_${Date.now()}`, text: quote, page: pageLabel }, ...highlights].slice(0, 20);
    setHighlights(next);
    try {
      const hlMap = JSON.parse(localStorage.getItem('kertasloka_highlights_v2') || '{}');
      hlMap[book.id] = next;
      localStorage.setItem('kertasloka_highlights_v2', JSON.stringify(hlMap));
    } catch {
      // ignore
    }
    showToast('Kutipan disimpan ke Sorotan Favorit.');
  };

  const handleSurpriseMe = () => {
    if (maxIndex <= 0) return;
    const rnd = Math.floor(Math.random() * (maxIndex + 1));
    goToSpread(rnd);
    showToast(`Melompat ke halaman acak (${rnd + 1}/${maxIndex + 1}).`);
  };

  const handleShare = async () => {
    if (!book) return;
    const url = `${window.location.origin}/reader?bookId=${encodeURIComponent(book.id)}`;
    try {
      await navigator.clipboard.writeText(`${book.title} — oleh ${book.author}\n${url}`);
      showToast('Tautan buku disalin ke clipboard.');
    } catch {
      showToast(url);
    }
  };

  const handleCopyPromo = async () => {
    if (!book) return;
    const url = `${window.location.origin}/reader?bookId=${encodeURIComponent(book.id)}`;
    const promo = `Baca "${book.title}" oleh ${book.author} (${book.category} · ${book.genre}) di Xianlywrts!\n\n"${book.synopsis}"\n\nBaca sekarang: ${url}`;
    try {
      await navigator.clipboard.writeText(promo);
      showToast('Teks promosi & sinopsis berhasil disalin.');
    } catch {
      showToast(promo);
    }
  };

  const handleRemix = async () => {
    if (!book) return;
    await createBook({
      title: `${book.title} (Remix)`,
      author: profile.penName || profile.displayName || 'Penulis',
      category: book.category,
      genre: book.genre,
      synopsis: book.synopsis,
      coverGradient: book.coverGradient || '',
      coverColor: book.coverColor,
    });
  };

  const handleFullscreen = () => {
    if (!readerContainerRef.current) return;
    if (!document.fullscreenElement) {
      readerContainerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!book || !commentText.trim() || sendingComment) return;
    setSendingComment(true);
    try {
      const created = await postComment(book.id, commentText);
      if (created) {
        setComments((prev) => [created, ...prev]);
        setCommentText('');
      }
    } finally {
      setSendingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!book) return;
    await removeComment(book.id, commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  if (!book) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#121212] p-6 text-zinc-200">
        <p className="font-serif text-xl">Buku tidak ditemukan.</p>
        <Link
          href="/"
          className="mt-4 rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  const basePaper = PAPER_BG_OPTIONS.find((x) => x.id === book.paperBg) || PAPER_BG_OPTIONS[1];
  const paperBg = nightPaper ? PAPER_BG_OPTIONS[2] : basePaper;
  const fontOpt = FONT_OPTIONS.find((x) => x.id === book.fontFamily) || FONT_OPTIONS[0];
  const isLiked = profile.likedBookIds.includes(book.id);
  const isBookmarked = profile.bookmarkedBookIds.includes(book.id);
  const isFollowing = profile.followingAuthors.includes(book.author);
  const myRating = profile.ratedBooks[book.id] || 0;
  const isMine = Boolean(book.isMine || (user && book.ownerUid === user.uid));
  const progressPct = maxIndex > 0 ? Math.round((safeSpread / maxIndex) * 100) : 100;

  const renderSlot = (slot: ReaderSlot | null, side: 'left' | 'right') => {
    if (!slot) {
      return (
        <div
          className="flex h-full items-center justify-center p-8 text-xs opacity-40"
          style={{ backgroundColor: paperBg.bg, color: paperBg.text }}
        >
          Akhir Halaman
        </div>
      );
    }

    if (slot.kind === 'cover') {
      return (
        <div
          className="relative flex h-full flex-col justify-between p-8 text-white"
          style={{
            background: slot.coverImage
              ? `url(${slot.coverImage}) center/cover no-repeat`
              : slot.coverGradient || slot.coverColor || '#292524',
          }}
        >
          <span className="inline-block w-fit rounded bg-black/45 px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest backdrop-blur-sm">
            {slot.category} · {slot.genre}
          </span>
          <div>
            <h2 className="font-serif text-3xl font-bold leading-tight drop-shadow">
              {slot.title}
            </h2>
            <p className="mt-2 text-sm text-white/85">oleh {slot.author}</p>
          </div>
          <p className="text-[11px] uppercase tracking-widest text-white/70">
            Edisi Digital Xianlywrts
          </p>
        </div>
      );
    }

    const p = slot.page;
    return (
      <div
        className="relative flex h-full flex-col justify-between p-6 sm:p-8"
        style={{
          backgroundColor: paperBg.bg,
          color: paperBg.text,
          fontFamily: fontOpt.css,
        }}
      >
        <div className="flex items-center justify-between border-b border-current/10 pb-2 text-[11px] opacity-60">
          <span className="truncate">{p.title}</span>
          <span>Hal. {p.label}</span>
        </div>

        <div
          className="my-4 flex-1 overflow-hidden leading-relaxed"
          style={{
            fontSize: `${book.fontSize || 16}px`,
            lineHeight: book.lineHeight || 1.75,
          }}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(p.content) }}
        />

        {p.type === 'back' && (book.contributors?.illustrator || book.contributors?.editor) && (
          <div className="mb-2 rounded border border-current/10 p-2 text-[11px] opacity-75">
            {book.contributors?.editor && <p>Editor: {book.contributors.editor}</p>}
            {book.contributors?.illustrator && <p>Ilustrator: {book.contributors.illustrator}</p>}
          </div>
        )}

        {settings.showPageNumbers && (
          <div className="border-t border-current/10 pt-2 text-center text-[11px] opacity-55">
            — {p.label} —
          </div>
        )}

        <button
          type="button"
          onClick={() => goToSpread(side === 'left' ? safeSpread - 1 : safeSpread + 1)}
          className="absolute bottom-2 right-2 h-8 w-8 cursor-pointer opacity-0 hover:opacity-30"
          title={side === 'left' ? 'Balik ke Halaman Sebelumnya' : 'Balik ke Halaman Berikutnya'}
          aria-label="Sudut lipatan halaman"
        />
      </div>
    );
  };

  return (
    <div ref={readerContainerRef} className="min-h-screen bg-[#121212] text-zinc-100">
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#1A1A1A] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
          <div>
            <h1 className="font-serif text-base font-semibold text-zinc-100 sm:text-lg">
              {book.title}
            </h1>
            <p className="text-[11px] text-zinc-400">
              oleh {book.author} · Progres {progressPct}%
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTocOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/5"
            title="Daftar Isi"
          >
            <List className="h-3.5 w-3.5 text-amber-500" />
            <span className="hidden md:inline">Daftar Isi</span>
          </button>

          <button
            type="button"
            onClick={() => setNightPaper((v) => !v)}
            className="rounded-md border border-white/10 p-1.5 text-zinc-300 hover:bg-white/5"
            title="Mode Baca Malam Cepat"
          >
            {nightPaper ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleToggleRain}
            className={`rounded-md border p-1.5 ${
              rainOn
                ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                : 'border-white/10 text-zinc-300 hover:bg-white/5'
            }`}
            title="Suara Hujan Ambient"
          >
            <CloudRain className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setAutoFlip((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-xs ${
              autoFlip
                ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                : 'border-white/10 text-zinc-300 hover:bg-white/5'
            }`}
            title="Putar Otomatis Halaman"
          >
            <Play className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleToggleTts}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs ${
              isSpeaking
                ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                : 'border-white/10 text-zinc-300 hover:bg-white/5'
            }`}
            title="Bacakan Halaman (TTS)"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setTtsRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 0.8 : 1))}
            className="hidden rounded-md border border-white/10 px-2 py-1.5 text-[11px] text-zinc-300 hover:bg-white/5 sm:inline-flex"
            title="Kecepatan Suara TTS"
          >
            {ttsRate}x
          </button>

          <button
            type="button"
            onClick={handleSurpriseMe}
            className="rounded-md border border-white/10 p-1.5 text-zinc-300 hover:bg-white/5"
            title="Lompat Halaman Acak (Surprise Me)"
          >
            <Shuffle className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setEyeCareOn((v) => !v);
              showToast(!eyeCareOn ? 'Pengingat mata 20-20-20 aktif.' : 'Pengingat mata dimatikan.');
            }}
            className={`hidden rounded-md border p-1.5 sm:inline-flex ${
              eyeCareOn
                ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                : 'border-white/10 text-zinc-300 hover:bg-white/5'
            }`}
            title="Pengingat Istirahat Mata (20-20-20)"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleSaveHighlight}
            className="rounded-md border border-white/10 p-1.5 text-zinc-300 hover:bg-white/5"
            title="Simpan Kutipan Favorit"
          >
            <Highlighter className="h-3.5 w-3.5 text-amber-400" />
          </button>

          <button
            type="button"
            onClick={() => setHighlightsOpen((v) => !v)}
            className="hidden rounded-md border border-white/10 px-2 py-1.5 text-[11px] text-zinc-300 hover:bg-white/5 md:inline-flex"
            title="Lihat Kutipan Tersimpan"
          >
            Kutipan ({highlights.length})
          </button>

          <button
            type="button"
            onClick={() =>
              updateSettings({
                readerSpreadMode: isSingleMode ? 'double' : 'single',
              })
            }
            className="rounded-md border border-white/10 p-1.5 text-zinc-300 hover:bg-white/5"
            title="Mode 1 / 2 Halaman"
          >
            <Columns2 className="h-3.5 w-3.5" />
          </button>

          <div className="hidden items-center gap-1 rounded-md border border-white/10 bg-[#121212] px-1.5 py-1 lg:flex">
            <button
              type="button"
              onClick={() =>
                updateSettings({ readerZoom: Math.max(85, settings.readerZoom - 10) })
              }
              className="p-0.5 text-zinc-400 hover:text-zinc-100"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 text-[11px] text-zinc-300">{settings.readerZoom}%</span>
            <button
              type="button"
              onClick={() =>
                updateSettings({ readerZoom: Math.min(115, settings.readerZoom + 10) })
              }
              className="p-0.5 text-zinc-400 hover:text-zinc-100"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="rounded-md border border-white/10 p-1.5 text-zinc-300 hover:bg-white/5"
            title="Bagikan Tautan"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCopyPromo}
            className="hidden rounded-md border border-white/10 px-2 py-1.5 text-[11px] text-zinc-300 hover:bg-white/5 lg:inline-flex"
            title="Salin Ringkasan Promosi Buku"
          >
            Promo
          </button>

          <button
            type="button"
            onClick={() => {
              if (!printBookAsRealBook(book)) {
                showToast('Izinkan popup browser untuk mencetak buku.');
              }
            }}
            className="hidden rounded-md border border-white/10 p-1.5 text-zinc-300 hover:bg-white/5 sm:inline-flex"
            title="Cetak Buku Fisik / PDF"
          >
            <Printer className="h-3.5 w-3.5 text-amber-500" />
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="hidden rounded-md border border-white/10 p-1.5 text-zinc-300 hover:bg-white/5 sm:inline-flex"
            title="Layar Penuh"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleRemix}
            className="hidden items-center gap-1 rounded-md border border-white/10 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/5 md:inline-flex"
            title="Duplikat / Remix ke Draf Saya"
          >
            <CopyPlus className="h-3.5 w-3.5 text-amber-500" />
            Remix
          </button>

          {isMine && (
            <Link
              href={`/editor?bookId=${encodeURIComponent(book.id)}`}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/5"
            >
              <PenTool className="h-3.5 w-3.5 text-amber-500" />
              Edit
            </Link>
          )}
        </div>
      </header>

      {highlightsOpen && (
        <div className="mx-auto mt-3 max-w-5xl rounded-lg border border-white/10 bg-[#1A1A1A] p-4 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-serif text-sm font-semibold text-zinc-100">
              Kutipan Favorit Tersimpan ({highlights.length})
            </h2>
            <button
              type="button"
              onClick={() => setHighlightsOpen(false)}
              className="text-xs text-zinc-400 hover:text-zinc-100"
            >
              Tutup
            </button>
          </div>
          {highlights.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Blok teks di halaman lalu klik ikon stabilo untuk menyimpan kutipan favorit.
            </p>
          ) : (
            <div className="max-h-48 space-y-2 overflow-y-auto">
              {highlights.map((h) => (
                <div key={h.id} className="rounded border border-white/5 bg-[#121212] p-2.5 text-xs">
                  <p className="italic text-zinc-200">&ldquo;{h.text}&rdquo;</p>
                  <p className="mt-1 text-[10px] text-amber-400">Hal. {h.page}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tocOpen && (
        <div className="mx-auto mt-3 max-w-5xl rounded-lg border border-white/10 bg-[#1A1A1A] p-4 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-serif text-sm font-semibold text-zinc-100">
              Daftar Isi Interaktif
            </h2>
            <button
              type="button"
              onClick={() => setTocOpen(false)}
              className="text-xs text-zinc-400 hover:text-zinc-100"
            >
              Tutup
            </button>
          </div>
          <div className="grid max-h-48 gap-1.5 overflow-y-auto sm:grid-cols-2 md:grid-cols-3">
            {slots.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  goToSpread(Math.floor(idx / stepSize));
                  setTocOpen(false);
                }}
                className="truncate rounded border border-white/5 bg-[#121212] px-3 py-1.5 text-left text-xs text-zinc-300 hover:border-amber-500/40"
              >
                {s.kind === 'cover' ? 'Sampul Depan' : `${s.page.label}. ${s.page.title}`}
              </button>
            ))}
          </div>
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div
          className="mx-auto transition-transform duration-200"
          style={{
            transform: `scale(${settings.readerZoom / 100})`,
            transformOrigin: 'top center',
            filter: `brightness(${settings.readerBrightness}%)`,
            marginBottom: settings.readerZoom > 100 ? `${(settings.readerZoom - 100) * 7}px` : undefined,
          }}
        >
          <div
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartXRef.current === null) return;
              const diff = e.changedTouches[0].clientX - touchStartXRef.current;
              if (diff > 50) goToSpread(safeSpread - 1);
              if (diff < -50) goToSpread(safeSpread + 1);
              touchStartXRef.current = null;
            }}
            className={`mx-auto grid overflow-hidden rounded-lg border border-white/10 shadow-2xl transition-all duration-300 [perspective:1400px] ${
              isSingleMode ? 'max-w-2xl grid-cols-1' : 'max-w-6xl grid-cols-1 md:grid-cols-2'
            } ${
              flipDirection === 'next'
                ? '[transform:rotateY(-4deg)] opacity-90'
                : flipDirection === 'prev'
                  ? '[transform:rotateY(4deg)] opacity-90'
                  : 'opacity-100'
            }`}
            style={{ height: '660px' }}
          >
            <div className="h-full overflow-hidden border-b border-black/15 shadow-inner md:border-b-0 md:border-r">
              {renderSlot(leftSlot, 'left')}
            </div>
            {!isSingleMode && (
              <div className="hidden h-full overflow-hidden shadow-inner md:block">
                {renderSlot(rightSlot, 'right')}
              </div>
            )}
          </div>
        </div>

        <div className="mx-auto mt-5 flex max-w-5xl flex-wrap items-center justify-between gap-2 rounded-lg border border-white/5 bg-[#1A1A1A] px-4 py-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safeSpread === 0}
              onClick={() => goToSpread(0)}
              className="rounded-md border border-white/15 p-2 text-zinc-300 hover:bg-white/5 disabled:opacity-40"
              title="Halaman Pertama"
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={safeSpread === 0}
              onClick={() => goToSpread(safeSpread - 1)}
              className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/5 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>
          </div>

          <div className="flex flex-1 items-center gap-3 px-2">
            <input
              type="range"
              min={0}
              max={maxIndex}
              value={safeSpread}
              onChange={(e) => goToSpread(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
            <span className="shrink-0 text-xs text-zinc-400">
              {safeSpread + 1}/{maxIndex + 1}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safeSpread >= maxIndex}
              onClick={() => goToSpread(safeSpread + 1)}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-3 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-40"
            >
              Berikutnya
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={safeSpread >= maxIndex}
              onClick={() => goToSpread(maxIndex)}
              className="rounded-md border border-white/15 p-2 text-zinc-300 hover:bg-white/5 disabled:opacity-40"
              title="Halaman Terakhir"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <section className="mx-auto mt-6 flex max-w-5xl flex-wrap items-center justify-between gap-4 rounded-lg border border-white/5 bg-[#1A1A1A] p-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => toggleLikeBook(book.id)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                isLiked
                  ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                  : 'border-white/15 bg-[#121212] text-zinc-300 hover:bg-white/5'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-400' : ''}`} />
              Sukai ({book.likes})
            </button>

            <button
              type="button"
              onClick={() => toggleBookmarkBook(book.id)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                isBookmarked
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-white/15 bg-[#121212] text-zinc-300 hover:bg-white/5'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              {isBookmarked ? 'Tersimpan' : 'Simpan'}
            </button>

            <button
              type="button"
              onClick={() => toggleFollowAuthor(book.author)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                isFollowing
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-white/15 bg-[#121212] text-zinc-300 hover:bg-white/5'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              {isFollowing ? 'Mengikuti Penulis' : 'Ikuti Penulis'}
            </button>

            <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
              <Eye className="h-3.5 w-3.5" />
              {book.views.toLocaleString('id-ID')} dibaca
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Rating ({book.rating.toFixed(1)}):</span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => rateBook(book.id, star)}
                  title={`Beri ${star} bintang`}
                  className="p-0.5 transition hover:scale-110"
                >
                  <Star
                    className={`h-4 w-4 ${
                      star <= (myRating || Math.round(book.rating))
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-zinc-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto mt-6 max-w-5xl rounded-lg border border-white/5 bg-[#1A1A1A] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-amber-500" />
              <h2 className="font-serif text-lg font-semibold text-zinc-100">
                Ulasan &amp; Komentar Pembaca ({comments.length})
              </h2>
            </div>
            {!user && (
              <button
                type="button"
                onClick={loginWithGoogle}
                className="text-xs font-medium text-amber-500 hover:text-amber-400"
              >
                Login Google untuk sinkron komentar Cloud
              </button>
            )}
          </div>

          <form onSubmit={handleSubmitComment} className="mb-5 flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Tulis ulasan atau komentar Anda untuk karya ini..."
              className="flex-1 rounded-md border border-white/10 bg-[#121212] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/50 focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              disabled={sendingComment || !commentText.trim()}
              className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Kirim
            </button>
          </form>

          {comments.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Belum ada komentar. Jadilah pembaca pertama yang meninggalkan ulasan.
            </p>
          ) : (
            <div className="space-y-3">
              {comments.map((cm) => {
                const canDelete = Boolean(
                  (user && cm.authorUid === user.uid) || isMine || cm.authorUid === 'local'
                );
                return (
                  <div
                    key={cm.id}
                    className="flex items-start justify-between gap-3 rounded-md border border-white/5 bg-[#121212] p-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-zinc-200">{cm.author}</span>
                        <span className="text-zinc-500">· {cm.date}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-300">{cm.text}</p>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(cm.id)}
                        className="text-zinc-500 hover:text-rose-400"
                        title="Hapus komentar"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
