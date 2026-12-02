// js/tutorial.js — Panduan Interaktif Pertama Kali Masuk (Sekali Pakai + Bisa Diputar Ulang)

import { refreshIcons } from './icons.js';

const TUTORIAL_KEY = 'kertasloka_tutorial_done_v1';

const STEPS = [
  {
    title: '1. Navigasi Sidebar Kiri',
    desc: 'Gunakan menu di sebelah kiri untuk berpindah antara Halaman Utama (karya komunitas), Welcome Studio, Studio Penulisan, dan Mode Baca 3D. Klik grup menu untuk membuka atau menutup sub-menu.',
    target: '#app-sidebar',
    view: 'home',
    icon: 'panel-left'
  },
  {
    title: '2. Membuat Buku Baru (+ Buat Buku)',
    desc: 'Klik tombol "Buat Buku Baru" kapan saja untuk membuat Novel, Light Novel, Manga, atau Cerpen. Sistem otomatis menyiapkan Cover, Halaman I–VII, Bab 1–2, dan Halaman Belakang (Kolofon).',
    target: '#sidebar-btn-new-book',
    view: 'home',
    icon: 'book-plus'
  },
  {
    title: '3. Welcome Studio & Template Cepat',
    desc: 'Halaman kedua ini menampilkan animasi sambutan, tombol "+ Buat Buku", dan pilihan cepat format karya agar Anda langsung siap menulis.',
    target: '#welcome-btn-create',
    view: 'welcome',
    icon: 'sparkles'
  },
  {
    title: '4. Studio Penulisan, Tambah Halaman/Bab & Kanvas',
    desc: 'Di Studio Penulisan, gunakan "+ Halaman" untuk menambah lembar lanjutan atau "+ Bab Baru" untuk bab baru. Anda juga bisa mengganti 13 font, ukuran huruf, garis buku, latar animasi, upload Cover Book, serta menggambar/menghapus di tab Kanvas Gambar & Eraser.',
    target: '#ed-page-actions',
    view: 'editor',
    icon: 'pen-tool'
  },
  {
    title: '5. Mode Baca 3D Seperti Buku Nyata',
    desc: 'Saat membaca di Mode Baca 3D, klik sudut kanan/kiri bawah halaman atau tekan tombol Panah Kiri/Kanan untuk membalik kertas dengan animasi 3D realistis.',
    target: '#rd-book-spread',
    view: 'reader',
    icon: 'book-open'
  }
];

export const Tutorial = {
  stepIndex: 0,
  isOpen: false,

  shouldAutoStart() {
    try {
      return !localStorage.getItem(TUTORIAL_KEY);
    } catch (_) {
      return false;
    }
  },

  markDone() {
    try {
      localStorage.setItem(TUTORIAL_KEY, '1');
    } catch (_) {}
  },

  start(app, force = false) {
    if (!force && !this.shouldAutoStart()) return;
    this.stepIndex = 0;
    this.isOpen = true;
    try {
      sessionStorage.setItem('kertasloka_tut_active', '1');
      sessionStorage.setItem('kertasloka_tut_step', '0');
    } catch (_) {}
    this.renderStep(app);
  },

  resumeOrStart(app) {
    try {
      if (sessionStorage.getItem('kertasloka_tut_active') === '1') {
        this.stepIndex = Number(sessionStorage.getItem('kertasloka_tut_step') || 0);
        this.isOpen = true;
        this.renderStep(app);
        return;
      }
    } catch (_) {}
    this.start(app, false);
  },

  stop(app) {
    this.isOpen = false;
    this.markDone();
    try {
      sessionStorage.removeItem('kertasloka_tut_active');
      sessionStorage.removeItem('kertasloka_tut_step');
    } catch (_) {}
    document.getElementById('tutorial-overlay')?.remove();
    document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
  },

  renderStep(app) {
    if (!this.isOpen) return;
    const step = STEPS[this.stepIndex];
    if (!step) {
      this.stop(app);
      return;
    }

    try {
      sessionStorage.setItem('kertasloka_tut_step', String(this.stepIndex));
    } catch (_) {}

    // Navigate to the step's HTML page if needed
    if (app.currentView !== step.view) {
      app.navigate(step.view);
      return;
    }

    // Highlight target (skip off-screen mobile sidebar)
    document.querySelectorAll('.tutorial-highlight').forEach(el => el.classList.remove('tutorial-highlight'));
    const isMobileSidebar = window.innerWidth < 1024 && step.target === '#app-sidebar';
    const targetEl = document.querySelector(isMobileSidebar ? '#btn-open-sidebar' : step.target);
    if (targetEl) {
      targetEl.classList.add('tutorial-highlight');
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    let overlay = document.getElementById('tutorial-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'tutorial-overlay';
      overlay.className = 'tutorial-overlay';
      document.body.appendChild(overlay);
    }

    const isLast = this.stepIndex === STEPS.length - 1;

    overlay.innerHTML = `
      <div class="tutorial-card" role="dialog" aria-labelledby="tut-title">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-blue-600 text-white grid place-items-center shrink-0">
              <i data-lucide="${step.icon}" class="w-4 h-4"></i>
            </div>
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                Panduan Pemula • Langkah ${this.stepIndex + 1} dari ${STEPS.length}
              </span>
              <h2 id="tut-title" class="text-sm font-bold leading-snug">${step.title}</h2>
            </div>
          </div>
          <button type="button" id="tut-btn-skip" class="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer" title="Tutup Panduan">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          ${step.desc}
        </p>

        <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button type="button" id="tut-btn-skip-text" class="text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer">
            Lewati Panduan
          </button>
          <div class="flex items-center gap-2">
            ${this.stepIndex > 0 ? `
              <button type="button" id="tut-btn-prev" class="btn-secondary py-1.5 px-3 text-xs">
                Sebelumnya
              </button>
            ` : ''}
            <button type="button" id="tut-btn-next" class="btn-primary py-1.5 px-4 text-xs">
              <span>${isLast ? 'Selesai & Mulai' : 'Lanjut'}</span>
              <i data-lucide="${isLast ? 'check' : 'arrow-right'}" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      </div>
    `;

    refreshIcons(overlay);

    overlay.querySelector('#tut-btn-skip')?.addEventListener('click', () => this.stop(app));
    overlay.querySelector('#tut-btn-skip-text')?.addEventListener('click', () => this.stop(app));
    overlay.querySelector('#tut-btn-prev')?.addEventListener('click', () => {
      if (this.stepIndex > 0) {
        this.stepIndex -= 1;
        this.renderStep(app);
      }
    });
    overlay.querySelector('#tut-btn-next')?.addEventListener('click', () => {
      if (isLast) {
        this.stop(app);
        app.toast('Panduan selesai! Anda dapat membukanya lagi lewat tombol Panduan di atas.');
      } else {
        this.stepIndex += 1;
        this.renderStep(app);
      }
    });
  }
};

