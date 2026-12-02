// js/welcome.js — Halaman Kedua: Welcome Studio dengan Animasi Pembuka & Tombol + Buat Buku

import { Store } from './store.js';
import { refreshIcons } from './icons.js';

export const WelcomeView = {
  render(container, app) {
    const myBooks = Store.books.filter(b => b.isMine).slice(0, 4);

    container.innerHTML = `
      <div class="welcome-stage animate-in max-w-6xl mx-auto space-y-8">
        <!-- Animated Hero Banner -->
        <div class="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-8 sm:p-12 shadow-xl">
          <!-- Subtle Decorative Glow -->
          <div class="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl pointer-events-none"></div>
          <div class="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none"></div>

          <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-7 space-y-5">
              <div class="welcome-anim-item delay-1 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-blue-200">
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                <span>Selamat Datang di Studio Penciptaan Karya</span>
              </div>

              <h1 id="welcome-heading" class="welcome-anim-item delay-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                Saatnya Menuangkan Dunia Imajinasi Anda ke Lembar Buku
              </h1>

              <p class="welcome-anim-item delay-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Mulai dari halaman pembukaan I–VII, daftar isi, bab cerita, gambar ilustrasi atau panel manga, hingga halaman kredit paling belakang — semuanya sudah disiapkan rapi untuk Anda.
              </p>
              <p class="welcome-anim-item delay-3 text-xs italic text-blue-200/85 border-l-2 border-blue-400 pl-3">
                "Satu paragraf hari ini lebih berharga daripada seribu ide yang hanya disimpan di kepala."
              </p>

              <div class="welcome-anim-item delay-4 flex flex-wrap items-center gap-3 pt-2">
                <button type="button" id="welcome-btn-create" class="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-sm shadow-lg shadow-blue-500/30 transition-all cursor-pointer">
                  <i data-lucide="plus-circle" class="w-5 h-5"></i>
                  <span>+ Buat Buku</span>
                </button>
                <button type="button" id="welcome-btn-replay" class="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition-colors cursor-pointer">
                  <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
                  <span>Putar Ulang Animasi</span>
                </button>
              </div>
            </div>

            <!-- Floating Animated Book Graphic -->
            <div class="lg:col-span-5 flex justify-center">
              <div class="relative w-60 h-60 flex items-center justify-center">
                <div class="welcome-pulse-ring absolute inset-4 rounded-full border-2 border-blue-400/40"></div>
                <div class="welcome-book-float relative w-44 h-56 rounded-r-2xl rounded-l-md bg-gradient-to-br from-blue-600 to-indigo-700 border border-white/20 shadow-2xl p-5 flex flex-col justify-between">
                  <div class="flex items-center justify-between text-blue-200">
                    <i data-lucide="book-open" class="w-6 h-6"></i>
                    <span class="text-[10px] font-bold tracking-widest uppercase">Edisi Baru</span>
                  </div>
                  <div>
                    <div class="w-10 h-0.5 bg-blue-300/60 mb-2"></div>
                    <p class="font-serif text-lg font-bold leading-snug">Buku Pertama Anda</p>
                    <p class="text-[11px] text-blue-200 mt-1">Halaman I – VII &amp; Bab</p>
                  </div>
                  <div class="flex items-center justify-between text-[10px] text-blue-200/80 border-t border-white/15 pt-2">
                    <span>KertasLoka</span>
                    <i data-lucide="feather" class="w-3.5 h-3.5"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick-Start Format Templates -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-bold flex items-center gap-2">
              <i data-lucide="layout-template" class="w-4 h-4 text-blue-600"></i>
              <span>Mulai Cepat Berdasarkan Format</span>
            </h2>
            <span class="text-xs text-slate-500">Klik untuk langsung membuat buku</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            ${this.renderQuickTemplate('Novel', 'book-text', 'text-blue-600 bg-blue-50 dark:bg-blue-950/60', 'Kertas bergaris & font serif klasik, lengkap dengan halaman I-VII.')}
            ${this.renderQuickTemplate('Light Novel', 'feather', 'text-teal-600 bg-teal-50 dark:bg-teal-950/60', 'Cocok untuk cerita berseri dengan sisipan ilustrasi karakter.')}
            ${this.renderQuickTemplate('Manga', 'panels-top-left', 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800', 'Bingkai panel komik, kanvas gambar sketsa, kuas & eraser.')}
            ${this.renderQuickTemplate('Cerpen', 'file-text', 'text-orange-600 bg-orange-50 dark:bg-orange-950/60', 'Format ringkas siap baca untuk kisah pendek yang berkesan.')}
          </div>
        </div>

        <!-- Recent Drafts / Continue Writing -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-bold flex items-center gap-2">
              <i data-lucide="history" class="w-4 h-4 text-blue-600"></i>
              <span>Lanjutkan Karya Anda</span>
            </h2>
            <button type="button" id="welcome-btn-all-books" class="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">
              Lihat Semua di Beranda
            </button>
          </div>

          ${myBooks.length === 0 ? `
            <div class="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500">
              Anda belum memiliki buku pribadi. Klik tombol <b>+ Buat Buku</b> di atas untuk memulai!
            </div>
          ` : `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${myBooks.map(book => `
                <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-4">
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">${book.category}</span>
                      <span class="text-xs text-slate-400">${book.pages.length} Halaman</span>
                    </div>
                    <h3 class="font-bold text-sm truncate">${book.title}</h3>
                    <p class="text-xs text-slate-500 truncate">Oleh ${book.author}</p>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <button type="button" class="btn-secondary py-1.5 px-3 text-xs welcome-edit-book" data-book-id="${book.id}">
                      <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                      <span>Tulis</span>
                    </button>
                    <button type="button" class="btn-primary py-1.5 px-3 text-xs welcome-read-book" data-book-id="${book.id}">
                      <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
                      <span>Baca</span>
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;

    refreshIcons(container);
    this.bindEvents(container, app);
  },

  renderQuickTemplate(category, icon, iconClass, desc) {
    return `
      <button type="button" data-quick-category="${category}" class="text-left p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 hover:shadow-md transition-all cursor-pointer group">
        <div class="w-10 h-10 rounded-xl ${iconClass} grid place-items-center mb-3 group-hover:scale-105 transition-transform">
          <i data-lucide="${icon}" class="w-5 h-5"></i>
        </div>
        <h3 class="font-bold text-sm mb-1">Buat ${category}</h3>
        <p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${desc}</p>
      </button>
    `;
  },

  bindEvents(container, app) {
    container.querySelector('#welcome-btn-create')?.addEventListener('click', () => app.openCreateModal());

    container.querySelector('#welcome-btn-replay')?.addEventListener('click', () => {
      const stage = container.querySelector('.welcome-stage');
      if (!stage) return;
      stage.classList.remove('animate-in');
      void stage.offsetWidth;
      stage.classList.add('animate-in');
    });

    container.querySelector('#welcome-btn-all-books')?.addEventListener('click', () => app.navigate('home'));

    container.querySelectorAll('[data-quick-category]').forEach(btn => {
      btn.addEventListener('click', () => {
        app.openCreateModal(btn.dataset.quickCategory);
      });
    });

    container.querySelectorAll('.welcome-edit-book').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.setActiveBook(btn.dataset.bookId);
        app.updateActiveBookPill();
        app.navigate('editor');
      });
    });

    container.querySelectorAll('.welcome-read-book').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.setActiveBook(btn.dataset.bookId);
        app.updateActiveBookPill();
        app.navigate('reader');
      });
    });
  }
};

