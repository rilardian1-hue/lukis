'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Circle,
  Contrast,
  Download,
  Eraser,
  FlipHorizontal,
  Grid3x3,
  ImagePlus,
  MessageCircle,
  Minus,
  PaintBucket,
  Pen,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Type,
  X,
} from 'lucide-react';

type DrawTool = 'brush' | 'eraser' | 'line' | 'rect' | 'circle' | 'spray';
const INK_SWATCHES = ['#18181b', '#dc2626', '#2563eb', '#d97706', '#059669', '#7c3aed'];

interface RichCanvasStudioProps {
  onClose: () => void;
  onInsertImage: (dataUrl: string) => void;
}

export function RichCanvasStudio({ onClose, onInsertImage }: RichCanvasStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tool, setTool] = useState<DrawTool>('brush');
  const [color, setColor] = useState('#18181b');
  const [brushSize, setBrushSize] = useState(4);
  const [showGrid, setShowGrid] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [textInput, setTextInput] = useState('');
  const drawingRef = useRef(false);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const snapshotRef = useRef<ImageData | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHistory([canvas.toDataURL('image/png')]);
  }, []);

  const pushHistory = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory((prev) => [...prev.slice(-14), canvas.toDataURL('image/png')]);
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getCoords(e);
    drawingRef.current = true;
    startPosRef.current = pos;
    snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);

    if (tool === 'brush' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
      ctx.lineWidth = tool === 'eraser' ? brushSize * 3 : brushSize;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current || !startPosRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pos = getCoords(e);

    if (tool === 'brush' || tool === 'eraser') {
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      return;
    }

    if (tool === 'spray') {
      ctx.fillStyle = color;
      for (let i = 0; i < 14; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * brushSize * 3;
        const sx = pos.x + Math.cos(angle) * radius;
        const sy = pos.y + Math.sin(angle) * radius;
        ctx.fillRect(sx, sy, 1.8, 1.8);
      }
      return;
    }

    if (snapshotRef.current) {
      ctx.putImageData(snapshotRef.current, 0, 0);
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    const { x: sx, y: sy } = startPosRef.current;

    if (tool === 'line') {
      ctx.moveTo(sx, sy);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === 'rect') {
      ctx.strokeRect(sx, sy, pos.x - sx, pos.y - sy);
    } else if (tool === 'circle') {
      const rx = Math.abs(pos.x - sx) / 2;
      const ry = Math.abs(pos.y - sy) / 2;
      const cx = (sx + pos.x) / 2;
      const cy = (sy + pos.y) / 2;
      ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    startPosRef.current = null;
    snapshotRef.current = null;
    pushHistory();
  };

  const handleUndo = () => {
    if (history.length <= 1 || !canvasRef.current) return;
    const nextHistory = history.slice(0, -1);
    const prevUrl = nextHistory[nextHistory.length - 1];
    const img = new Image();
    img.onload = () => {
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx || !canvasRef.current) return;
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      ctx.drawImage(img, 0, 0);
      setHistory(nextHistory);
    };
    img.src = prevUrl;
  };

  const handleFillBg = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    pushHistory();
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    pushHistory();
  };

  const handleAddText = () => {
    if (!textInput.trim() || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = color;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(textInput.trim(), 36, 60);
    setTextInput('');
    pushHistory();
  };

  const handleFlipHorizontal = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const temp = document.createElement('canvas');
    temp.width = canvas.width;
    temp.height = canvas.height;
    temp.getContext('2d')?.drawImage(canvas, 0, 0);
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(temp, 0, 0);
    ctx.restore();
    pushHistory();
  };

  const handleMonochrome = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const avg = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const bw = avg > 175 ? 255 : avg < 95 ? 20 : avg;
      d[i] = bw;
      d[i + 1] = bw;
      d[i + 2] = bw;
    }
    ctx.putImageData(img, 0, 0);
    pushHistory();
  };

  const handleStampBubble = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(220, 120, 95, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(190, 164);
    ctx.lineTo(165, 195);
    ctx.lineTo(220, 168);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    pushHistory();
  };

  const handleDownloadPng = () => {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = `xianlywrts-sketsa-${Date.now()}.png`;
    a.click();
  };

  const handleInsert = () => {
    if (!canvasRef.current) return;
    onInsertImage(canvasRef.current.toDataURL('image/png'));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-4xl rounded-lg border border-white/10 bg-[#1A1A1A] p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-serif text-lg font-semibold text-zinc-100">
            Kanvas Ilustrasi &amp; Panel Manga
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-b border-white/10 pb-3 text-xs">
          {[
            { id: 'brush', label: 'Kuas', icon: Pen },
            { id: 'spray', label: 'Bintang', icon: Sparkles },
            { id: 'eraser', label: 'Hapus', icon: Eraser },
            { id: 'line', label: 'Garis', icon: Minus },
            { id: 'rect', label: 'Panel', icon: Square },
            { id: 'circle', label: 'Balon', icon: Circle },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTool(t.id as DrawTool)}
                className={`inline-flex items-center gap-1 rounded border px-2.5 py-1.5 ${
                  tool === t.id
                    ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                    : 'border-white/10 bg-[#121212] text-zinc-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}

          <div className="flex items-center gap-1">
            {INK_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setColor(swatch)}
                className={`h-6 w-6 rounded border ${
                  color === swatch ? 'border-amber-400 ring-1 ring-amber-400' : 'border-white/20'
                }`}
                style={{ backgroundColor: swatch }}
                title={`Tinta ${swatch}`}
              />
            ))}
          </div>

          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-8 w-9 cursor-pointer rounded border border-white/10 bg-[#121212]"
            title="Pilih Warna"
          />

          <input
            type="range"
            min={1}
            max={20}
            value={brushSize}
            onChange={(e) => setBrushSize(Number(e.target.value))}
            className="w-24 accent-amber-500"
            title="Ketebalan Garis"
          />

          <button
            type="button"
            onClick={handleFillBg}
            className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#121212] px-2.5 py-1.5 text-zinc-300 hover:bg-white/5"
          >
            <PaintBucket className="h-3.5 w-3.5" />
            Isi
          </button>

          <button
            type="button"
            onClick={() => setShowGrid((v) => !v)}
            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1.5 ${
              showGrid
                ? 'border-amber-500 bg-amber-500/20 text-amber-300'
                : 'border-white/10 bg-[#121212] text-zinc-300'
            }`}
          >
            <Grid3x3 className="h-3.5 w-3.5" />
            Grid 3x3
          </button>

          <button
            type="button"
            onClick={handleStampBubble}
            className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#121212] px-2.5 py-1.5 text-zinc-300 hover:bg-white/5"
            title="Stempel Balon Dialog Manga"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Stempel Balon
          </button>

          <button
            type="button"
            onClick={handleFlipHorizontal}
            className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#121212] px-2.5 py-1.5 text-zinc-300 hover:bg-white/5"
            title="Balik Cermin Horizontal"
          >
            <FlipHorizontal className="h-3.5 w-3.5" />
            Flip
          </button>

          <button
            type="button"
            onClick={handleMonochrome}
            className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#121212] px-2.5 py-1.5 text-zinc-300 hover:bg-white/5"
            title="Filter Hitam-Putih Manga"
          >
            <Contrast className="h-3.5 w-3.5" />
            Mono
          </button>

          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex items-center gap-1 rounded border border-white/10 bg-[#121212] px-2.5 py-1.5 text-zinc-300 hover:bg-white/5"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Undo
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-rose-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Bersihkan
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Sisipkan teks / dialog ke kanvas..."
            className="flex-1 rounded border border-white/10 bg-[#121212] px-3 py-1.5 text-xs text-zinc-100"
          />
          <button
            type="button"
            onClick={handleAddText}
            className="inline-flex items-center gap-1 rounded border border-white/15 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/5"
          >
            <Type className="h-3.5 w-3.5" />
            Sisip Teks
          </button>
        </div>

        <div className="relative mt-3 overflow-hidden rounded-md border border-white/10 bg-white">
          <canvas
            ref={canvasRef}
            width={760}
            height={400}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="h-[320px] w-full cursor-crosshair touch-none sm:h-[380px]"
          />
          {showGrid && (
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="border border-amber-500/35" />
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3.5 py-2 text-xs text-zinc-200 hover:bg-white/5"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh PNG
          </button>
          <button
            type="button"
            onClick={handleInsert}
            className="inline-flex items-center gap-1.5 rounded-md bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-amber-400"
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Sisipkan ke Halaman
          </button>
        </div>
      </div>
    </div>
  );
}

