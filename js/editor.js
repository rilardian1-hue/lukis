// js/editor.js — Studio Editor Buku Lengkap (Tulis, Cover, Gambar, Kanvas + Eraser, Template & Kredit)

import { Store, FONT_OPTIONS, PAPER_BG_OPTIONS, PAPER_LINE_OPTIONS, COVER_GRADIENTS, sanitizeHtml } from './store.js';
import { refreshIcons } from './icons.js';
import { renderPaperParticlesHtml } from './particles.js';
import { syncBookToCloud } from './firebase.js';

export const EditorView = {
  activeTab: 'write', // 'write' | 'cover' | 'draw' | 'templates' | 'world' | 'credits'
  pageSearch: '',
  drawTool: 'brush',  // 'brush' | 'eraser' | 'line' | 'rect' | 'circle' | 'bubble' | 'fill' | 'text'
  drawColor: '#0f172a',
  drawSize: 4,
  canvasGrid: false,
  drawHistory: [],
  shapeSnapshot: null,
  isDrawing: false,
  lastX: 0,
  lastY: 0,

  render(container, app, requestedTab = null) {
    if (requestedTab) this.activeTab = requestedTab;
    const book = Store.getActiveBook();

    if (!book) {
      container.innerHTML = `
        <div class="max-w-lg mx-auto text-center py-16 space-y-4">
          <i data-lucide="book-plus" class="w-12 h-12 mx-auto text-slate-400"></i>
          <h1 id="editor-heading" class="text-xl font-bold">Belum Ada Buku Aktif</h1>
          <p class="text-sm text-slate-500">Buat buku baru terlebih dahulu untuk mulai menulis di studio.</p>
          <button type="button" id="ed-empty-create" class="btn-primary">
            <i data-lucide="plus" class="w-4 h-4"></i>
            <span>Buat Buku Baru</span>
          </button>
        </div>
      `;
      refreshIcons(container);
      container.querySelector('#ed-empty-create')?.addEventListener('click', () => app.openCreateModal());
      return;
    }

    // Strict Publisher/Owner Check: only the book's publisher/owner can edit it
    if (!Store.isBookOwner(book, app.currentUser)) {
      container.innerHTML = `
        <div class="max-w-lg mx-auto text-center py-16 space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
          <div class="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 mx-auto grid place-items-center">
            <i data-lucide="shield-alert" class="w-6 h-6"></i>
          </div>
          <h1 id="editor-heading" class="text-xl font-bold">Akses Edit Dibatasi</h1>
          <p class="text-sm text-slate-500">Hanya <b>Publisher / Penulis asli</b> dari buku <b>"${escapeHtml(book.title)}"</b> yang dapat mengedit cerita ini. Anda tetap bisa membacanya atau membuat buku Anda sendiri.</p>
          <div class="flex justify-center gap-3 pt-2">
            <button type="button" id="ed-restricted-read" class="btn-secondary">Baca 3D</button>
            <button type="button" id="ed-restricted-create" class="btn-primary">+ Buat Buku Saya</button>
          </div>
        </div>
      `;
      refreshIcons(container);
      container.querySelector('#ed-restricted-read')?.addEventListener('click', () => app.navigate('reader'));
      container.querySelector('#ed-restricted-create')?.addEventListener('click', () => app.openCreateModal());
      return;
    }

    if (Store.activePageIndex >= book.pages.length) {
      Store.activePageIndex = Math.max(0, book.pages.length - 1);
    }
    const page = book.pages[Store.activePageIndex];
    const totalWords = Store.getTotalWords(book);
    const pageText = (page.content || '').replace(/<[^>]+>/g, ' ').trim();
    const pageWords = pageText ? pageText.split(/\s+/).length : 0;

    container.innerHTML = `
      <div class="max-w-7xl mx-auto space-y-4">
        <!-- Editor Top Action Bar -->
        <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div class="flex items-center gap-3 min-w-0">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <h1 id="editor-heading" class="text-base font-bold truncate max-w-[220px] sm:max-w-xs">${escapeHtml(book.title)}</h1>
                <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${book.published ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'}">
                  ${book.published ? 'Terbit' : 'Draf'}
                </span>
              </div>
              <p class="text-xs text-slate-500 flex items-center gap-2">
                <span>${book.category}</span>
                <span>•</span>
                <span>${book.pages.length} Halaman</span>
                <span>•</span>
                <span id="ed-word-counter">${pageWords} kata di halaman ini (${totalWords} total)</span>
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="ed-btn-zen" class="btn-secondary py-1.5 px-3 text-xs" title="Mode Fokus (Sembunyikan Sidebar)">
              <i data-lucide="maximize-2" class="w-3.5 h-3.5"></i>
              <span class="hidden sm:inline">Mode Fokus</span>
            </button>
            <button type="button" id="ed-btn-publish" class="btn-secondary py-1.5 px-3 text-xs">
              <i data-lucide="${book.published ? 'eye-off' : 'globe'}" class="w-3.5 h-3.5 text-blue-600"></i>
              <span>${book.published ? 'Tarik ke Draf' : 'Terbitkan ke Komunitas'}</span>
            </button>
            <button type="button" id="ed-btn-delete-book" class="btn-danger-outline py-1.5 px-2.5 text-xs" title="Hapus Buku Permanen">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
            <button type="button" id="ed-btn-read" class="btn-primary py-1.5 px-3.5 text-xs">
              <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
              <span>Baca 3D</span>
            </button>
          </div>
        </div>

        <!-- Editor Mode Tabs -->
        <div class="flex flex-wrap items-center gap-1.5 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
          ${this.renderTabBtn('write', 'Tulis & Desain', 'edit-3')}
          ${this.renderTabBtn('cover', 'Cover Book', 'image')}
          ${this.renderTabBtn('draw', 'Kanvas Gambar & Eraser', 'brush')}
          ${this.renderTabBtn('templates', 'Halaman & Template', 'layers')}
          ${this.renderTabBtn('world', 'Tokoh & Dunia', 'globe-2')}
          ${this.renderTabBtn('credits', 'Halaman Belakang & Kredit', 'users')}
        </div>

        <!-- Main Workspace Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <!-- Left Page Navigator (Always visible on desktop for quick jumping) -->
          <aside class="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3">
            <div class="space-y-2" id="ed-page-actions">
              <div class="flex items-center justify-between">
                <h2 class="text-xs font-bold uppercase tracking-wider text-slate-500">Daftar Halaman (${book.pages.length})</h2>
              </div>
              <input id="ed-page-search" type="search" value="${escapeHtml(this.pageSearch)}" placeholder="Cari halaman / bab..." class="app-input py-1 px-2.5 text-xs">
              <div class="grid grid-cols-2 gap-1.5">
                <button type="button" id="ed-btn-add-page" class="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/70 text-xs font-semibold cursor-pointer" title="Tambah halaman lanjutan setelah halaman ini">
                  <i data-lucide="file-plus" class="w-3.5 h-3.5"></i>
                  <span>+ Halaman</span>
                </button>
                <button type="button" id="ed-btn-add-chapter" class="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/70 text-xs font-semibold cursor-pointer" title="Tambah Bab baru di bagian utama buku">
                  <i data-lucide="book-plus" class="w-3.5 h-3.5"></i>
                  <span>+ Bab Baru</span>
                </button>
              </div>
            </div>
            <div class="space-y-1 max-h-[540px] overflow-y-auto pr-1" id="ed-page-list">
              ${book.pages.map((p, idx) => {
                if (this.pageSearch && !`${p.label} ${p.title}`.toLowerCase().includes(this.pageSearch.toLowerCase())) return '';
                return `
                <button type="button" data-page-idx="${idx}" class="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                  idx === Store.activePageIndex
                    ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                }">
                  <span class="flex items-center gap-2 min-w-0">
                    <span class="min-w-[2.25rem] max-w-[4.75rem] shrink-0 truncate text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-center">${escapeHtml(p.label)}</span>
                    <span class="truncate">${escapeHtml(p.title)}</span>
                  </span>
                  ${p.image || p.drawing ? '<i data-lucide="image" class="w-3 h-3 shrink-0 opacity-60"></i>' : ''}
                </button>
              `;
              }).join('')}
            </div>

            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
              <div class="flex items-center justify-between gap-1">
                <button type="button" id="ed-btn-dup-page" class="flex-1 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Duplikat Halaman Aktif">
                  Duplikat
                </button>
                <button type="button" id="ed-btn-lock-page" class="p-1.5 rounded-lg border ${page.locked ? 'border-amber-400 bg-amber-50 dark:bg-amber-950 text-amber-600' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'} hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="${page.locked ? 'Buka Kunci Halaman' : 'Kunci Halaman'}">
                  <i data-lucide="${page.locked ? 'lock' : 'unlock'}" class="w-3.5 h-3.5"></i>
                </button>
                <button type="button" id="ed-btn-move-up" class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Geser Halaman Naik">
                  <i data-lucide="arrow-up" class="w-3.5 h-3.5"></i>
                </button>
                <button type="button" id="ed-btn-move-down" class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Geser Halaman Turun">
                  <i data-lucide="arrow-down" class="w-3.5 h-3.5"></i>
                </button>
                <button type="button" id="ed-btn-del-page" class="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950 cursor-pointer" title="Hapus Halaman Aktif">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
              <div class="grid grid-cols-3 gap-1 text-[10px]">
                <button type="button" id="ed-btn-move-first" class="py-1 px-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">Ke Awal</button>
                <button type="button" id="ed-btn-move-last" class="py-1 px-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">Ke Akhir</button>
                <button type="button" id="ed-btn-export-md" class="py-1 px-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">Ekspor .MD</button>
              </div>
            </div>
          </aside>

          <!-- Right Main Panel -->
          <div class="lg:col-span-9 space-y-4">
            ${this.renderActiveTabPanel(book, page)}
          </div>
        </div>
      </div>
    `;

    refreshIcons(container);
    this.bindEvents(container, app, book, page);
  },

  renderTabBtn(key, label, icon) {
    const active = this.activeTab === key;
    return `
      <button type="button" data-ed-tab="${key}" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
        active
          ? 'bg-blue-600 text-white shadow-sm'
          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
      }">
        <i data-lucide="${icon}" class="w-3.5 h-3.5"></i>
        <span>${label}</span>
      </button>
    `;
  },

  renderActiveTabPanel(book, page) {
    if (this.activeTab === 'cover') return this.renderCoverTab(book);
    if (this.activeTab === 'draw') return this.renderDrawTab(book, page);
    if (this.activeTab === 'templates') return this.renderTemplatesTab(book, page);
    if (this.activeTab === 'world') return this.renderWorldTab(book);
    if (this.activeTab === 'credits') return this.renderCreditsTab(book);
    return this.renderWriteTab(book, page);
  },

  renderWriteTab(book, page) {
    const bgObj = PAPER_BG_OPTIONS.find(x => x.id === book.paperBg) || PAPER_BG_OPTIONS[0];
    const lineObj = PAPER_LINE_OPTIONS.find(x => x.id === book.paperLines) || PAPER_LINE_OPTIONS[0];
    const fontObj = FONT_OPTIONS.find(x => x.id === book.fontFamily) || FONT_OPTIONS[0];
    const particlesHtml = renderPaperParticlesHtml(book.paperBg, Store.settings.pausePaperAnimations);

    return `
      <!-- Formatting & Design Toolbar -->
      <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-3 shadow-sm">
        <!-- Row 1: Typography & Paper Style -->
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
          <div class="col-span-2">
            <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Jenis Font (${FONT_OPTIONS.length})</label>
            <select id="ed-font-select" class="app-input py-1.5 text-xs">
              ${FONT_OPTIONS.map(f => `<option value="${f.id}" ${book.fontFamily === f.id ? 'selected' : ''}>${f.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Ukuran (${book.fontSize}px)</label>
            <div class="flex items-center gap-1">
              <button type="button" id="ed-font-dec" class="btn-secondary py-1.5 px-2.5 text-xs">A-</button>
              <input id="ed-font-size" type="range" min="12" max="32" value="${book.fontSize}" class="w-full accent-blue-600">
              <button type="button" id="ed-font-inc" class="btn-secondary py-1.5 px-2.5 text-xs">A+</button>
            </div>
          </div>
          <div>
            <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Garis Kertas</label>
            <select id="ed-line-select" class="app-input py-1.5 text-xs">
              ${PAPER_LINE_OPTIONS.map(l => `<option value="${l.id}" ${book.paperLines === l.id ? 'selected' : ''}>${l.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Latar Halaman</label>
            <select id="ed-bg-select" class="app-input py-1.5 text-xs">
              ${PAPER_BG_OPTIONS.map(b => `<option value="${b.id}" ${book.paperBg === b.id ? 'selected' : ''}>${b.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-[10px] font-bold uppercase text-slate-400 mb-1">Spasi Baris</label>
            <select id="ed-lh-select" class="app-input py-1.5 text-xs">
              <option value="1.4" ${book.lineHeight == 1.4 ? 'selected' : ''}>Rapat (1.4)</option>
              <option value="1.75" ${book.lineHeight == 1.75 ? 'selected' : ''}>Standar (1.75)</option>
              <option value="2.1" ${book.lineHeight == 2.1 ? 'selected' : ''}>Lega (2.1)</option>
            </select>
          </div>
        </div>

        <!-- Row 2: Rich Text & Media Controls -->
        <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button type="button" data-cmd="undo" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Undo Ketikan"><i data-lucide="undo-2" class="w-4 h-4"></i></button>
          <button type="button" data-cmd="redo" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Redo Ketikan"><i data-lucide="redo-2" class="w-4 h-4"></i></button>
          <span class="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-0.5"></span>
          <button type="button" data-cmd="bold" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Tebal"><i data-lucide="bold" class="w-4 h-4"></i></button>
          <button type="button" data-cmd="italic" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Miring"><i data-lucide="italic" class="w-4 h-4"></i></button>
          <button type="button" data-cmd="underline" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Garis Bawah"><i data-lucide="underline" class="w-4 h-4"></i></button>
          <button type="button" data-cmd="strikeThrough" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Coret"><i data-lucide="strikethrough" class="w-4 h-4"></i></button>
          <label class="inline-flex items-center gap-1 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer" title="Warna Teks">
            <span>Teks</span>
            <input id="ed-text-color" type="color" value="#1e293b" class="w-4 h-4 border-0 p-0 bg-transparent cursor-pointer">
          </label>
          <label class="inline-flex items-center gap-1 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer" title="Stabilo / Sorotan Teks">
            <span>Stabilo</span>
            <input id="ed-hilite-color" type="color" value="#fef08a" class="w-4 h-4 border-0 p-0 bg-transparent cursor-pointer">
          </label>
          <span class="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-0.5"></span>
          <button type="button" data-cmd="justifyLeft" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Rata Kiri"><i data-lucide="align-left" class="w-4 h-4"></i></button>
          <button type="button" data-cmd="justifyCenter" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Rata Tengah"><i data-lucide="align-center" class="w-4 h-4"></i></button>
          <button type="button" data-cmd="justifyRight" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Rata Kanan"><i data-lucide="align-right" class="w-4 h-4"></i></button>
          <button type="button" data-cmd="justifyFull" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Rata Kiri-Kanan"><i data-lucide="align-justify" class="w-4 h-4"></i></button>
          <span class="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-0.5"></span>
          <button type="button" data-cmd="insertUnorderedList" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Daftar Poin"><i data-lucide="list" class="w-4 h-4"></i></button>
          <button type="button" data-cmd="insertOrderedList" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Daftar Angka"><i data-lucide="list-ordered" class="w-4 h-4"></i></button>
          <button type="button" id="ed-btn-quote" class="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Sisip Kutipan (Blockquote)"><i data-lucide="quote" class="w-4 h-4"></i></button>
          <button type="button" data-cmd="insertHorizontalRule" class="fmt-btn p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800" title="Garis Pemisah Adegan"><i data-lucide="minus" class="w-4 h-4"></i></button>
          <span class="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-0.5"></span>
          <div class="inline-flex items-center gap-1">
            <button type="button" id="ed-btn-dropcap" class="px-2 py-1 rounded text-xs font-bold border ${book.dropCap ? 'bg-blue-50 border-blue-400 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'border-slate-200 dark:border-slate-700'}" title="Huruf Awal Besar (Drop Cap)">Drop Cap</button>
            <input id="ed-dropcap-color" type="color" value="${book.dropCapColor || '#2563eb'}" class="w-6 h-6 rounded border border-slate-300 dark:border-slate-700 cursor-pointer" title="Pilih Warna Huruf Besar (Drop Cap)">
          </div>
          <button type="button" id="ed-btn-indent" class="px-2 py-1 rounded text-xs font-semibold border ${book.paragraphIndent ? 'bg-blue-50 border-blue-400 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'border-slate-200 dark:border-slate-700'}" title="Indentasi Paragraf Menjorok">Indentasi</button>
          <select id="ed-ls-select" class="app-input py-1 px-2 w-28 text-[11px]" title="Spasi Antar Huruf">
            <option value="0em" ${!book.letterSpacing || book.letterSpacing === '0em' ? 'selected' : ''}>Huruf Normal</option>
            <option value="0.04em" ${book.letterSpacing === '0.04em' ? 'selected' : ''}>Huruf Lebar</option>
            <option value="0.08em" ${book.letterSpacing === '0.08em' ? 'selected' : ''}>Huruf Ekstra</option>
          </select>
          <select id="ed-padding-select" class="app-input py-1 px-2 w-28 text-[11px]" title="Margin / Lebar Kertas">
            <option value="compact" ${book.pagePadding === 'compact' ? 'selected' : ''}>Margin Rapat</option>
            <option value="standard" ${!book.pagePadding || book.pagePadding === 'standard' ? 'selected' : ''}>Margin Standar</option>
            <option value="wide" ${book.pagePadding === 'wide' ? 'selected' : ''}>Margin Lebar</option>
          </select>
          <button type="button" id="ed-btn-case" class="px-2 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Ubah Kapitalisasi Teks Terseleksi (Aa -> AA -> aa)">Aa</button>
          <button type="button" id="ed-btn-timestamp" class="px-2 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Sisip Tanggal &amp; Waktu">Tanggal</button>
          <button type="button" id="ed-btn-ornament" class="px-2 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Sisip Ornamen Pemisah Bab">* * *</button>
          <button type="button" id="ed-btn-pagenum-toggle" class="px-2 py-1 rounded text-xs font-semibold border ${book.showPageNumber !== false ? 'bg-blue-50 border-blue-400 text-blue-700 dark:bg-blue-950 dark:text-blue-300' : 'border-slate-200 dark:border-slate-700'}" title="Tampilkan / Sembunyikan Nomor Halaman">No. Hal</button>
          <button type="button" id="ed-btn-eraser-fmt" class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-rose-50 hover:text-rose-600 cursor-pointer" title="Eraser: Hapus Format Teks">
            <i data-lucide="eraser" class="w-3.5 h-3.5"></i>
            <span>Eraser Format</span>
          </button>
          <label class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 hover:bg-blue-100 cursor-pointer" title="Tambahkan Gambar ke Halaman">
            <i data-lucide="image-plus" class="w-3.5 h-3.5"></i>
            <span>Sisipkan Gambar</span>
            <input id="ed-insert-image" type="file" accept="image/*" class="hidden">
          </label>
          ${bgObj.animated ? `
            <button type="button" id="ed-btn-pause-anim" class="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold border border-slate-200 dark:border-slate-700 cursor-pointer">
              <i data-lucide="${Store.settings.pausePaperAnimations ? 'play' : 'pause'}" class="w-3.5 h-3.5"></i>
              <span>${Store.settings.pausePaperAnimations ? 'Putar Animasi' : 'Jeda Animasi'}</span>
            </button>
          ` : ''}
        </div>

        <!-- Find & Replace Bar -->
        <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <input id="ed-find-input" type="text" placeholder="Cari kata..." class="app-input py-1 px-2.5 w-36 text-xs">
          <input id="ed-replace-input" type="text" placeholder="Ganti dengan..." class="app-input py-1 px-2.5 w-36 text-xs">
          <button type="button" id="ed-btn-replace" class="btn-secondary py-1 px-2.5 text-xs">Ganti Semua</button>
          <select id="ed-scene-tpl" class="app-input py-1 px-2 w-36 text-xs" title="Sisip Template Adegan Cepat">
            <option value="">+ Template Adegan</option>
            <option value="conflict">Dialog Konflik</option>
            <option value="action">Adegan Aksi</option>
            <option value="monologue">Monolog Batin</option>
            <option value="setting">Deskripsi Latar</option>
          </select>
          <button type="button" id="ed-btn-footnote" class="btn-secondary py-1 px-2 text-xs" title="Sisip Catatan Kaki">Footnote</button>
          <button type="button" id="ed-btn-vintage" class="px-2 py-1 rounded text-xs font-semibold border ${book.vintagePaper ? 'bg-amber-50 border-amber-400 text-amber-700' : 'border-slate-200 dark:border-slate-700'}" title="Efek Kertas Tua">Vintage</button>
          <label class="inline-flex items-center gap-1 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-[11px] cursor-pointer" title="Warna Tinta Kustom">
            <span>Tinta</span>
            <input id="ed-ink-color" type="color" value="${book.inkColor || '#1e293b'}" class="w-4 h-4 border-0 p-0 bg-transparent cursor-pointer">
          </label>
          <button type="button" id="ed-btn-quick-preview" class="btn-secondary py-1 px-2.5 text-xs" title="Pratinjau Cepat">Pratinjau</button>
          <span class="ml-auto text-[11px] text-emerald-600 dark:text-emerald-400 font-medium" id="ed-save-status">Tersimpan otomatis</span>
        </div>
      </div>

      <!-- Page Title, Layout, Revision & Numbering Meta -->
      <div class="grid grid-cols-2 sm:grid-cols-8 gap-3">
        <div>
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Nomor Hal.</label>
          <input id="ed-page-label" type="text" value="${escapeHtml(page.label)}" class="app-input py-1.5 text-sm font-mono">
        </div>
        <div class="col-span-2 sm:col-span-3">
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Judul Bab / Halaman</label>
          <input id="ed-page-title" type="text" value="${escapeHtml(page.title)}" class="app-input py-1.5 text-sm font-semibold">
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Tata Letak</label>
          <select id="ed-page-layout" class="app-input py-1.5 text-xs font-semibold">
            <option value="text" ${!page.layout || page.layout === 'text' ? 'selected' : ''}>Teks Cerita</option>
            <option value="illustration" ${page.layout === 'illustration' ? 'selected' : ''}>1 Foto Penuh (Light Novel)</option>
            <option value="manga-full" ${page.layout === 'manga-full' ? 'selected' : ''}>Panel Penuh (Manga)</option>
          </select>
        </div>
        <div class="sm:col-span-2">
          <label class="block text-[11px] font-semibold text-slate-500 mb-1">Status Revisi</label>
          <select id="ed-page-rev" class="app-input py-1.5 text-xs font-semibold">
            ${['Draf', 'Revisi', 'Final'].map(r => `<option value="${r}" ${(page.revision || 'Draf') === r ? 'selected' : ''}>${r}</option>`).join('')}
          </select>
        </div>
      </div>

      <!-- Live Paper Sheet -->
      <div class="paper-surface ${bgObj.className} ${lineObj.className} rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg ${book.pagePadding === 'compact' ? 'p-4 sm:p-6' : book.pagePadding === 'wide' ? 'p-10 sm:p-16' : 'p-8 sm:p-12'} min-h-[760px]" style="${book.vintagePaper ? 'box-shadow: inset 0 0 70px rgba(180,130,70,0.22);' : ''} ${book.inkColor ? 'color:' + book.inkColor + ';' : ''}">
        ${particlesHtml}
        <div class="relative z-10 space-y-5">
          <div class="flex items-center justify-between border-b border-current/15 pb-2 text-xs opacity-60">
            <span>${escapeHtml(book.title)} ${page.locked ? '(Terkunci)' : ''}</span>
            <span>${book.showPageNumber !== false ? 'Halaman ' + escapeHtml(page.label) : ''}</span>
          </div>

          ${page.image ? `
            <div class="relative group rounded-xl overflow-hidden border border-current/20 max-w-md mx-auto">
              <img src="${page.image}" alt="Ilustrasi halaman" class="w-full max-h-72 object-contain bg-black/5">
              <button type="button" id="ed-remove-page-img" class="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-600 text-white text-xs shadow hover:bg-rose-700 cursor-pointer" title="Hapus Gambar">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
          ` : ''}

          ${page.drawing ? `
            <div class="relative rounded-xl overflow-hidden border border-current/20 max-w-md mx-auto">
              <img src="${page.drawing}" alt="Sketsa kanvas" class="w-full max-h-64 object-contain bg-white/80">
            </div>
          ` : ''}

          ${(page.layout === 'illustration' || page.layout === 'manga-full') ? `
            <div class="rounded-xl border-2 border-dashed border-current/25 p-4 flex flex-col items-center justify-center min-h-[580px] bg-black/[0.02]">
              ${(page.image || page.drawing) ? `
                <img src="${page.image || page.drawing}" alt="Ilustrasi penuh" class="w-full max-h-[560px] object-contain rounded-lg">
              ` : `
                <div class="text-center space-y-2 opacity-65">
                  <i data-lucide="image" class="w-10 h-10 mx-auto"></i>
                  <p class="text-xs font-semibold">Mode ${page.layout === 'illustration' ? 'Ilustrasi Penuh 1 Halaman (Light Novel)' : 'Panel Penuh (Manga)'}</p>
                  <p class="text-[11px]">Gunakan tombol <b>Sisipkan Gambar</b> di atas atau tab <b>Kanvas Gambar &amp; Eraser</b>.</p>
                </div>
              `}
            </div>
          ` : `
          <div id="ed-rich-editor"
               contenteditable="${!page.locked}"
               spellcheck="false"
               class="outline-none min-h-[620px] ${book.paperLines === 'lined' ? 'notebook-lined' : ''} ${book.dropCap && page.type === 'chapter' ? 'drop-cap-text' : ''} ${book.paragraphIndent ? 'paragraph-indent' : ''} ${page.locked ? 'opacity-85 cursor-not-allowed' : ''}"
               style="--drop-cap-color: ${book.dropCapColor || '#2563eb'}; --line-step: ${Math.round(book.fontSize * book.lineHeight)}px; font-family: ${fontObj.css}; font-size: ${book.fontSize}px; line-height: ${Math.round(book.fontSize * book.lineHeight)}px; letter-spacing: ${book.letterSpacing || '0em'};">${sanitizeHtml(page.content)}</div>
          `}
        </div>
      </div>

      <!-- Author Note (Private per-page plot/outline note) -->
      <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
        <div class="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span class="flex items-center gap-1.5"><i data-lucide="sticky-note" class="w-3.5 h-3.5 text-amber-500"></i>Catatan Pinggir Penulis (Hanya tampil di Editor, tidak ikut terbit)</span>
          <span>Estimasi baca halaman ini: ~${Math.max(1, Math.ceil(((page.content || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length) / 180))} menit</span>
        </div>
        <textarea id="ed-author-note" rows="2" placeholder="Tulis catatan alur, ide adegan, atau pengingat untuk halaman ini..." class="app-input text-xs">${escapeHtml(page.authorNote || '')}</textarea>
      </div>
    `;
  },

  renderCoverTab(book) {
    const coverStyle = book.coverImage
      ? `background-image: url('${book.coverImage}'); background-size: cover; background-position: center;`
      : `background: ${book.coverGradient};`;

    return `
      <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
        <div class="md:col-span-5 flex flex-col items-center">
          <div class="w-56 h-80 rounded-r-2xl rounded-l-md shadow-xl p-5 flex flex-col justify-between text-white relative overflow-hidden" style="${coverStyle}">
            <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/30"></div>
            <div class="relative z-10 flex justify-between items-center text-[11px] font-bold uppercase tracking-wider">
              <span>${escapeHtml(book.category)}</span>
              <span>${escapeHtml(book.genre)}</span>
            </div>
            <div class="relative z-10">
              <h3 class="font-serif text-xl font-bold leading-snug">${escapeHtml(book.title)}</h3>
              <p class="text-xs text-slate-200 mt-1">Oleh ${escapeHtml(book.author)}</p>
            </div>
          </div>
          ${book.coverImage ? `
            <button type="button" id="ed-remove-cover" class="mt-3 text-xs text-rose-600 hover:underline cursor-pointer">
              Hapus Gambar Cover &amp; Gunakan Gradien
            </button>
          ` : ''}
        </div>

        <div class="md:col-span-7 space-y-4">
          <h2 class="text-base font-bold">Pengaturan Sampul (Cover Book)</h2>
          <div>
            <label class="block text-xs font-semibold mb-1.5">Upload Gambar Cover Sendiri</label>
            <label class="flex flex-col items-center justify-center gap-2 p-5 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 cursor-pointer bg-slate-50 dark:bg-slate-800/40">
              <i data-lucide="upload-cloud" class="w-7 h-7 text-blue-600"></i>
              <span class="text-xs font-semibold">Klik untuk pilih gambar cover (JPG, PNG, WebP)</span>
              <input id="ed-cover-upload" type="file" accept="image/*" class="hidden">
            </label>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1.5">Atau Pilih Warna Gradien Cover</label>
            <div class="flex flex-wrap gap-2">
              ${COVER_GRADIENTS.map(g => `
                <button type="button" data-cover-grad="${g.css}" class="w-9 h-9 rounded-lg border-2 ${book.coverGradient === g.css ? 'border-blue-500 scale-105' : 'border-transparent'} cursor-pointer shadow-sm" style="background:${g.css}" title="${g.label}"></button>
              `).join('')}
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold mb-1">Judul Buku</label>
              <input id="ed-meta-title" type="text" value="${escapeHtml(book.title)}" class="app-input">
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Nama Penulis</label>
              <input id="ed-meta-author" type="text" value="${escapeHtml(book.author)}" class="app-input">
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Format Karya</label>
              <select id="ed-meta-cat" class="app-input">
                ${['Novel', 'Light Novel', 'Manga', 'Cerpen'].map(c => `<option value="${c}" ${book.category === c ? 'selected' : ''}>${c}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Genre</label>
              <input id="ed-meta-genre" type="text" value="${escapeHtml(book.genre)}" class="app-input">
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Status Seri</label>
              <select id="ed-meta-status" class="app-input">
                ${['On-Going', 'Tamat', 'Hiatus'].map(s => `<option value="${s}" ${book.status === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Tag / Kata Kunci (pisahkan koma)</label>
              <input id="ed-meta-tags" type="text" value="${escapeHtml((book.tags || []).join(', '))}" placeholder="fantasi, aksi, sihir" class="app-input">
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Sinopsis</label>
            <textarea id="ed-meta-synopsis" rows="3" class="app-input">${escapeHtml(book.synopsis)}</textarea>
          </div>
        </div>
      </div>
    `;
  },

  renderDrawTab(book, page) {
    return `
      <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-base font-bold">Kanvas Gambar Ilustrasi &amp; Manga</h2>
            <p class="text-xs text-slate-500">Gambar langsung untuk halaman <b>${escapeHtml(page.label)} (${escapeHtml(page.title)})</b>. Gunakan Kuas atau Eraser (Penghapus).</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" data-draw-tool="brush" class="${this.drawTool === 'brush' ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs">
              <i data-lucide="brush" class="w-3.5 h-3.5"></i><span>Kuas</span>
            </button>
            <button type="button" data-draw-tool="line" class="${this.drawTool === 'line' ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs">
              <i data-lucide="slash" class="w-3.5 h-3.5"></i><span>Garis</span>
            </button>
            <button type="button" data-draw-tool="rect" class="${this.drawTool === 'rect' ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs">
              <i data-lucide="square" class="w-3.5 h-3.5"></i><span>Panel</span>
            </button>
            <button type="button" data-draw-tool="circle" class="${this.drawTool === 'circle' ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs">
              <i data-lucide="circle" class="w-3.5 h-3.5"></i><span>Lingkaran</span>
            </button>
            <button type="button" data-draw-tool="bubble" class="${this.drawTool === 'bubble' ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs">
              <i data-lucide="message-circle" class="w-3.5 h-3.5"></i><span>Balon</span>
            </button>
            <button type="button" data-draw-tool="text" class="${this.drawTool === 'text' ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs">
              <i data-lucide="type" class="w-3.5 h-3.5"></i><span>Teks</span>
            </button>
            <button type="button" data-draw-tool="fill" class="${this.drawTool === 'fill' ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs">
              <i data-lucide="paint-bucket" class="w-3.5 h-3.5"></i><span>Isi</span>
            </button>
            <button type="button" data-draw-tool="spray" class="${this.drawTool === 'spray' ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs">
              <i data-lucide="sparkles" class="w-3.5 h-3.5"></i><span>Spray</span>
            </button>
            <button type="button" data-draw-tool="eraser" class="${this.drawTool === 'eraser' ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs">
              <i data-lucide="eraser" class="w-3.5 h-3.5"></i><span>Eraser</span>
            </button>
            <input id="draw-color-picker" type="color" value="${this.drawColor}" class="w-8 h-8 rounded cursor-pointer border border-slate-300" title="Warna Kuas">
            <select id="draw-size-select" class="app-input py-1 px-2 w-24 text-xs">
              <option value="2" ${this.drawSize === 2 ? 'selected' : ''}>Tipis (2px)</option>
              <option value="4" ${this.drawSize === 4 ? 'selected' : ''}>Sedang (4px)</option>
              <option value="10" ${this.drawSize === 10 ? 'selected' : ''}>Tebal (10px)</option>
              <option value="22" ${this.drawSize === 22 ? 'selected' : ''}>Besar (22px)</option>
            </select>
            <button type="button" id="draw-btn-flip" class="btn-secondary py-1.5 px-2 text-xs" title="Balik Cermin Horizontal">Flip</button>
            <button type="button" id="draw-btn-mono" class="btn-secondary py-1.5 px-2 text-xs" title="Filter Hitam-Putih Manga">B&amp;W</button>
            <button type="button" id="draw-btn-grid" class="${this.canvasGrid ? 'btn-primary' : 'btn-secondary'} py-1.5 px-2.5 text-xs" title="Garis Bantu 3x3">Grid</button>
            <button type="button" id="draw-btn-undo" class="btn-secondary py-1.5 px-2.5 text-xs" title="Batalkan Goresan Terakhir">Undo</button>
            <button type="button" id="draw-btn-download" class="btn-secondary py-1.5 px-2.5 text-xs" title="Unduh Gambar PNG">Unduh PNG</button>
            <button type="button" id="draw-btn-clear" class="btn-danger-outline py-1.5 px-2.5 text-xs">Bersihkan</button>
            <button type="button" id="draw-btn-save" class="btn-primary py-1.5 px-3 text-xs">
              <i data-lucide="check" class="w-3.5 h-3.5"></i>
              <span>Simpan ke Halaman</span>
            </button>
          </div>
        </div>

        <div class="relative border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-white flex justify-center">
          <canvas id="ed-drawing-canvas" width="760" height="420" class="w-full max-w-[760px] h-auto touch-none cursor-crosshair bg-white"></canvas>
          ${this.canvasGrid ? `
            <div class="pointer-events-none absolute inset-0 max-w-[760px] mx-auto grid grid-cols-3 grid-rows-3 border border-blue-400/30">
              <div class="border border-blue-400/25"></div><div class="border border-blue-400/25"></div><div class="border border-blue-400/25"></div>
              <div class="border border-blue-400/25"></div><div class="border border-blue-400/25"></div><div class="border border-blue-400/25"></div>
              <div class="border border-blue-400/25"></div><div class="border border-blue-400/25"></div><div class="border border-blue-400/25"></div>
            </div>
          ` : ''}
        </div>
      </div>
    `;
  },

  renderWorldTab(book) {
    const chars = book.characters || [];
    const locs = book.locations || [];
    return `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 class="text-base font-bold flex items-center gap-2"><i data-lucide="users" class="w-4 h-4 text-blue-600"></i>Daftar Tokoh / Karakter</h2>
          <form id="world-char-form" class="space-y-2">
            <input id="world-char-name" type="text" placeholder="Nama Karakter" class="app-input text-xs" required>
            <input id="world-char-role" type="text" placeholder="Peran &amp; Sifat (mis: Protagonis, Pemberani)" class="app-input text-xs" required>
            <button type="submit" class="btn-primary py-1.5 px-3 text-xs w-full justify-center">Tambah Karakter</button>
          </form>
          <div class="space-y-2 max-h-64 overflow-y-auto">
            ${chars.length === 0 ? '<p class="text-xs text-slate-500">Belum ada karakter terdaftar.</p>' : chars.map((ch, idx) => `
              <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between gap-2 text-xs">
                <div><p class="font-bold">${escapeHtml(ch.name)}</p><p class="text-slate-500">${escapeHtml(ch.role)}</p></div>
                <button type="button" data-del-char="${idx}" class="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 class="text-base font-bold flex items-center gap-2"><i data-lucide="map-pin" class="w-4 h-4 text-emerald-600"></i>Lokasi &amp; Latar Dunia</h2>
          <form id="world-loc-form" class="space-y-2">
            <input id="world-loc-name" type="text" placeholder="Nama Lokasi / Kota / Dunia" class="app-input text-xs" required>
            <input id="world-loc-desc" type="text" placeholder="Deskripsi singkat suasana lokasi" class="app-input text-xs" required>
            <button type="submit" class="btn-primary py-1.5 px-3 text-xs w-full justify-center">Tambah Lokasi</button>
          </form>
          <div class="space-y-2 max-h-64 overflow-y-auto">
            ${locs.length === 0 ? '<p class="text-xs text-slate-500">Belum ada lokasi terdaftar.</p>' : locs.map((lc, idx) => `
              <div class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between gap-2 text-xs">
                <div><p class="font-bold">${escapeHtml(lc.name)}</p><p class="text-slate-500">${escapeHtml(lc.desc)}</p></div>
                <button type="button" data-del-loc="${idx}" class="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderTemplatesTab(book, page) {
    return `
      <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div>
          <h2 class="text-base font-bold">Template Halaman Cepat</h2>
          <p class="text-xs text-slate-500">Sisipkan struktur halaman siap pakai ke halaman aktif atau buat halaman baru.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${this.renderTemplateCard('roman', 'Halaman Pembukaan (I-VII)', 'Tambahkan halaman pembukaan Romawi baru (Prakata/Prolog).', 'bookmark')}
          ${this.renderTemplateCard('chapter', 'Bab Cerita Baru', 'Tambahkan halaman isi bab dengan penomoran angka.', 'book-open')}
          ${this.renderTemplateCard('toc', 'Daftar Isi Otomatis', 'Perbarui halaman aktif dengan daftar semua bab di buku ini.', 'list')}
          ${this.renderTemplateCard('manga_panel', 'Template Dialog Manga', 'Sisipkan struktur teks Panel 1-4 untuk naskah komik/manga.', 'panels-top-left')}
          ${this.renderTemplateCard('colophon', 'Halaman Belakang (Kolofon)', 'Tambahkan halaman penutup berisi kredit penulis & kontributor.', 'users')}
        </div>
      </div>
    `;
  },

  renderTemplateCard(key, title, desc, icon) {
    return `
      <button type="button" data-apply-tpl="${key}" class="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 transition-all cursor-pointer space-y-2">
        <div class="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 grid place-items-center">
          <i data-lucide="${icon}" class="w-4 h-4"></i>
        </div>
        <h3 class="text-sm font-bold">${title}</h3>
        <p class="text-xs text-slate-500">${desc}</p>
      </button>
    `;
  },

  renderCreditsTab(book) {
    const c = book.contributors || {};
    return `
      <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div>
          <h2 class="text-base font-bold">Halaman Paling Belakang — Penulis &amp; Kontributor</h2>
          <p class="text-xs text-slate-500">Data ini tampil di bagian kolofon/belakang buku saat dibaca di Mode Baca 3D.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold mb-1">Penulis Utama</label>
            <input id="cred-writer" type="text" value="${escapeHtml(c.writer || book.author)}" class="app-input">
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Ilustrator / Desainer Sampul</label>
            <input id="cred-illustrator" type="text" value="${escapeHtml(c.illustrator || '')}" class="app-input">
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Editor Naskah</label>
            <input id="cred-editor" type="text" value="${escapeHtml(c.editor || '')}" class="app-input">
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Penerbit / Komunitas</label>
            <input id="cred-publisher" type="text" value="${escapeHtml(c.publisher || '')}" class="app-input">
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Tahun Terbit</label>
            <input id="cred-year" type="text" value="${escapeHtml(c.year || '')}" class="app-input">
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Ucapan Terima Kasih / Catatan Penutup</label>
          <textarea id="cred-ack" rows="3" class="app-input">${escapeHtml(c.acknowledgment || '')}</textarea>
        </div>
        <button type="button" id="cred-btn-save" class="btn-primary">
          <i data-lucide="save" class="w-4 h-4"></i>
          <span>Simpan Data Kontributor</span>
        </button>
      </div>
    `;
  },

  bindEvents(container, app, book, page) {
    // Top buttons
    container.querySelector('#ed-btn-zen')?.addEventListener('click', () => {
      document.body.classList.toggle('zen-mode');
      app.toast(document.body.classList.contains('zen-mode') ? 'Mode Fokus aktif (Tekan Esc untuk keluar)' : 'Mode Fokus dimatikan');
    });

    container.querySelector('#ed-btn-publish')?.addEventListener('click', async () => {
      book.published = !book.published;
      book.updatedAt = new Date().toISOString();
      Store.save();
      if (app.currentUser) {
        try {
          await syncBookToCloud(book, app.currentUser);
          app.toast(book.published ? 'Buku diterbitkan ke Komunitas & Cloud Firestore!' : 'Buku dikembalikan ke Draf (disinkronkan ke Cloud)');
        } catch (err) {
          app.toast(book.published ? 'Diterbitkan di lokal, gagal sinkron Cloud: ' + err.message : 'Dikembalikan ke Draf');
        }
      } else {
        app.toast(book.published ? 'Buku diterbitkan di lokal (Masuk Google untuk tampil ke semua orang)' : 'Buku dikembalikan ke status Draf');
      }
      this.render(container, app);
    });

    container.querySelector('#ed-btn-delete-book')?.addEventListener('click', () => {
      if (confirm(`Hapus permanen buku "${book.title}"? Tindakan ini tidak bisa dibatalkan.`)) {
        Store.deleteBook(book.id);
        app.updateActiveBookPill();
        app.toast('Buku berhasil dihapus');
        app.navigate('home');
      }
    });

    container.querySelector('#ed-page-search')?.addEventListener('input', (e) => {
      this.pageSearch = e.target.value;
      this.render(container, app);
      const searchEl = container.querySelector('#ed-page-search');
      if (searchEl) {
        searchEl.focus();
        searchEl.setSelectionRange(searchEl.value.length, searchEl.value.length);
      }
    });

    container.querySelector('#ed-btn-read')?.addEventListener('click', () => app.navigate('reader'));

    // Tabs
    container.querySelectorAll('[data-ed-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.edTab;
        this.render(container, app);
      });
    });

    // Page List Navigation
    container.querySelectorAll('[data-page-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.setActivePage(Number(btn.dataset.pageIdx));
        this.render(container, app);
      });
    });

    container.querySelector('#ed-btn-add-page')?.addEventListener('click', () => {
      const chapterPages = book.pages.filter(p => p.type === 'chapter');
      const nextNum = chapterPages.length + 1;
      const insertAt = page.type === 'back' ? Store.activePageIndex : Store.activePageIndex + 1;
      const newPage = {
        id: 'p_' + Date.now(),
        label: String(nextNum),
        type: 'chapter',
        title: `Halaman Lanjutan ${nextNum}`,
        content: '<p>Lanjutkan cerita Anda di halaman ini...</p>',
        image: '',
        drawing: ''
      };
      book.pages.splice(insertAt, 0, newPage);
      Store.activePageIndex = insertAt;
      Store.save();
      app.toast('Halaman baru ditambahkan');
      this.render(container, app);
    });

    container.querySelector('#ed-btn-add-chapter')?.addEventListener('click', () => {
      const chapCount = book.pages.filter(p => p.type === 'chapter' && /^Bab\s/i.test(p.title)).length + 1;
      const pageNum = book.pages.filter(p => p.type === 'chapter').length + 1;
      const newChap = {
        id: 'p_' + Date.now(),
        label: String(pageNum),
        type: 'chapter',
        title: `Bab ${chapCount} — Judul Bab Baru`,
        content: '<p>Mulai menulis bab baru di sini...</p>',
        image: '',
        drawing: ''
      };
      const backIdx = book.pages.findIndex(p => p.type === 'back');
      if (backIdx !== -1) {
        book.pages.splice(backIdx, 0, newChap);
        Store.activePageIndex = backIdx;
      } else {
        book.pages.push(newChap);
        Store.activePageIndex = book.pages.length - 1;
      }
      Store.save();
      app.toast(`Bab ${chapCount} berhasil ditambahkan`);
      this.render(container, app);
    });

    container.querySelector('#ed-btn-dup-page')?.addEventListener('click', () => {
      const clone = { ...page, id: 'p_' + Date.now(), title: page.title + ' (Salinan)' };
      book.pages.splice(Store.activePageIndex + 1, 0, clone);
      Store.activePageIndex += 1;
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#ed-btn-move-up')?.addEventListener('click', () => {
      if (Store.activePageIndex <= 0) return;
      const i = Store.activePageIndex;
      [book.pages[i - 1], book.pages[i]] = [book.pages[i], book.pages[i - 1]];
      Store.activePageIndex -= 1;
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#ed-btn-move-down')?.addEventListener('click', () => {
      if (Store.activePageIndex >= book.pages.length - 1) return;
      const i = Store.activePageIndex;
      [book.pages[i + 1], book.pages[i]] = [book.pages[i], book.pages[i + 1]];
      Store.activePageIndex += 1;
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#ed-btn-del-page')?.addEventListener('click', () => {
      if (page.locked) {
        app.toast('Halaman terkunci! Buka kunci terlebih dahulu untuk menghapus.');
        return;
      }
      if (book.pages.length <= 1) {
        app.toast('Buku harus memiliki minimal 1 halaman.');
        return;
      }
      book.pages.splice(Store.activePageIndex, 1);
      Store.activePageIndex = Math.max(0, Store.activePageIndex - 1);
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#ed-btn-lock-page')?.addEventListener('click', () => {
      page.locked = !page.locked;
      Store.save();
      app.toast(page.locked ? 'Halaman dikunci agar aman dari edit/hapus' : 'Kunci halaman dibuka');
      this.render(container, app);
    });

    container.querySelector('#ed-btn-move-first')?.addEventListener('click', () => {
      if (Store.activePageIndex <= 0) return;
      const [item] = book.pages.splice(Store.activePageIndex, 1);
      book.pages.unshift(item);
      Store.activePageIndex = 0;
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#ed-btn-move-last')?.addEventListener('click', () => {
      if (Store.activePageIndex >= book.pages.length - 1) return;
      const [item] = book.pages.splice(Store.activePageIndex, 1);
      book.pages.push(item);
      Store.activePageIndex = book.pages.length - 1;
      Store.save();
      this.render(container, app);
    });

    container.querySelector('#ed-btn-export-md')?.addEventListener('click', () => {
      const md = `# ${book.title}\n## ${page.label}. ${page.title}\n\n${(page.content || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<[^>]+>/g, '')}`;
      app.downloadFile(`hal-${page.label}.md`, md, 'text/markdown');
      app.toast('Halaman diekspor ke Markdown (.MD)');
    });

    // Write Tab Bindings
    if (this.activeTab === 'write') {
      const richEl = container.querySelector('#ed-rich-editor');
      const saveStatus = container.querySelector('#ed-save-status');

      const persistContent = () => {
        if (!richEl) return;
        page.content = sanitizeHtml(richEl.innerHTML);
        book.updatedAt = new Date().toISOString();
        if (Store.settings.autoSave) Store.save();
        if (saveStatus) saveStatus.textContent = 'Tersimpan otomatis';
        const wcEl = container.querySelector('#ed-word-counter');
        if (wcEl) {
          const text = (page.content || '').replace(/<[^>]+>/g, ' ').trim();
          const pw = text ? text.split(/\s+/).length : 0;
          wcEl.textContent = `${pw} kata di halaman ini (${Store.getTotalWords(book)} total)`;
        }
      };

      richEl?.addEventListener('input', () => {
        if (saveStatus) saveStatus.textContent = 'Menyimpan...';
        persistContent();
      });

      container.querySelectorAll('.fmt-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.execCommand(btn.dataset.cmd, false, null);
          persistContent();
        });
      });

      container.querySelector('#ed-btn-eraser-fmt')?.addEventListener('click', () => {
        document.execCommand('removeFormat', false, null);
        persistContent();
        app.toast('Format teks terseleksi dibersihkan');
      });

      container.querySelector('#ed-btn-dropcap')?.addEventListener('click', () => {
        book.dropCap = !book.dropCap;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-dropcap-color')?.addEventListener('input', (e) => {
        book.dropCapColor = e.target.value;
        Store.save();
        if (richEl) richEl.style.setProperty('--drop-cap-color', book.dropCapColor);
      });

      container.querySelector('#ed-text-color')?.addEventListener('input', (e) => {
        document.execCommand('foreColor', false, e.target.value);
        persistContent();
      });

      container.querySelector('#ed-hilite-color')?.addEventListener('input', (e) => {
        document.execCommand('hiliteColor', false, e.target.value);
        persistContent();
      });

      container.querySelector('#ed-btn-quote')?.addEventListener('click', () => {
        document.execCommand('formatBlock', false, 'blockquote');
        persistContent();
      });

      container.querySelector('#ed-btn-indent')?.addEventListener('click', () => {
        book.paragraphIndent = !book.paragraphIndent;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-ls-select')?.addEventListener('change', (e) => {
        book.letterSpacing = e.target.value;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-padding-select')?.addEventListener('change', (e) => {
        book.pagePadding = e.target.value;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-btn-pagenum-toggle')?.addEventListener('click', () => {
        book.showPageNumber = book.showPageNumber === false ? true : false;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-btn-case')?.addEventListener('click', () => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) {
          app.toast('Blok teks terlebih dahulu untuk mengubah huruf kapital');
          return;
        }
        const txt = sel.toString();
        const next = txt === txt.toUpperCase() ? txt.toLowerCase() : txt === txt.toLowerCase() ? txt.replace(/\b\w/g, c => c.toUpperCase()) : txt.toUpperCase();
        document.execCommand('insertText', false, next);
        persistContent();
      });

      container.querySelector('#ed-btn-timestamp')?.addEventListener('click', () => {
        const stamp = new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
        document.execCommand('insertText', false, `[${stamp}] `);
        persistContent();
      });

      container.querySelector('#ed-btn-ornament')?.addEventListener('click', () => {
        document.execCommand('insertHTML', false, '<p style="text-align:center; letter-spacing:0.5em; opacity:0.65;">* * *</p>');
        persistContent();
      });

      container.querySelector('#ed-author-note')?.addEventListener('input', (e) => {
        page.authorNote = e.target.value;
        if (Store.settings.autoSave) Store.save();
      });

      container.querySelector('#ed-font-select')?.addEventListener('change', (e) => {
        book.fontFamily = e.target.value;
        Store.save();
        this.render(container, app);
      });

      const updateFontSize = (val) => {
        book.fontSize = Math.min(32, Math.max(12, Number(val)));
        Store.save();
        this.render(container, app);
      };
      container.querySelector('#ed-font-size')?.addEventListener('change', (e) => updateFontSize(e.target.value));
      container.querySelector('#ed-font-dec')?.addEventListener('click', () => updateFontSize(book.fontSize - 1));
      container.querySelector('#ed-font-inc')?.addEventListener('click', () => updateFontSize(book.fontSize + 1));

      container.querySelector('#ed-line-select')?.addEventListener('change', (e) => {
        book.paperLines = e.target.value;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-bg-select')?.addEventListener('change', (e) => {
        book.paperBg = e.target.value;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-lh-select')?.addEventListener('change', (e) => {
        book.lineHeight = Number(e.target.value);
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-page-label')?.addEventListener('input', (e) => {
        page.label = e.target.value;
        Store.save();
      });

      container.querySelector('#ed-page-title')?.addEventListener('input', (e) => {
        page.title = e.target.value;
        Store.save();
      });

      container.querySelector('#ed-page-layout')?.addEventListener('change', (e) => {
        page.layout = e.target.value;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-insert-image')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          page.image = String(reader.result);
          Store.save();
          app.toast('Gambar ditambahkan ke halaman');
          this.render(container, app);
        };
        reader.readAsDataURL(file);
      });

      container.querySelector('#ed-remove-page-img')?.addEventListener('click', () => {
        page.image = '';
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-btn-pause-anim')?.addEventListener('click', () => {
        Store.settings.pausePaperAnimations = !Store.settings.pausePaperAnimations;
        Store.saveSettings();
        this.render(container, app);
      });

      container.querySelector('#ed-btn-replace')?.addEventListener('click', () => {
        const findVal = container.querySelector('#ed-find-input')?.value || '';
        const repVal = container.querySelector('#ed-replace-input')?.value || '';
        if (!findVal || !richEl) return;
        const safeFind = findVal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        richEl.innerHTML = sanitizeHtml(richEl.innerHTML.replace(new RegExp(safeFind, 'g'), escapeHtml(repVal)));
        persistContent();
        app.toast(`Kata "${findVal}" telah diganti.`);
      });

      container.querySelector('#ed-page-rev')?.addEventListener('change', (e) => {
        page.revision = e.target.value;
        Store.save();
        app.toast(`Status halaman diubah ke ${page.revision}`);
      });

      container.querySelector('#ed-scene-tpl')?.addEventListener('change', (e) => {
        const val = e.target.value;
        if (!val || !richEl) return;
        const tpls = {
          conflict: '<p><b>[Konflik]:</b> "Kau tahu ini tidak seharusnya terjadi," ujarnya tajam.</p><p>"Lalu apa yang kau harapkan dariku?" balasnya tanpa mengalihkan pandangan.</p>',
          action: '<p>Langkah kakinya menggema cepat di lorong batu. Dalam sekejap, bayangan itu melesat melewati celah pintu sebelum sempat tertutup.</p>',
          monologue: '<p><i>Apakah keputusan ini benar? Di dalam hati, keraguan dan tekad saling beradu tanpa suara.</i></p>',
          setting: '<p>Langit senja memancarkan rona jingga keemasan di atas atap-atap kota tua, sementara angin sore membawa aroma hujan yang baru reda.</p>'
        };
        richEl.innerHTML += tpls[val] || '';
        e.target.value = '';
        persistContent();
      });

      container.querySelector('#ed-btn-footnote')?.addEventListener('click', () => {
        const note = prompt('Masukkan teks catatan kaki (Footnote):');
        if (!note || !richEl) return;
        richEl.innerHTML += `<p style="font-size:0.8em; opacity:0.75; border-top:1px solid currentColor; padding-top:4px; margin-top:12px;">[Catatan Kaki]: ${escapeHtml(note)}</p>`;
        persistContent();
      });

      container.querySelector('#ed-btn-vintage')?.addEventListener('click', () => {
        book.vintagePaper = !book.vintagePaper;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-ink-color')?.addEventListener('input', (e) => {
        book.inkColor = e.target.value;
        Store.save();
        this.render(container, app);
      });

      container.querySelector('#ed-btn-quick-preview')?.addEventListener('click', () => {
        app.toast(`Pratinjau: ${page.title} (${((page.content || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length)} kata)`);
      });

      richEl?.addEventListener('keydown', () => {
        if (!Store.settings.typewriterSound) return;
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return;
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = 180 + Math.random() * 60;
          gain.gain.setValueAtTime(0.05, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.04);
        } catch (_) {}
      });
    }

    // Cover Tab Bindings
    if (this.activeTab === 'cover') {
      container.querySelector('#ed-cover-upload')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          book.coverImage = String(reader.result);
          Store.save();
          app.toast('Gambar Cover Book berhasil diperbarui');
          this.render(container, app);
        };
        reader.readAsDataURL(file);
      });

      container.querySelector('#ed-remove-cover')?.addEventListener('click', () => {
        book.coverImage = '';
        Store.save();
        this.render(container, app);
      });

      container.querySelectorAll('[data-cover-grad]').forEach(btn => {
        btn.addEventListener('click', () => {
          book.coverGradient = btn.dataset.coverGrad;
          book.coverImage = '';
          Store.save();
          app.toast('Tema gradien cover diperbarui');
          this.render(container, app);
        });
      });

      const bindMeta = (sel, field) => {
        container.querySelector(sel)?.addEventListener('input', (e) => {
          book[field] = e.target.value;
          book.updatedAt = new Date().toISOString();
          Store.save();
          app.updateActiveBookPill();
        });
      };
      bindMeta('#ed-meta-title', 'title');
      bindMeta('#ed-meta-author', 'author');
      bindMeta('#ed-meta-cat', 'category');
      bindMeta('#ed-meta-genre', 'genre');
      bindMeta('#ed-meta-synopsis', 'synopsis');
      bindMeta('#ed-meta-status', 'status');
      container.querySelector('#ed-meta-tags')?.addEventListener('input', (e) => {
        book.tags = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
        Store.save();
      });
    }

    // Worldbuilding Tab Bindings
    if (this.activeTab === 'world') {
      container.querySelector('#world-char-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = container.querySelector('#world-char-name')?.value.trim();
        const role = container.querySelector('#world-char-role')?.value.trim();
        if (!name || !role) return;
        book.characters = book.characters || [];
        book.characters.push({ name, role });
        Store.save();
        this.render(container, app);
      });
      container.querySelectorAll('[data-del-char]').forEach(btn => {
        btn.addEventListener('click', () => {
          book.characters.splice(Number(btn.dataset.delChar), 1);
          Store.save();
          this.render(container, app);
        });
      });
      container.querySelector('#world-loc-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = container.querySelector('#world-loc-name')?.value.trim();
        const desc = container.querySelector('#world-loc-desc')?.value.trim();
        if (!name || !desc) return;
        book.locations = book.locations || [];
        book.locations.push({ name, desc });
        Store.save();
        this.render(container, app);
      });
      container.querySelectorAll('[data-del-loc]').forEach(btn => {
        btn.addEventListener('click', () => {
          book.locations.splice(Number(btn.dataset.delLoc), 1);
          Store.save();
          this.render(container, app);
        });
      });
    }

    // Draw Canvas Tab Bindings
    if (this.activeTab === 'draw') {
      this.initCanvas(container, app, book, page);
    }

    // Templates Tab Bindings
    if (this.activeTab === 'templates') {
      container.querySelectorAll('[data-apply-tpl]').forEach(btn => {
        btn.addEventListener('click', () => {
          const tpl = btn.dataset.applyTpl;
          if (tpl === 'toc') {
            const list = book.pages.map(p => `${escapeHtml(p.label)}. ${escapeHtml(p.title)}`).join('<br>');
            page.content = `<h3>Daftar Isi</h3><p>${list}</p>`;
            Store.save();
            app.toast('Daftar Isi diperbarui di halaman aktif');
            this.activeTab = 'write';
            this.render(container, app);
          } else if (tpl === 'manga_panel') {
            page.content += `<p><b>[Panel 1]:</b> Deskripsi adegan pembuka...</p><p><b>[Panel 2]:</b> Dialog tokoh...</p><p><b>[Panel 3]:</b> Aksi utama...</p>`;
            Store.save();
            app.toast('Template dialog manga ditambahkan');
            this.activeTab = 'write';
            this.render(container, app);
          } else if (tpl === 'roman') {
            const romanList = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
            const count = book.pages.filter(p => p.type === 'front').length;
            book.pages.splice(count, 0, {
              id: 'p_' + Date.now(),
              label: romanList[count] || String(count + 1),
              type: 'front',
              title: 'Lembar Pembukaan Baru',
              content: '<p>Tuliskan prakata atau prolog tambahan di sini...</p>',
              image: '',
              drawing: ''
            });
            Store.activePageIndex = count;
            Store.save();
            this.activeTab = 'write';
            this.render(container, app);
          } else if (tpl === 'chapter') {
            container.querySelector('#ed-btn-add-page')?.click();
          } else if (tpl === 'colophon') {
            book.pages.push({
              id: 'p_' + Date.now(),
              label: 'Belakang',
              type: 'back',
              title: 'Kolofon & Kontributor',
              content: '<p>Halaman penutup &amp; daftar kontributor buku.</p>',
              image: '',
              drawing: ''
            });
            Store.activePageIndex = book.pages.length - 1;
            Store.save();
            this.activeTab = 'credits';
            this.render(container, app);
          }
        });
      });
    }

    // Credits Tab Bindings
    if (this.activeTab === 'credits') {
      container.querySelector('#cred-btn-save')?.addEventListener('click', () => {
        book.contributors = {
          writer: container.querySelector('#cred-writer')?.value || '',
          illustrator: container.querySelector('#cred-illustrator')?.value || '',
          editor: container.querySelector('#cred-editor')?.value || '',
          publisher: container.querySelector('#cred-publisher')?.value || '',
          year: container.querySelector('#cred-year')?.value || '',
          acknowledgment: container.querySelector('#cred-ack')?.value || ''
        };
        Store.save();
        app.toast('Data kontributor & halaman belakang disimpan');
      });
    }
  },

  initCanvas(container, app, book, page) {
    const canvas = container.querySelector('#ed-drawing-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (page.drawing) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        this.drawHistory = [canvas.toDataURL('image/png')];
      };
      img.src = page.drawing;
    } else {
      this.drawHistory = [canvas.toDataURL('image/png')];
    }

    const pushHistory = () => {
      if (this.drawHistory.length > 20) this.drawHistory.shift();
      this.drawHistory.push(canvas.toDataURL('image/png'));
    };

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    };

    canvas.addEventListener('pointerdown', (e) => {
      const pos = getPos(e);
      if (this.drawTool === 'fill') {
        ctx.fillStyle = this.drawColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        pushHistory();
        return;
      }
      if (this.drawTool === 'text') {
        const txt = prompt('Masukkan teks dialog / efek suara untuk kanvas:');
        if (txt) {
          ctx.fillStyle = this.drawColor;
          ctx.font = `bold ${Math.max(16, this.drawSize * 4)}px sans-serif`;
          ctx.fillText(txt, pos.x, pos.y);
          pushHistory();
        }
        return;
      }
      this.isDrawing = true;
      this.lastX = pos.x;
      this.lastY = pos.y;
      if (['line', 'rect', 'circle', 'bubble'].includes(this.drawTool)) {
        this.shapeSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      }
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!this.isDrawing) return;
      const pos = getPos(e);

      if (this.drawTool === 'brush' || this.drawTool === 'eraser') {
        ctx.beginPath();
        ctx.moveTo(this.lastX, this.lastY);
        ctx.lineTo(pos.x, pos.y);
        ctx.strokeStyle = this.drawTool === 'eraser' ? '#ffffff' : this.drawColor;
        ctx.lineWidth = this.drawTool === 'eraser' ? this.drawSize * 2.5 : this.drawSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        this.lastX = pos.x;
        this.lastY = pos.y;
      } else if (this.drawTool === 'spray') {
        ctx.fillStyle = this.drawColor;
        for (let i = 0; i < 18; i++) {
          const ox = (Math.random() - 0.5) * this.drawSize * 6;
          const oy = (Math.random() - 0.5) * this.drawSize * 6;
          ctx.fillRect(pos.x + ox, pos.y + oy, 1.8, 1.8);
        }
      } else if (this.shapeSnapshot) {
        ctx.putImageData(this.shapeSnapshot, 0, 0);
        ctx.beginPath();
        ctx.strokeStyle = this.drawColor;
        ctx.lineWidth = this.drawSize;
        ctx.lineCap = 'round';
        if (this.drawTool === 'line') {
          ctx.moveTo(this.lastX, this.lastY);
          ctx.lineTo(pos.x, pos.y);
        } else if (this.drawTool === 'rect') {
          ctx.rect(this.lastX, this.lastY, pos.x - this.lastX, pos.y - this.lastY);
        } else if (this.drawTool === 'circle' || this.drawTool === 'bubble') {
          const rx = Math.abs(pos.x - this.lastX) / 2;
          const ry = Math.abs(pos.y - this.lastY) / 2;
          const cx = (this.lastX + pos.x) / 2;
          const cy = (this.lastY + pos.y) / 2;
          ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
          if (this.drawTool === 'bubble') {
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.moveTo(cx - rx * 0.2, cy + ry);
            ctx.lineTo(cx - rx * 0.45, cy + ry + 18);
            ctx.lineTo(cx + rx * 0.1, cy + ry);
          }
        }
        ctx.stroke();
      }
    });

    const stopDraw = () => {
      if (this.isDrawing) {
        this.isDrawing = false;
        this.shapeSnapshot = null;
        pushHistory();
      }
    };
    canvas.addEventListener('pointerup', stopDraw);
    canvas.addEventListener('pointercancel', stopDraw);

    container.querySelector('#draw-btn-grid')?.addEventListener('click', () => {
      this.canvasGrid = !this.canvasGrid;
      this.render(container, app);
    });

    container.querySelector('#draw-btn-flip')?.addEventListener('click', () => {
      const tmp = document.createElement('canvas');
      tmp.width = canvas.width;
      tmp.height = canvas.height;
      tmp.getContext('2d').drawImage(canvas, 0, 0);
      ctx.save();
      ctx.scale(-1, 1);
      ctx.drawImage(tmp, -canvas.width, 0);
      ctx.restore();
      pushHistory();
    });

    container.querySelector('#draw-btn-mono')?.addEventListener('click', () => {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        d[i] = d[i + 1] = d[i + 2] = g;
      }
      ctx.putImageData(imgData, 0, 0);
      pushHistory();
      app.toast('Filter Hitam-Putih Manga diterapkan');
    });

    container.querySelectorAll('[data-draw-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.drawTool = btn.dataset.drawTool;
        this.render(container, app);
      });
    });
    container.querySelector('#draw-color-picker')?.addEventListener('input', (e) => {
      this.drawColor = e.target.value;
    });
    container.querySelector('#draw-size-select')?.addEventListener('change', (e) => {
      this.drawSize = Number(e.target.value);
    });
    container.querySelector('#draw-btn-undo')?.addEventListener('click', () => {
      if (this.drawHistory.length <= 1) return;
      this.drawHistory.pop();
      const prev = this.drawHistory[this.drawHistory.length - 1];
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      };
      img.src = prev;
    });
    container.querySelector('#draw-btn-download')?.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `ilustrasi-hal-${page.label}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    });
    container.querySelector('#draw-btn-clear')?.addEventListener('click', () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      pushHistory();
    });
    container.querySelector('#draw-btn-save')?.addEventListener('click', () => {
      page.drawing = canvas.toDataURL('image/png');
      Store.save();
      app.toast('Ilustrasi kanvas berhasil disimpan ke halaman!');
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

