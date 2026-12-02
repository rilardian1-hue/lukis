// js/reader.js — Mode Baca 3D Realistis (Spread 2 Halaman & Animasi Kertas Membalik)

import { Store, FONT_OPTIONS, PAPER_BG_OPTIONS, PAPER_LINE_OPTIONS, sanitizeHtml } from './store.js';
import { refreshIcons } from './icons.js';
import { renderPaperParticlesHtml } from './particles.js';
import { updateBookEngagementInCloud, addCommentToCloud, fetchCommentsFromCloud, deleteCommentFromCloud } from './firebase.js';

export const ReaderView = {
  spreadIndex: 0,
  isFlipping: false,
  zoomLevel: 1,
  singlePage: false,
  autoFlipId: null,
  brightness: 100,
  flipDuration: 720,
  ttsRate: 1,
  hideControls: false,
  loadedCommentsBookId: null,

  getSlots(book) {
    // Slot 0 = Cover Depan, followed by all book.pages
    const slots = [{ type: 'cover', label: 'Cover', title: book.title }];
    book.pages.forEach(p => slots.push(p));
    return slots;
  },

  render(container, app) {
    const book = Store.getActiveBook();
    if (!book) {
      container.innerHTML = `
        <div class="max-w-lg mx-auto text-center py-16 space-y-4">
          <i data-lucide="book-open" class="w-12 h-12 mx-auto text-slate-400"></i>
          <h1 id="reader-heading" class="text-xl font-bold">Belum Ada Buku untuk Dibaca</h1>
          <button type="button" id="rd-go-home" class="btn-primary">Kembali ke Beranda</button>
        </div>
      `;
      refreshIcons(container);
      container.querySelector('#rd-go-home')?.addEventListener('click', () => app.navigate('home'));
      return;
    }

    const slots = this.getSlots(book);
    const maxSpread = Math.max(0, Math.ceil(slots.length / 2) - 1);
    if (this.spreadIndex > maxSpread) this.spreadIndex = maxSpread;
    if (this.spreadIndex < 0) this.spreadIndex = 0;

    const leftSlot = slots[this.spreadIndex * 2] || null;
    const rightSlot = slots[this.spreadIndex * 2 + 1] || null;

    const bgObj = PAPER_BG_OPTIONS.find(x => x.id === book.paperBg) || PAPER_BG_OPTIONS[0];
    const lineObj = PAPER_LINE_OPTIONS.find(x => x.id === book.paperLines) || PAPER_LINE_OPTIONS[0];
    const fontObj = FONT_OPTIONS.find(x => x.id === book.fontFamily) || FONT_OPTIONS[0];

    container.innerHTML = `
      <div class="max-w-7xl mx-auto space-y-5">
        <!-- Reader Controls Top Bar -->
        <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3 min-w-0">
            <button type="button" id="rd-btn-back" class="btn-secondary py-1.5 px-3 text-xs">
              <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
              <span>Kembali</span>
            </button>
            <div class="min-w-0">
              <h1 id="reader-heading" class="text-sm font-bold truncate max-w-[200px] sm:max-w-xs">${escapeHtml(book.title)}</h1>
              <p class="text-[11px] text-slate-500">Oleh ${escapeHtml(book.author)} • ${book.category}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <!-- Quick TOC Jump -->
            <select id="rd-toc-select" class="app-input py-1.5 px-2.5 text-xs w-40" title="Lompat ke Halaman">
              ${slots.map((s, idx) => `<option value="${Math.floor(idx / 2)}" ${Math.floor(idx / 2) === this.spreadIndex ? 'selected' : ''}>${escapeHtml(s.label)} — ${escapeHtml(s.title)}</option>`).join('')}
            </select>

            <!-- Reader Paper Theme -->
            <select id="rd-bg-select" class="app-input py-1.5 px-2.5 text-xs w-36" title="Latar Halaman">
              ${PAPER_BG_OPTIONS.map(b => `<option value="${b.id}" ${book.paperBg === b.id ? 'selected' : ''}>${b.label}</option>`).join('')}
            </select>

            ${bgObj.animated ? `
              <button type="button" id="rd-btn-pause-anim" class="btn-secondary py-1.5 px-2.5 text-xs" title="Jeda/Putar Animasi Latar">
                <i data-lucide="${Store.settings.pausePaperAnimations ? 'play' : 'pause'}" class="w-3.5 h-3.5"></i>
              </button>
            ` : ''}

            <button type="button" id="rd-font-dec" class="btn-secondary py-1.5 px-2.5 text-xs" title="Perkecil Huruf">A-</button>
            <button type="button" id="rd-font-inc" class="btn-secondary py-1.5 px-2.5 text-xs" title="Perbesar Huruf">A+</button>

            <select id="rd-zoom-select" class="app-input py-1.5 px-2 text-xs w-20" title="Skala / Zoom Buku">
              <option value="0.85" ${this.zoomLevel === 0.85 ? 'selected' : ''}>85%</option>
              <option value="1" ${this.zoomLevel === 1 ? 'selected' : ''}>100%</option>
              <option value="1.15" ${this.zoomLevel === 1.15 ? 'selected' : ''}>115%</option>
            </select>

            <select id="rd-speed-select" class="app-input py-1.5 px-2 text-xs w-24" title="Kecepatan Balik Halaman">
              <option value="350" ${this.flipDuration === 350 ? 'selected' : ''}>Cepat</option>
              <option value="720" ${this.flipDuration === 720 ? 'selected' : ''}>Normal</option>
              <option value="1100" ${this.flipDuration === 1100 ? 'selected' : ''}>Lambat</option>
            </select>

            <label class="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px]" title="Kecerahan Kertas Baca">
              <i data-lucide="sun" class="w-3.5 h-3.5 text-amber-500"></i>
              <input id="rd-brightness" type="range" min="60" max="110" value="${this.brightness}" class="w-14 accent-blue-600">
            </label>

            <button type="button" id="rd-btn-night" class="btn-secondary py-1.5 px-2.5 text-xs" title="Mode Baca Malam Cepat">
              <i data-lucide="moon" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="rd-btn-bookmark-page" class="btn-secondary py-1.5 px-2.5 text-xs" title="Tandai Halaman Terakhir Dibaca">
              <i data-lucide="bookmark-check" class="w-3.5 h-3.5 text-blue-600"></i>
            </button>
            ${book.lastReadSpread > 0 && book.lastReadSpread !== this.spreadIndex ? `
              <button type="button" id="rd-btn-resume" class="btn-secondary py-1.5 px-2.5 text-xs text-blue-600" title="Lanjut ke Halaman Ditandai">
                <span>Lanjut Hal. ${book.lastReadSpread * 2 + 1}</span>
              </button>
            ` : ''}

            <button type="button" id="rd-btn-single" class="btn-secondary py-1.5 px-2.5 text-xs" title="Tampilan 1 Halaman vs 2 Halaman">
              <i data-lucide="${this.singlePage ? 'columns-2' : 'square'}" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="rd-btn-autoflip" class="${this.autoFlipId ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs" title="Putar Halaman Otomatis (6 detik)">
              <i data-lucide="timer" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="rd-btn-tts" class="btn-secondary py-1.5 px-2.5 text-xs" title="Bacakan Halaman (Text-to-Speech)">
              <i data-lucide="volume-2" class="w-3.5 h-3.5 text-blue-600"></i>
            </button>
            <select id="rd-tts-speed" class="app-input py-1.5 px-1.5 text-xs w-16" title="Kecepatan Suara">
              <option value="0.8" ${this.ttsRate === 0.8 ? 'selected' : ''}>0.8x</option>
              <option value="1" ${this.ttsRate === 1 ? 'selected' : ''}>1.0x</option>
              <option value="1.25" ${this.ttsRate === 1.25 ? 'selected' : ''}>1.25x</option>
            </select>
            <button type="button" id="rd-btn-highlight" class="btn-secondary py-1.5 px-2.5 text-xs" title="Simpan Sorotan / Kutipan Terpilih">
              <i data-lucide="highlighter" class="w-3.5 h-3.5 text-amber-500"></i>
            </button>
            <button type="button" id="rd-btn-random" class="btn-secondary py-1.5 px-2.5 text-xs" title="Lompat ke Halaman Acak">
              <i data-lucide="shuffle" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="rd-btn-hide-ui" class="btn-secondary py-1.5 px-2.5 text-xs" title="Sembunyikan Kontrol Baca">
              <i data-lucide="eye-off" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="rd-btn-share" class="btn-secondary py-1.5 px-2.5 text-xs" title="Salin Ringkasan Buku">
              <i data-lucide="share-2" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="rd-btn-remix" class="btn-secondary py-1.5 px-2.5 text-xs" title="Duplikat ke Draf Saya">
              <i data-lucide="copy-plus" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="rd-btn-print" class="btn-secondary py-1.5 px-2.5 text-xs" title="Cetak / Simpan PDF">
              <i data-lucide="printer" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="rd-btn-fullscreen" class="btn-secondary py-1.5 px-2.5 text-xs" title="Layar Penuh">
              <i data-lucide="maximize" class="w-3.5 h-3.5"></i>
            </button>
            ${Store.isBookOwner(book, app.currentUser) ? `
              <button type="button" id="rd-btn-edit" class="btn-primary py-1.5 px-3 text-xs" title="Edit Buku (Khusus Publisher)">
                <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                <span>Edit</span>
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Reading Progress Bar -->
        <div class="space-y-1">
          <div class="flex justify-between text-[11px] text-slate-500">
            <span>Progres Membaca</span>
            <span>${Math.round(((this.spreadIndex + 1) / (maxSpread + 1)) * 100)}%</span>
          </div>
          <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div class="h-full bg-blue-600 transition-all duration-300" style="width:${Math.round(((this.spreadIndex + 1) / (maxSpread + 1)) * 100)}%"></div>
          </div>
        </div>

        <!-- 3D Book Stage -->
        <div class="book-stage" id="rd-book-stage" style="transform: scale(${this.zoomLevel}); transform-origin: top center; filter: brightness(${this.brightness}%);">
          <div class="book-spread" id="rd-book-spread" style="${this.singlePage ? 'grid-template-columns: 1fr; max-width: 680px;' : ''}">
            <!-- Left Page -->
            <div class="book-page-slot book-page-left paper-surface ${bgObj.className} ${lineObj.className}" id="rd-left-slot" style="${this.singlePage ? 'display:none;' : ''}">
              ${this.renderSlotContent(book, leftSlot, fontObj)}
              ${this.spreadIndex > 0 ? '<button type="button" class="page-corner-btn prev" id="rd-corner-prev" title="Balik ke Halaman Sebelumnya"></button>' : ''}
            </div>

            <!-- Center Spine Shadow -->
            <div class="book-spine-shadow" aria-hidden="true" style="${this.singlePage ? 'display:none;' : ''}"></div>

            <!-- Right Page -->
            <div class="book-page-slot book-page-right paper-surface ${bgObj.className} ${lineObj.className}" id="rd-right-slot">
              ${this.renderSlotContent(book, rightSlot, fontObj)}
              ${this.spreadIndex < maxSpread ? '<button type="button" class="page-corner-btn next" id="rd-corner-next" title="Balik ke Halaman Berikutnya"></button>' : ''}
            </div>
          </div>
        </div>

        <!-- Bottom Spread Pagination & Slider -->
        <div class="${this.hideControls ? 'hidden' : ''} flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5">
          <button type="button" id="rd-btn-prev" class="btn-secondary py-2 px-4 text-xs ${this.spreadIndex <= 0 ? 'opacity-40 pointer-events-none' : ''}">
            <i data-lucide="chevron-left" class="w-4 h-4"></i>
            <span>Halaman Sebelumnya</span>
          </button>

          <div class="flex items-center gap-3 w-full sm:w-auto flex-1 max-w-md">
            <span class="text-xs font-mono text-slate-500 whitespace-nowrap">
              ${leftSlot ? escapeHtml(leftSlot.label) : '-'} / ${rightSlot ? escapeHtml(rightSlot.label) : '-'}
            </span>
            <input id="rd-spread-slider" type="range" min="0" max="${maxSpread}" value="${this.spreadIndex}" class="w-full accent-blue-600">
            <span class="text-xs text-slate-500 whitespace-nowrap">${this.spreadIndex + 1} / ${maxSpread + 1}</span>
          </div>

          <button type="button" id="rd-btn-next" class="btn-primary py-2 px-4 text-xs ${this.spreadIndex >= maxSpread ? 'opacity-40 pointer-events-none' : ''}">
            <span>Halaman Berikutnya</span>
            <i data-lucide="chevron-right" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Reader Comments, Star Rating & Appreciation Section -->
        <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h2 class="text-sm font-bold flex items-center gap-2">
              <i data-lucide="message-square" class="w-4 h-4 text-blue-600"></i>
              <span>Ulasan &amp; Komentar Pembaca (${(book.comments || []).length})</span>
            </h2>
            <div class="flex flex-wrap items-center gap-3">
              <div class="flex items-center gap-1 text-xs" title="Beri Rating Bintang">
                <span class="text-slate-500 mr-1">Rating (${book.ratingCount ? (book.ratingSum / book.ratingCount).toFixed(1) : '0.0'}):</span>
                ${[1, 2, 3, 4, 5].map(star => `
                  <button type="button" data-rate-star="${star}" class="p-0.5 text-amber-400 hover:scale-110 transition-transform cursor-pointer">
                    <i data-lucide="star" class="w-4 h-4 ${book.ratingCount && (book.ratingSum / book.ratingCount) >= star ? 'fill-amber-400' : ''}"></i>
                  </button>
                `).join('')}
              </div>
              <button type="button" id="rd-btn-like" class="btn-secondary py-1.5 px-3 text-xs">
                <i data-lucide="heart" class="w-3.5 h-3.5 ${book.likedByMe ? 'fill-rose-500 text-rose-500' : ''}"></i>
                <span>Sukai (${book.likes || 0})</span>
              </button>
            </div>
          </div>

          <form id="rd-comment-form" class="flex flex-col sm:flex-row gap-2">
            <input id="rd-comment-name" type="text" placeholder="Nama Anda" class="app-input sm:w-44 text-xs" required>
            <input id="rd-comment-text" type="text" placeholder="Tulis tanggapan atau ulasan untuk penulis..." class="app-input flex-1 text-xs" required>
            <button type="submit" class="btn-primary py-2 px-4 text-xs">Kirim</button>
          </form>

          <div class="space-y-2">
            ${(book.comments || []).length === 0 ? '<p class="text-xs text-slate-500">Belum ada komentar. Jadilah yang pertama mengapresiasi karya ini.</p>' : ''}
            ${(book.comments || []).map((c, idx) => `
              <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                <div class="flex items-center justify-between text-xs mb-1">
                  <span class="font-bold">${escapeHtml(c.author)}</span>
                  <div class="flex items-center gap-2">
                    <span class="text-slate-400">${escapeHtml(c.date)}</span>
                    <button type="button" data-del-comment="${idx}" class="text-rose-500 hover:text-rose-700 cursor-pointer" title="Hapus Komentar">
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-300">${escapeHtml(c.text)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    refreshIcons(container);
    this.bindEvents(container, app, book, slots, maxSpread, bgObj, lineObj, fontObj);

    if (book.published && this.loadedCommentsBookId !== book.id) {
      this.loadedCommentsBookId = book.id;
      fetchCommentsFromCloud(book.id).then(cloudComments => {
        if (Array.isArray(cloudComments) && cloudComments.length > 0) {
          book.comments = cloudComments;
          Store.save();
          this.render(container, app);
        }
      });
    }
  },

  renderSlotContent(book, slot, fontObj) {
    const particlesHtml = renderPaperParticlesHtml(book.paperBg, Store.settings.pausePaperAnimations);

    if (!slot) {
      const c = book.contributors || {};
      return `
        <div class="relative z-10 h-full rounded-xl p-6 flex flex-col justify-between bg-slate-900 text-slate-100 border border-slate-700">
          <div class="space-y-2">
            <span class="text-[10px] font-bold uppercase tracking-widest text-blue-400">Sampul Belakang • ${escapeHtml(book.category)}</span>
            <h3 class="font-serif text-xl font-bold">${escapeHtml(book.title)}</h3>
            <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(book.synopsis || 'Terima kasih telah membaca karya ini hingga selesai.')}</p>
          </div>
          <div class="space-y-2 pt-4 border-t border-slate-700 text-[11px] text-slate-400">
            <p>Genre: ${escapeHtml(book.genre)} • Status: ${escapeHtml(book.status || 'On-Going')}</p>
            <p>Diterbitkan oleh ${escapeHtml(c.publisher || 'KertasLoka Indie Press')} (${escapeHtml(c.year || '2026')})</p>
          </div>
        </div>
      `;
    }

    if (slot.type === 'cover') {
      const coverStyle = book.coverImage
        ? `background-image: url('${book.coverImage}'); background-size: cover; background-position: center;`
        : `background: ${book.coverGradient};`;
      return `
        <div class="relative z-10 h-full rounded-xl overflow-hidden text-white p-6 flex flex-col justify-between shadow-inner" style="${coverStyle}">
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/35"></div>
          <div class="relative z-10 flex items-center justify-between text-[11px] font-bold uppercase tracking-widest">
            <span>${escapeHtml(book.category)}</span>
            <span>${escapeHtml(book.genre)}</span>
          </div>
          <div class="relative z-10 space-y-2">
            <h2 class="font-serif text-2xl sm:text-3xl font-bold leading-tight">${escapeHtml(book.title)}</h2>
            <p class="text-sm text-slate-200">Karya ${escapeHtml(book.author)}</p>
            <p class="text-xs text-slate-300/90 line-clamp-3 pt-2 border-t border-white/20">${escapeHtml(book.synopsis)}</p>
          </div>
        </div>
      `;
    }

    const c = book.contributors || {};
    const backCreditsHtml = slot.type === 'back' ? `
      <div class="mt-6 p-4 rounded-xl border border-current/20 bg-current/[0.04] space-y-2 text-xs">
        <p class="font-bold uppercase tracking-wider text-[11px] opacity-75">Tim &amp; Kontributor Buku</p>
        <div class="grid grid-cols-2 gap-1.5">
          <span><b>Penulis:</b> ${escapeHtml(c.writer || book.author)}</span>
          <span><b>Ilustrator:</b> ${escapeHtml(c.illustrator || '-')}</span>
          <span><b>Editor:</b> ${escapeHtml(c.editor || '-')}</span>
          <span><b>Penerbit:</b> ${escapeHtml(c.publisher || '-')}</span>
          <span><b>Tahun:</b> ${escapeHtml(c.year || '-')}</span>
        </div>
        ${c.acknowledgment ? `<p class="pt-2 border-t border-current/15 italic opacity-85">${escapeHtml(c.acknowledgment)}</p>` : ''}
      </div>
    ` : '';

    const isFullVisual = slot.layout === 'illustration' || slot.layout === 'manga-full';
    if (isFullVisual && (slot.image || slot.drawing)) {
      return `
        <div class="relative z-10 flex-1 flex flex-col justify-between h-full">
          <div class="flex items-center justify-between text-[11px] opacity-55 pb-2 mb-2 border-b border-current/15">
            <span class="truncate max-w-[180px]">${escapeHtml(slot.title)}</span>
            <span class="font-mono">Hal. ${escapeHtml(slot.label)}</span>
          </div>
          <div class="flex-1 flex items-center justify-center overflow-hidden">
            <img src="${slot.image || slot.drawing}" alt="${escapeHtml(slot.title)}" class="w-full h-full max-h-[620px] object-contain rounded-lg">
          </div>
          <div class="pt-2 text-center text-[11px] font-mono opacity-50">— ${escapeHtml(slot.label)} —</div>
        </div>
      `;
    }

    return `
      ${particlesHtml}
      <div class="relative z-10 flex-1 flex flex-col">
        <div class="flex items-center justify-between text-[11px] opacity-60 pb-2 mb-4 border-b border-current/15">
          <span class="truncate max-w-[180px]">${escapeHtml(slot.title)}</span>
          <span class="font-mono">Hal. ${escapeHtml(slot.label)}</span>
        </div>

        ${slot.image ? `
          <div class="mb-4 rounded-lg overflow-hidden border border-current/15">
            <img src="${slot.image}" alt="Ilustrasi" class="w-full max-h-56 object-contain bg-black/5">
          </div>
        ` : ''}

        ${slot.drawing ? `
          <div class="mb-4 rounded-lg overflow-hidden border border-current/15">
            <img src="${slot.drawing}" alt="Sketsa" class="w-full max-h-52 object-contain bg-white/90">
          </div>
        ` : ''}

        <div class="flex-1 ${book.paperLines === 'lined' ? 'notebook-lined' : ''} ${book.dropCap && slot.type === 'chapter' ? 'drop-cap-text' : ''} ${book.paragraphIndent ? 'paragraph-indent' : ''}"
             style="--drop-cap-color: ${book.dropCapColor || '#2563eb'}; --line-step: ${Math.round(book.fontSize * book.lineHeight)}px; font-family: ${fontObj.css}; font-size: ${book.fontSize}px; line-height: ${Math.round(book.fontSize * book.lineHeight)}px; letter-spacing: ${book.letterSpacing || '0em'};">
          ${sanitizeHtml(slot.content)}
        </div>

        ${backCreditsHtml}
      </div>
      <div class="relative z-10 pt-3 text-center text-[11px] font-mono opacity-50">
        — ${escapeHtml(slot.label)} —
      </div>
    `;
  },

  flipTo(container, app, book, slots, targetSpread, bgObj, lineObj, fontObj) {
    if (this.isFlipping || targetSpread === this.spreadIndex) return;
    const maxSpread = Math.max(0, Math.ceil(slots.length / 2) - 1);
    if (targetSpread < 0 || targetSpread > maxSpread) return;

    const spreadEl = container.querySelector('#rd-book-spread');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (Store.settings.soundEnabled) {
      this.playPageFlipSound();
    }

    if (!spreadEl || reducedMotion || window.innerWidth < 768) {
      this.spreadIndex = targetSpread;
      this.render(container, app);
      return;
    }

    this.isFlipping = true;
    const forward = targetSpread > this.spreadIndex;

    const currentLeft = slots[this.spreadIndex * 2] || null;
    const currentRight = slots[this.spreadIndex * 2 + 1] || null;
    const nextLeft = slots[targetSpread * 2] || null;
    const nextRight = slots[targetSpread * 2 + 1] || null;

    // Create 3D Flipping Leaf
    const leaf = document.createElement('div');
    leaf.className = `flipping-leaf ${forward ? 'from-right' : 'from-left'}`;
    leaf.style.transitionDuration = `${this.flipDuration}ms`;

    const frontSlot = forward ? currentRight : currentLeft;
    const backSlot = forward ? nextLeft : nextRight;

    leaf.innerHTML = `
      <div class="leaf-face leaf-face-front paper-surface ${bgObj.className} ${lineObj.className}">
        ${this.renderSlotContent(book, frontSlot, fontObj)}
      </div>
      <div class="leaf-face leaf-face-back paper-surface ${bgObj.className} ${lineObj.className}">
        ${this.renderSlotContent(book, backSlot, fontObj)}
      </div>
    `;

    // Update underlying destination page immediately so it's revealed underneath the turning leaf
    if (forward) {
      const rightEl = container.querySelector('#rd-right-slot');
      if (rightEl) rightEl.innerHTML = this.renderSlotContent(book, nextRight, fontObj);
    } else {
      const leftEl = container.querySelector('#rd-left-slot');
      if (leftEl) leftEl.innerHTML = this.renderSlotContent(book, nextLeft, fontObj);
    }

    spreadEl.appendChild(leaf);
    // Force reflow then trigger 3D rotation
    void leaf.offsetWidth;
    leaf.classList.add('flipped');

    setTimeout(() => {
      this.spreadIndex = targetSpread;
      this.isFlipping = false;
      this.render(container, app);
    }, this.flipDuration + 20);
  },

  playPageFlipSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 0.14;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35)) * 0.18;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1400;
      noise.connect(filter);
      filter.connect(ctx.destination);
      noise.start();
    } catch (_) {}
  },

  bindEvents(container, app, book, slots, maxSpread, bgObj, lineObj, fontObj) {
    const go = (idx) => this.flipTo(container, app, book, slots, idx, bgObj, lineObj, fontObj);

    container.querySelector('#rd-btn-back')?.addEventListener('click', () => app.navigate('home'));
    container.querySelector('#rd-btn-edit')?.addEventListener('click', () => app.navigate('editor'));

    container.querySelector('#rd-btn-prev')?.addEventListener('click', () => go(this.spreadIndex - 1));
    container.querySelector('#rd-corner-prev')?.addEventListener('click', () => go(this.spreadIndex - 1));
    container.querySelector('#rd-btn-next')?.addEventListener('click', () => go(this.spreadIndex + 1));
    container.querySelector('#rd-corner-next')?.addEventListener('click', () => go(this.spreadIndex + 1));

    container.querySelector('#rd-spread-slider')?.addEventListener('change', (e) => go(Number(e.target.value)));
    container.querySelector('#rd-toc-select')?.addEventListener('change', (e) => go(Number(e.target.value)));

    container.querySelector('#rd-bg-select')?.addEventListener('change', (e) => {
      book.paperBg = e.target.value;
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#rd-btn-pause-anim')?.addEventListener('click', () => {
      Store.settings.pausePaperAnimations = !Store.settings.pausePaperAnimations;
      Store.saveSettings();
      this.render(container, app);
    });

    container.querySelector('#rd-font-dec')?.addEventListener('click', () => {
      book.fontSize = Math.max(12, book.fontSize - 1);
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#rd-font-inc')?.addEventListener('click', () => {
      book.fontSize = Math.min(32, book.fontSize + 1);
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#rd-zoom-select')?.addEventListener('change', (e) => {
      this.zoomLevel = Number(e.target.value);
      this.render(container, app);
    });

    container.querySelector('#rd-btn-single')?.addEventListener('click', () => {
      this.singlePage = !this.singlePage;
      this.render(container, app);
    });

    container.querySelector('#rd-btn-autoflip')?.addEventListener('click', () => {
      if (this.autoFlipId) {
        clearInterval(this.autoFlipId);
        this.autoFlipId = null;
        app.toast('Putar otomatis halaman dimatikan');
      } else {
        app.toast('Putar otomatis aktif (setiap 6 detik)');
        this.autoFlipId = setInterval(() => {
          if (app.currentView !== 'reader' || this.spreadIndex >= maxSpread) {
            clearInterval(this.autoFlipId);
            this.autoFlipId = null;
            return;
          }
          go(this.spreadIndex + 1);
        }, 6000);
      }
      this.render(container, app);
    });

    container.querySelector('#rd-btn-share')?.addEventListener('click', () => {
      const shareText = `Baca "${book.title}" oleh ${book.author} (${book.category}) di KertasLoka — ${book.synopsis}`;
      navigator.clipboard?.writeText(shareText).then(() => {
        app.toast('Ringkasan buku disalin ke clipboard!');
      }).catch(() => app.toast(shareText));
    });

    container.querySelector('#rd-btn-remix')?.addEventListener('click', () => {
      if (!app.requireWriter('Masuk & daftar sebagai Penulis untuk menyalin buku ke draf Anda.')) return;
      const copy = Store.cloneBookToMine(book.id, app.currentUser);
      if (copy) {
        app.updateActiveBookPill();
        app.toast(`Disalin ke Draf Saya sebagai "${copy.title}"`);
        app.navigate('editor');
      }
    });

    container.querySelector('#rd-btn-print')?.addEventListener('click', () => {
      window.print();
    });

    container.querySelector('#rd-tts-speed')?.addEventListener('change', (e) => {
      this.ttsRate = Number(e.target.value);
    });

    container.querySelector('#rd-btn-tts')?.addEventListener('click', () => {
      if (!('speechSynthesis' in window)) {
        app.toast('Browser Anda belum mendukung fitur suara (TTS).');
        return;
      }
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        app.toast('Pembacaan suara dihentikan');
        return;
      }
      const leftText = container.querySelector('#rd-left-slot')?.innerText || '';
      const rightText = container.querySelector('#rd-right-slot')?.innerText || '';
      const utter = new SpeechSynthesisUtterance(`${leftText}. ${rightText}`);
      utter.lang = 'id-ID';
      utter.rate = this.ttsRate;
      window.speechSynthesis.speak(utter);
      app.toast('Membacakan halaman dengan suara...');
    });

    container.querySelector('#rd-btn-highlight')?.addEventListener('click', () => {
      if (!app.requireAuth('Masuk dengan Google untuk menyimpan kutipan favorit.')) return;
      const sel = window.getSelection()?.toString().trim();
      const text = sel || ((slots[this.spreadIndex * 2]?.content || '').replace(/<[^>]+>/g, ' ').trim().slice(0, 120));
      if (!text) return;
      Store.userProfile.highlights = Store.userProfile.highlights || [];
      Store.userProfile.highlights.unshift({ book: book.title, text });
      Store.addXP(5, 'Menyimpan kutipan bacaan');
      Store.saveProfile();
      app.toast('Kutipan disimpan ke Profil Anda (+5 XP)!');
    });

    container.querySelector('#rd-btn-random')?.addEventListener('click', () => {
      const rnd = Math.floor(Math.random() * (maxSpread + 1));
      go(rnd);
    });

    container.querySelector('#rd-btn-hide-ui')?.addEventListener('click', () => {
      this.hideControls = !this.hideControls;
      this.render(container, app);
    });

    container.querySelector('#rd-speed-select')?.addEventListener('change', (e) => {
      this.flipDuration = Number(e.target.value);
    });

    container.querySelector('#rd-brightness')?.addEventListener('input', (e) => {
      this.brightness = Number(e.target.value);
      const stage = container.querySelector('#rd-book-stage');
      if (stage) stage.style.filter = `brightness(${this.brightness}%)`;
    });

    container.querySelector('#rd-btn-night')?.addEventListener('click', () => {
      book.paperBg = book.paperBg === 'black' ? 'white' : 'black';
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#rd-btn-bookmark-page')?.addEventListener('click', () => {
      book.lastReadSpread = this.spreadIndex;
      Store.save();
      app.toast(`Halaman ditandai! Anda bisa lanjut dari sini nanti.`);
      this.render(container, app);
    });

    container.querySelector('#rd-btn-resume')?.addEventListener('click', () => {
      go(book.lastReadSpread || 0);
    });

    // Touch / Pointer Swipe Navigation
    const spreadEl = container.querySelector('#rd-book-spread');
    let touchStartX = null;
    spreadEl?.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0]?.clientX ?? null;
    }, { passive: true });
    spreadEl?.addEventListener('touchend', (e) => {
      if (touchStartX === null) return;
      const endX = e.changedTouches[0]?.clientX ?? touchStartX;
      const dx = endX - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 55) {
        if (dx < 0) go(this.spreadIndex + 1);
        else go(this.spreadIndex - 1);
      }
    }, { passive: true });

    container.querySelectorAll('[data-rate-star]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!app.requireAuth('Masuk dengan Google untuk memberi rating bintang.')) return;
        const star = Number(btn.dataset.rateStar);
        book.ratingSum = (book.ratingSum || 0) + star;
        book.ratingCount = (book.ratingCount || 0) + 1;
        Store.addXP(5, `Memberi rating ${star} bintang`);
        Store.save();
        app.toast(`Terima kasih! Anda memberi ${star} bintang (+5 XP).`);
        this.render(container, app);
        await updateBookEngagementInCloud(book);
      });
    });

    container.querySelectorAll('[data-del-comment]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.dataset.delComment);
        const removed = book.comments.splice(idx, 1)[0];
        Store.save();
        this.render(container, app);
        if (removed?.id && book.published) {
          try { await deleteCommentFromCloud(book.id, removed.id); } catch (_) {}
        }
      });
    });

    container.querySelector('#rd-btn-fullscreen')?.addEventListener('click', () => {
      const stage = container.querySelector('#rd-book-stage');
      if (!document.fullscreenElement) {
        stage?.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.();
      }
    });

    container.querySelector('#rd-btn-like')?.addEventListener('click', async () => {
      if (!app.requireAuth('Masuk dengan Google untuk menyukai karya.')) return;
      book.likedByMe = !book.likedByMe;
      book.likes = Math.max(0, (book.likes || 0) + (book.likedByMe ? 1 : -1));
      Store.save();
      this.render(container, app);
      await updateBookEngagementInCloud(book);
    });

    container.querySelector('#rd-comment-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!app.requireAuth('Masuk dengan Google untuk menulis komentar.')) return;
      const name = container.querySelector('#rd-comment-name')?.value.trim();
      const text = container.querySelector('#rd-comment-text')?.value.trim();
      if (!name || !text) return;
      book.comments = book.comments || [];
      let cloudId = null;
      if (book.published) {
        try {
          cloudId = await addCommentToCloud(book.id, app.currentUser, name, text);
        } catch (err) {
          app.toast('Komentar tersimpan lokal, gagal ke Cloud: ' + err.message);
        }
      }
      book.comments.unshift({ id: cloudId, authorUid: app.currentUser?.uid || '', author: name, text, date: 'Baru saja' });
      Store.addXP(10, 'Menulis ulasan pembaca');
      Store.save();
      app.toast('Komentar berhasil dikirim (+10 XP)');
      this.render(container, app);
    });
  }
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

