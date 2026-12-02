// js/app.js — Main Application Controller, Sidebar Navigation, Modals & Exports

import { Store, FEATURES_CATALOG, sanitizeHtml } from './store.js';
import { refreshIcons } from './icons.js';
import { renderAppShell } from './layout.js';
import { LandingView } from './landing.js';
import { WelcomeView } from './welcome.js';
import { EditorView } from './editor.js';
import { ReaderView } from './reader.js';
import { Tutorial } from './tutorial.js';
import { onAuthChange, signInWithGoogle, signOutGoogle, syncBookToCloud, fetchPublishedBooksFromCloud, fetchMyBooksFromCloud } from './firebase.js';

const PAGE_FILE_MAP = {
  home: 'index.html',
  welcome: 'welcome.html',
  editor: 'editor.html',
  reader: 'reader.html'
};

const App = {
  currentView: 'home',
  currentUser: null,

  init() {
    const pageKey = document.body.dataset.page || 'home';
    this.currentView = pageKey;
    renderAppShell(pageKey);
    Store.init();
    this.setupThemeSync();
    this.setupSidebar();
    this.setupDialogs();
    this.setupShortcuts();
    this.setupAuth();
    this.updateActiveBookPill();

    const params = new URLSearchParams(window.location.search);
    const filter = params.get('filter');
    const editorTab = params.get('tab');
    this.renderCurrentPage({ filter, editorTab });

    // Resume cross-page tutorial if active, or launch on very first visit
    Tutorial.resumeOrStart(this);
  },

  renderCurrentPage(opts = {}) {
    const view = this.currentView;
    const titleMap = {
      home: ['Halaman Utama', 'Jelajah Karya & Buat Cerita'],
      welcome: ['Welcome Studio', 'Halaman Selamat Datang & Template Cepat'],
      editor: ['Studio Penulisan', 'Editor Buku, Cover, Kanvas & Template'],
      reader: ['Mode Baca 3D', 'Animasi Membalik Halaman Buku Nyata']
    };
    const [t, sub] = titleMap[view] || ['KertasLoka', ''];
    const tEl = document.getElementById('topbar-view-title');
    const sEl = document.getElementById('topbar-view-sub');
    if (tEl) tEl.textContent = t;
    if (sEl) sEl.textContent = sub;

    document.querySelectorAll('.nav-item, .nav-subitem').forEach(el => el.classList.remove('active'));
    if (opts.filter) {
      document.querySelector(`.nav-subitem[data-filter="${opts.filter}"]`)?.classList.add('active');
    } else if (opts.editorTab) {
      document.querySelector(`.nav-subitem[data-editor-tab="${opts.editorTab}"]`)?.classList.add('active');
    } else {
      document.querySelector(`.nav-item[data-view="${view}"]`)?.classList.add('active');
    }

    const container = document.getElementById(`view-${view}`);
    if (view === 'home') {
      if (opts.filter) LandingView.filter = opts.filter;
      LandingView.render(container, this);
    } else if (view === 'welcome') {
      WelcomeView.render(container, this);
    } else if (view === 'editor') {
      EditorView.render(container, this, opts.editorTab || null);
    } else if (view === 'reader') {
      ReaderView.render(container, this);
    }
    refreshIcons();
  },

  requireAuth(reason = 'Masuk dengan akun Google untuk menggunakan fitur ini.') {
    if (this.currentUser) return true;
    const reasonEl = document.getElementById('login-req-reason');
    if (reasonEl) reasonEl.textContent = reason;
    this.openDialog('modal-login-required');
    return false;
  },

  requireWriter(reason = 'Daftar sebagai Penulis untuk membuat atau mengedit buku.') {
    if (!this.requireAuth(reason)) return false;
    if (Store.canWrite(this.currentUser)) return true;
    this.openRoleModal(true);
    this.toast('Akun Anda saat ini berstatus Pembaca. Pilih "Penulis" atau "Keduanya" untuk mulai menulis.');
    return false;
  },

  openRoleModal(preselectWriter = false) {
    const dialog = document.getElementById('modal-role-setup');
    if (!dialog) return;
    if (preselectWriter) {
      const radio = dialog.querySelector('input[name="user-role"][value="both"]');
      if (radio) radio.checked = true;
    }
    const penEl = document.getElementById('reg-pen-name');
    if (penEl && !penEl.value) penEl.value = Store.userProfile.penName || this.currentUser?.displayName || '';
    const bioEl = document.getElementById('reg-bio');
    if (bioEl) bioEl.value = Store.userProfile.bio || '';
    const specEl = document.getElementById('reg-specialty');
    if (specEl && Store.userProfile.specialty) specEl.value = Store.userProfile.specialty;
    this.openDialog('modal-role-setup');
  },

  navigate(view, opts = {}) {
    if (view === 'editor' || view === 'welcome') {
      if (!this.requireWriter('Masuk dengan Google dan daftar sebagai Penulis untuk membuka Studio Penulisan.')) return;
    }
    if (view === 'reader') {
      if (!this.currentUser) {
        if (!Store.canGuestRead()) {
          this.requireAuth('Batas baca gratis untuk pengunjung (1x baca) sudah habis. Masuk dengan Google untuk membaca tanpa batas!');
          return;
        }
        Store.recordGuestRead();
      }
      const b = Store.getActiveBook();
      if (b) Store.recordReadHistory(b);
    }

    const file = PAGE_FILE_MAP[view] || 'index.html';
    const params = new URLSearchParams();
    if (opts.filter) params.set('filter', opts.filter);
    if (opts.editorTab) params.set('tab', opts.editorTab);
    const qs = params.toString();
    const targetUrl = qs ? `${file}?${qs}` : file;

    if (view !== this.currentView) {
      window.location.href = targetUrl;
      return;
    }

    // Same HTML page: update URL & re-render in-place
    if (qs) {
      history.replaceState(null, '', targetUrl);
    }
    this.closeMobileSidebar();
    this.renderCurrentPage(opts);
  },

  setupSidebar() {
    // Accordion groups
    document.querySelectorAll('.nav-group-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const groupId = 'group-' + btn.dataset.group;
        const list = document.getElementById(groupId);
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        list?.classList.toggle('open', !expanded);
      });
    });

    // View buttons
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        const filter = btn.dataset.filter || null;
        const editorTab = btn.dataset.editorTab || null;
        this.navigate(view, { filter, editorTab });
      });
    });

    // Quick new book & quick read
    document.getElementById('sidebar-btn-new-book')?.addEventListener('click', () => this.openCreateModal());
    document.getElementById('sidebar-quick-read')?.addEventListener('click', () => this.navigate('reader'));

    // Tools modals & tutorial
    document.getElementById('nav-btn-tutorial')?.addEventListener('click', () => {
      this.closeMobileSidebar();
      Tutorial.start(this, true);
    });
    document.getElementById('btn-open-tutorial')?.addEventListener('click', () => Tutorial.start(this, true));
    document.getElementById('nav-btn-generator')?.addEventListener('click', () => this.openDialog('modal-generator'));
    document.getElementById('nav-btn-profile')?.addEventListener('click', () => this.openProfileModal());
    document.getElementById('nav-btn-sprint')?.addEventListener('click', () => this.openSprintModal());
    document.getElementById('nav-btn-stats')?.addEventListener('click', () => this.openStatsModal());
    this.setupPomodoro();
    this.setupGenerator();
    this.setupAmbientRain();
    document.getElementById('nav-btn-features')?.addEventListener('click', () => this.openFeaturesModal());
    document.getElementById('nav-btn-export')?.addEventListener('click', () => this.openDialog('modal-export'));
    document.getElementById('nav-btn-settings')?.addEventListener('click', () => this.openDialog('modal-settings'));
    document.getElementById('btn-open-settings')?.addEventListener('click', () => this.openDialog('modal-settings'));
    document.getElementById('btn-shortcuts')?.addEventListener('click', () => this.openDialog('modal-shortcuts'));

    // Mobile drawer
    document.getElementById('btn-open-sidebar')?.addEventListener('click', () => {
      document.getElementById('app-sidebar')?.classList.add('open');
      document.getElementById('sidebar-backdrop')?.classList.remove('hidden');
    });
    document.getElementById('btn-close-sidebar')?.addEventListener('click', () => this.closeMobileSidebar());
    document.getElementById('sidebar-backdrop')?.addEventListener('click', () => this.closeMobileSidebar());

    // Global Search
    document.getElementById('global-search-input')?.addEventListener('input', (e) => {
      LandingView.searchQuery = e.target.value;
      if (this.currentView !== 'home') {
        this.navigate('home');
      } else {
        LandingView.render(document.getElementById('view-home'), this);
      }
    });
  },

  closeMobileSidebar() {
    document.getElementById('app-sidebar')?.classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.add('hidden');
  },

  updateActiveBookPill() {
    const book = Store.getActiveBook();
    const el = document.getElementById('sidebar-active-book-title');
    if (el) el.textContent = book ? book.title : 'Belum ada';
    const goalEl = document.getElementById('topbar-word-goal-text');
    if (goalEl) {
      const myWords = Store.books.filter(b => b.isMine).reduce((s, b) => s + Store.getTotalWords(b), 0);
      goalEl.textContent = `${myWords} / ${Store.settings.dailyGoal || 1000} kata`;
    }
  },

  openDialog(id) {
    const dialog = document.getElementById(id);
    if (dialog && typeof dialog.showModal === 'function') {
      dialog.showModal();
      refreshIcons(dialog);
    }
  },

  openCreateModal(presetCategory = null) {
    if (!this.requireWriter('Masuk dengan Google dan daftar sebagai Penulis untuk membuat buku baru.')) return;
    const catSelect = document.getElementById('new-book-category');
    if (catSelect && presetCategory) {
      catSelect.value = presetCategory;
    }
    this.openDialog('modal-create-book');
  },

  openFeaturesModal() {
    const body = document.getElementById('features-modal-body');
    if (body) {
      let total = 0;
      body.innerHTML = FEATURES_CATALOG.map(cat => {
        total += cat.items.length;
        return `
          <div class="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-2">
            <h2 class="text-sm font-bold text-blue-600 dark:text-blue-400">${cat.group} (${cat.items.length})</h2>
            <ul class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              ${cat.items.map(item => `
                <li class="flex items-start gap-2">
                  <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5"></i>
                  <span>${item}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        `;
      }).join('');
      const titleEl = document.getElementById('features-title');
      if (titleEl) titleEl.textContent = `Katalog ${total} Fitur Aktif KertasLoka`;
    }
    this.openDialog('modal-features');
  },

  openStatsModal() {
    const body = document.getElementById('stats-modal-body');
    if (body) {
      const myBooks = Store.books.filter(b => b.isMine);
      const totalWords = myBooks.reduce((s, b) => s + Store.getTotalWords(b), 0);
      const sessionWords = Math.max(0, totalWords - (Store.sessionStartWords || 0));
      const totalPages = myBooks.reduce((s, b) => s + b.pages.length, 0);
      const goal = Store.settings.dailyGoal || 1000;
      const pct = Math.min(100, Math.round((totalWords / goal) * 100));
      const formats = ['Novel', 'Light Novel', 'Manga', 'Cerpen'];
      const totalAll = Math.max(1, Store.books.length);

      body.innerHTML = `
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
            <p class="text-[11px] text-slate-500">Buku Saya</p>
            <p class="text-lg font-bold">${myBooks.length}</p>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
            <p class="text-[11px] text-slate-500">Total Halaman</p>
            <p class="text-lg font-bold">${totalPages}</p>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
            <p class="text-[11px] text-slate-500">Total Kata</p>
            <p class="text-lg font-bold">${totalWords}</p>
          </div>
          <div class="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/60">
            <p class="text-[11px] text-blue-600 dark:text-blue-300">Sesi Ini</p>
            <p class="text-lg font-bold text-blue-700 dark:text-blue-200">+${sessionWords}</p>
          </div>
        </div>
        <div class="space-y-1.5">
          <div class="flex justify-between text-xs font-semibold">
            <span>Progres Target (${totalWords} / ${goal} kata)</span>
            <span>${pct}%</span>
          </div>
          <div class="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div class="h-full bg-blue-600 rounded-full" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
          <p class="text-xs font-bold">Distribusi Format Karya (${Store.books.length} Total)</p>
          ${formats.map(f => {
            const c = Store.books.filter(b => b.category === f).length;
            const fp = Math.round((c / totalAll) * 100);
            return `
              <div class="space-y-1 text-xs">
                <div class="flex justify-between"><span>${f}</span><span>${c} karya (${fp}%)</span></div>
                <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div class="h-full bg-emerald-500 rounded-full" style="width:${fp}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }
    this.openDialog('modal-stats');
  },

  setupDialogs() {
    // Close buttons
    document.querySelectorAll('[data-close-dialog]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.closeDialog)?.close();
      });
    });

    // Light dismiss fallback for browsers without native <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
        dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
      }
    }

    // Create Book Form
    document.getElementById('form-create-book')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('new-book-title').value.trim();
      const author = document.getElementById('new-book-author').value.trim();
      const category = document.getElementById('new-book-category').value;
      const genre = document.getElementById('new-book-genre').value;
      const synopsis = document.getElementById('new-book-synopsis').value.trim();

      if (!title || !author) return;
      Store.addBook({ title, author, category, genre, synopsis }, this.currentUser);
      Store.addXP(20, `Membuat buku baru: ${title}`);
      this.updateActiveBookPill();
      document.getElementById('modal-create-book').close();
      e.target.reset();
      this.toast(`Buku "${title}" siap ditulis!`);
      this.navigate('editor');
    });

    // Settings bindings
    const soundEl = document.getElementById('setting-sound');
    const twEl = document.getElementById('setting-typewriter');
    const eyeEl = document.getElementById('setting-eyecare');
    const autoSaveEl = document.getElementById('setting-autosave');
    const goalEl = document.getElementById('setting-daily-goal');
    if (soundEl) {
      soundEl.checked = Store.settings.soundEnabled;
      soundEl.addEventListener('change', () => {
        Store.settings.soundEnabled = soundEl.checked;
        Store.saveSettings();
      });
    }
    if (twEl) {
      twEl.checked = Store.settings.typewriterSound;
      twEl.addEventListener('change', () => {
        Store.settings.typewriterSound = twEl.checked;
        Store.saveSettings();
      });
    }
    if (eyeEl) {
      eyeEl.checked = Store.settings.eyeCareReminder;
      eyeEl.addEventListener('change', () => {
        Store.settings.eyeCareReminder = eyeEl.checked;
        Store.saveSettings();
        if (eyeEl.checked) this.toast('Pengingat istirahat mata 20-20-20 aktif!');
      });
    }

    // Modal Login & Role Setup handlers
    document.getElementById('btn-modal-google-login')?.addEventListener('click', async () => {
      const { user, error } = await signInWithGoogle();
      if (error) {
        this.toast(error);
      } else if (user) {
        document.getElementById('modal-login-required')?.close();
        this.toast(`Selamat datang, ${user.displayName}!`);
        if (!Store.userProfile.role) this.openRoleModal();
      }
    });

    document.getElementById('form-role-setup')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const role = e.target.querySelector('input[name="user-role"]:checked')?.value || 'both';
      Store.userProfile.role = role;
      Store.userProfile.penName = document.getElementById('reg-pen-name')?.value.trim() || this.currentUser?.displayName || 'Penulis';
      Store.userProfile.specialty = document.getElementById('reg-specialty')?.value || 'Novel';
      Store.userProfile.bio = document.getElementById('reg-bio')?.value.trim() || '';
      Store.addXP(25, `Mendaftar peran: ${role === 'reader' ? 'Pembaca' : role === 'writer' ? 'Penulis' : 'Pembaca & Penulis'}`);
      Store.saveProfile();
      document.getElementById('modal-role-setup')?.close();
      this.toast('Peran & profil berhasil disimpan!');
    });
    if (autoSaveEl) {
      autoSaveEl.checked = Store.settings.autoSave;
      autoSaveEl.addEventListener('change', () => {
        Store.settings.autoSave = autoSaveEl.checked;
        Store.saveSettings();
      });
    }
    if (goalEl) {
      goalEl.value = Store.settings.dailyGoal;
      goalEl.addEventListener('change', () => {
        Store.settings.dailyGoal = Math.max(100, Number(goalEl.value) || 1000);
        Store.saveSettings();
      });
    }

    document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
      Store.resetDemo();
      this.updateActiveBookPill();
      document.getElementById('modal-settings').close();
      this.toast('Data demo berhasil dipulihkan');
      this.navigate(this.currentView);
    });

    // Exports
    document.getElementById('btn-export-html')?.addEventListener('click', () => this.exportBook('html'));
    document.getElementById('btn-export-txt')?.addEventListener('click', () => this.exportBook('txt'));
    document.getElementById('btn-export-json')?.addEventListener('click', () => this.exportBook('json'));
    document.getElementById('btn-export-all')?.addEventListener('click', () => {
      this.downloadFile('kertasloka-perpustakaan.json', JSON.stringify(Store.books, null, 2), 'application/json');
      this.toast('Seluruh perpustakaan berhasil dicadangkan (.JSON)');
    });
    document.getElementById('input-import-all')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const list = JSON.parse(String(reader.result));
          if (!Array.isArray(list) || list.length === 0) throw new Error('File perpustakaan tidak valid');
          Store.books = list;
          Store.setActiveBook(list[0].id);
          Store.save();
          this.updateActiveBookPill();
          document.getElementById('modal-export').close();
          this.toast(`${list.length} buku berhasil dipulihkan!`);
          this.navigate('home');
        } catch (err) {
          this.toast('Gagal mengimpor perpustakaan: ' + err.message);
        }
      };
      reader.readAsText(file);
    });
    document.getElementById('input-import-json')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (!data || !data.title || !Array.isArray(data.pages)) throw new Error('Format tidak valid');
          data.id = 'book_' + Date.now();
          data.isMine = true;
          Store.books.unshift(data);
          Store.setActiveBook(data.id);
          Store.save();
          this.updateActiveBookPill();
          document.getElementById('modal-export').close();
          this.toast(`Buku "${data.title}" berhasil diimpor!`);
          this.navigate('editor');
        } catch (err) {
          this.toast('Gagal mengimpor file JSON: ' + err.message);
        }
      };
      reader.readAsText(file);
    });
  },

  exportBook(type) {
    const book = Store.getActiveBook();
    if (!book) return;
    const slug = book.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    if (type === 'json') {
      this.downloadFile(`${slug}.json`, JSON.stringify(book, null, 2), 'application/json');
    } else if (type === 'txt') {
      const txt = `${book.title}\nOleh: ${book.author}\n\n` +
        book.pages.map(p => `=== ${p.label}. ${p.title} ===\n${(p.content || '').replace(/<[^>]+>/g, '\n')}`).join('\n\n');
      this.downloadFile(`${slug}.txt`, txt, 'text/plain');
    } else if (type === 'html') {
      const html = `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><title>${book.title}</title>
        <style>body{font-family:Georgia,serif;max-width:740px;margin:40px auto;line-height:1.8;padding:0 20px;color:#1e293b}h1,h2{color:#0f172a}section{page-break-after:always;margin-bottom:48px;border-bottom:1px solid #e2e8f0;padding-bottom:32px}</style>
        </head><body><h1>${book.title}</h1><p><em>Oleh ${book.author}</em></p><hr>
        ${book.pages.map(p => `<section><h2>${p.label}. ${p.title}</h2>${sanitizeHtml(p.content)}</section>`).join('')}
        </body></html>`;
      this.downloadFile(`${slug}.html`, html, 'text/html');
    }
    this.toast(`Berhasil mengekspor ${slug}.${type}`);
  },

  downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  setupThemeSync() {
    const meta = document.querySelector('meta[name="color-scheme"]');
    const btns = document.querySelectorAll('#ui-theme-selector .theme-opt-btn');

    const syncDarkClass = () => {
      const content = meta?.content || 'light dark';
      const isDark = content === 'dark' || (content === 'light dark' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.classList.toggle('dark', isDark);
    };

    const updateButtons = () => {
      let stored = null;
      try { stored = localStorage.getItem('kertas_ui_scheme'); } catch (_) {}
      const active = stored || 'system';
      btns.forEach(b => b.classList.toggle('active', b.dataset.scheme === active));
      syncDarkClass();
    };

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const scheme = btn.dataset.scheme;
        try {
          if (scheme === 'system') localStorage.removeItem('kertas_ui_scheme');
          else localStorage.setItem('kertas_ui_scheme', scheme);
        } catch (_) {}
        if (meta) meta.content = scheme === 'system' ? 'light dark' : scheme;
        updateButtons();
      });
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncDarkClass);
    window.addEventListener('storage', (e) => {
      if (e.key === 'kertas_ui_scheme' && meta) {
        meta.content = e.newValue ?? 'light dark';
        updateButtons();
      }
    });

    updateButtons();
  },

  setupShortcuts() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.getElementById('global-search-input')?.focus();
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        Store.save();
        this.toast('Semua perubahan disimpan');
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        this.openCreateModal();
      }
      if (e.key === 'Escape' && document.body.classList.contains('zen-mode')) {
        document.body.classList.remove('zen-mode');
      }
      if (this.currentView === 'reader') {
        if (e.key === 'ArrowRight') document.getElementById('rd-btn-next')?.click();
        if (e.key === 'ArrowLeft') document.getElementById('rd-btn-prev')?.click();
      }
    });
  },

  setupPomodoro() {
    let seconds = 25 * 60;
    let timerId = null;
    const btn = document.getElementById('btn-pomodoro');
    const disp = document.getElementById('pomodoro-display');
    if (!btn || !disp) return;

    const renderTime = () => {
      const m = String(Math.floor(seconds / 60)).padStart(2, '0');
      const s = String(seconds % 60).padStart(2, '0');
      disp.textContent = `${m}:${s}`;
    };

    btn.addEventListener('click', () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
        this.toast('Timer fokus dijeda');
      } else {
        this.toast('Sesi fokus menulis 25 menit dimulai!');
        timerId = setInterval(() => {
          seconds -= 1;
          if (seconds <= 0) {
            clearInterval(timerId);
            timerId = null;
            seconds = 25 * 60;
            this.toast('Waktu fokus selesai! Istirahat sejenak.');
          }
          renderTime();
        }, 1000);
      }
    });
  },

  setupGenerator() {
    const names = ['Arka Mahendra', 'Sora Kisaragi', 'Nadia Larasati', 'Kaelen Vance', 'Raka Wijaya', 'Luna Takahashi', 'Damar Kusuma', 'Elena Hartono', 'Renji Kuroda', 'Aira Lestari'];
    const titles = ['Lentera di Ujung Musim Hujan', 'Kronik Kota Tanpa Bayangan', 'Surat Terakhir untuk Masa Depan', 'Pedang Kertas & Tinta Emas', 'Stasiun Kereta Tengah Malam', 'Rahasia Perpustakaan Bintang', 'Langit Kelabu di Atas Dermaga', 'Catatan Harian Penjaga Waktu'];
    const plots = [
      'Seorang penjaga perpustakaan menemukan buku harian yang menulis kejadian esok hari.',
      'Dua rival akademi sihir terpaksa bekerja sama setelah terjebak di dimensi lukisan.',
      'Kereta terakhir pukul 00:00 hanya membawa penumpang yang ingin melupakan satu kenangan.',
      'Seorang komikus mendapati tokoh ciptaannya keluar dari halaman sketsa setiap tengah malam.',
      'Di dunia tanpa warna, seorang anak lahir dengan kemampuan melukis emosi manusia.'
    ];
    document.getElementById('btn-gen-char')?.addEventListener('click', () => {
      const el = document.getElementById('gen-char-result');
      if (el) el.textContent = names[Math.floor(Math.random() * names.length)];
    });
    document.getElementById('btn-gen-title')?.addEventListener('click', () => {
      const el = document.getElementById('gen-title-result');
      if (el) el.textContent = titles[Math.floor(Math.random() * titles.length)];
    });
    document.getElementById('btn-gen-plot')?.addEventListener('click', () => {
      const el = document.getElementById('gen-plot-result');
      if (el) el.textContent = plots[Math.floor(Math.random() * plots.length)];
    });
  },

  setupAmbientRain() {
    let rainCtx = null;
    let rainNode = null;
    const btn = document.getElementById('btn-ambient-rain');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (rainNode) {
        try { rainNode.stop(); rainCtx.close(); } catch (_) {}
        rainNode = null;
        rainCtx = null;
        btn.classList.remove('bg-blue-600', 'text-white');
        this.toast('Suara hujan ambient dimatikan');
        return;
      }
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        rainCtx = new AudioCtx();
        const bufferSize = rainCtx.sampleRate * 2;
        const buffer = rainCtx.createBuffer(1, bufferSize, rainCtx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 0.25;
        }
        rainNode = rainCtx.createBufferSource();
        rainNode.buffer = buffer;
        rainNode.loop = true;
        const filter = rainCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 950;
        rainNode.connect(filter);
        filter.connect(rainCtx.destination);
        rainNode.start();
        btn.classList.add('bg-blue-600', 'text-white');
        this.toast('Suara hujan lembut diputar untuk fokus menulis');
      } catch (_) {}
    });
  },

  setupAuth() {
    const renderAuthUI = (user) => {
      const slot = document.getElementById('auth-topbar-slot');
      if (!slot) return;
      if (user) {
        const avatar = user.photoURL
          ? `<img src="${user.photoURL}" alt="Avatar" class="w-6 h-6 rounded-full object-cover border border-slate-300">`
          : `<span class="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold grid place-items-center">${(user.displayName || 'U')[0]}</span>`;
        slot.innerHTML = `
          <div class="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
            ${avatar}
            <span class="hidden sm:inline text-xs font-semibold max-w-[110px] truncate">${user.displayName || 'Akun Google'}</span>
            <button id="btn-cloud-sync" type="button" class="p-1 rounded hover:bg-blue-100 dark:hover:bg-blue-950 text-blue-600 cursor-pointer" title="Sinkronkan Buku Aktif ke Cloud Firestore">
              <i data-lucide="cloud-upload" class="w-3.5 h-3.5"></i>
            </button>
            <button id="btn-google-logout" type="button" class="p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-600 cursor-pointer" title="Keluar Akun Google">
              <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        `;
        refreshIcons(slot);
        slot.querySelector('#btn-cloud-sync')?.addEventListener('click', async () => {
          const book = Store.getActiveBook();
          if (!book) return;
          try {
            await syncBookToCloud(book, user);
            this.toast(`"${book.title}" berhasil disimpan ke database Cloud Firestore!`);
          } catch (err) {
            this.toast('Gagal sinkronisasi cloud: ' + err.message);
          }
        });
        slot.querySelector('#btn-google-logout')?.addEventListener('click', async () => {
          await signOutGoogle();
          this.toast('Anda telah keluar dari akun Google');
        });
      } else {
        slot.innerHTML = `
          <button id="btn-google-login" type="button" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 cursor-pointer" title="Masuk dengan Akun Google (Firebase)">
            <i data-lucide="log-in" class="w-3.5 h-3.5"></i>
            <span>Masuk Google</span>
          </button>
        `;
        refreshIcons(slot);
        slot.querySelector('#btn-google-login')?.addEventListener('click', async () => {
          const { user: signedInUser, error } = await signInWithGoogle();
          if (error) {
            this.toast(error);
          } else if (signedInUser) {
            this.toast(`Selamat datang, ${signedInUser.displayName}!`);
            if (!Store.userProfile.role) this.openRoleModal();
          }
        });
      }
    };

    renderAuthUI(null);
    onAuthChange(async (user) => {
      this.currentUser = user;
      window.__currentUser = user;
      renderAuthUI(user);
      // Enforce gate if user directly opened editor.html or welcome.html
      if (this.currentView === 'editor' || this.currentView === 'welcome') {
        if (!user || !Store.canWrite(user)) {
          this.requireWriter('Masuk dengan Google dan daftar sebagai Penulis untuk mengakses Studio Penulisan.');
        }
      }
      this.renderCurrentPage();
      // Merge cloud books safely when signed in or on home
      try {
        const pubBooks = await fetchPublishedBooksFromCloud();
        const myBooks = user ? await fetchMyBooksFromCloud(user.uid) : [];
        const merged = [...myBooks, ...pubBooks];
        if (merged.length > 0) {
          let changed = false;
          for (const cb of merged) {
            const idx = Store.books.findIndex(b => b.id === cb.id);
            if (idx === -1) {
              Store.books.unshift(cb);
              changed = true;
            } else if (!Store.isBookOwner(Store.books[idx], user)) {
              Store.books[idx] = { ...Store.books[idx], ...cb };
              changed = true;
            }
          }
          if (changed) {
            Store.save();
            this.renderCurrentPage();
          }
        }
      } catch (err) {
        console.warn('Cloud Firestore sync warning:', err);
      }
    });
  },

  openProfileModal() {
    const body = document.getElementById('profile-modal-body');
    if (body) {
      const p = Store.userProfile;
      const lvl = Store.getLevelInfo();
      const badges = Store.getAchievements();
      const roleLabel = p.role === 'writer' ? 'Penulis Resmi' : p.role === 'reader' ? 'Pembaca Aktif' : p.role === 'both' ? 'Pembaca & Penulis' : 'Belum Memilih Peran';
      const user = this.currentUser;

      body.innerHTML = `
        <div class="p-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white flex flex-wrap items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded bg-white/20 text-[10px] font-bold uppercase">${roleLabel}</span>
              <span class="px-2 py-0.5 rounded bg-amber-400/90 text-slate-900 text-[10px] font-bold">Level ${lvl.level} • ${lvl.title}</span>
            </div>
            <h2 class="text-lg font-bold">${p.penName || user?.displayName || 'Tamu KertasLoka'}</h2>
            <p class="text-xs text-blue-100">${p.bio || 'Belum ada bio penulis.'} • ${p.xp || 0} XP • Streak ${p.streak || 1} hari</p>
          </div>
          <div class="flex gap-2">
            <button type="button" id="prof-btn-edit-role" class="px-3 py-1.5 rounded-lg bg-white text-blue-700 text-xs font-bold cursor-pointer">
              ${p.role === 'reader' ? 'Daftar Jadi Penulis' : 'Ubah Peran / Profil'}
            </button>
            <button type="button" id="prof-btn-export-card" class="px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-semibold cursor-pointer">
              Salin Kartu
            </button>
          </div>
        </div>

        <div class="space-y-2">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">Lencana Pencapaian (${badges.filter(b => b.unlocked).length}/${badges.length})</h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            ${badges.map(b => `
              <div class="p-2.5 rounded-xl border text-xs ${b.unlocked ? 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 dark:border-emerald-800' : 'border-slate-200 dark:border-slate-800 opacity-55'}">
                <p class="font-bold flex items-center gap-1.5"><i data-lucide="${b.unlocked ? 'award' : 'lock'}" class="w-3.5 h-3.5 text-amber-500"></i>${b.title}</p>
                <p class="text-[11px] text-slate-500 mt-0.5">${b.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-2">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">Riwayat Baca (${(p.history || []).length})</h3>
            <div class="space-y-1 max-h-32 overflow-y-auto text-xs">
              ${(p.history || []).length === 0 ? '<p class="text-slate-500">Belum ada riwayat baca.</p>' : p.history.map(h => `<div class="p-2 rounded bg-slate-50 dark:bg-slate-800/60 flex justify-between"><span class="font-semibold truncate">${h.title}</span><span class="text-slate-400">${h.date}</span></div>`).join('')}
            </div>
          </div>
          <div class="space-y-2">
            <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">Penulis Diikuti (${(p.following || []).length}) &amp; Sorotan (${(p.highlights || []).length})</h3>
            <div class="space-y-1 max-h-32 overflow-y-auto text-xs">
              ${(p.following || []).map(f => `<div class="p-1.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold">Mengikuti: ${f}</div>`).join('')}
              ${(p.highlights || []).map(hl => `<div class="p-1.5 rounded bg-amber-50 dark:bg-amber-950/30 italic">"${hl.text}" — ${hl.book}</div>`).join('')}
              ${(p.following?.length || 0) === 0 && (p.highlights?.length || 0) === 0 ? '<p class="text-slate-500">Belum mengikuti penulis atau menyimpan kutipan.</p>' : ''}
            </div>
          </div>
        </div>

        <div class="space-y-1.5">
          <h3 class="text-xs font-bold uppercase tracking-wider text-slate-400">Log Aktivitas Terbaru</h3>
          <div class="space-y-1 max-h-28 overflow-y-auto text-[11px]">
            ${(p.notifications || []).length === 0 ? '<p class="text-slate-500">Belum ada aktivitas.</p>' : p.notifications.map(n => `<div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800"><span>${n.text}</span><span class="text-slate-400">${n.date}</span></div>`).join('')}
          </div>
        </div>
      `;

      body.querySelector('#prof-btn-edit-role')?.addEventListener('click', () => {
        document.getElementById('modal-profile')?.close();
        if (!this.requireAuth('Masuk dengan Google terlebih dahulu untuk mendaftar peran.')) return;
        this.openRoleModal(true);
      });
      body.querySelector('#prof-btn-export-card')?.addEventListener('click', () => {
        const card = `Kartu Penulis KertasLoka\nNama Pena: ${p.penName || user?.displayName || 'Tamu'}\nPeran: ${roleLabel}\nLevel: ${lvl.level} (${lvl.title}) | ${p.xp || 0} XP`;
        navigator.clipboard?.writeText(card);
        this.toast('Kartu profil disalin ke clipboard!');
      });
    }
    this.openDialog('modal-profile');
  },

  openSprintModal() {
    const body = document.getElementById('sprint-modal-body');
    if (body) {
      const book = Store.getActiveBook();
      const emptyPages = book ? book.pages.filter(p => !(p.content || '').replace(/<[^>]+>/g, '').trim() && !p.image && !p.drawing).length : 0;
      const hasCover = book ? Boolean(book.coverImage || book.coverGradient) : false;
      const hasSynopsis = book ? Boolean((book.synopsis || '').trim().length > 15) : false;

      body.innerHTML = `
        <!-- 5-Minute Writing Sprint -->
        <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-sm font-bold">Tantangan Menulis Cepat (Sprint 5 Menit)</h3>
              <p class="text-xs text-slate-500">Target: ketik minimal 100 kata dalam 5 menit untuk +30 XP!</p>
            </div>
            <span id="sprint-timer" class="font-mono text-base font-bold text-blue-600">05:00</span>
          </div>
          <textarea id="sprint-textarea" rows="4" placeholder="Mulai mengetik cepat di sini tanpa ragu..." class="app-input text-xs"></textarea>
          <div class="flex items-center justify-between text-xs">
            <span id="sprint-wc" class="font-semibold text-slate-500">0 / 100 kata</span>
            <button type="button" id="sprint-btn-start" class="btn-primary py-1.5 px-3 text-xs">Mulai Sprint 5 Menit</button>
          </div>
        </div>

        <!-- Indonesian Literary Dictionary / Thesaurus -->
        <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
          <h3 class="text-sm font-bold">Kamus Diksi &amp; Sinonim Sastra</h3>
          <div class="flex gap-2">
            <input id="dict-input" type="text" placeholder="Cari kata (mis: sedih, marah, indah, malam, cepat)..." class="app-input text-xs flex-1">
            <button type="button" id="dict-btn-search" class="btn-secondary py-1.5 px-3 text-xs">Cari</button>
          </div>
          <p id="dict-result" class="text-xs text-slate-600 dark:text-slate-300 pt-1">Contoh kata tersedia: sedih, marah, indah, malam, cepat, takut, angin, senyum.</p>
        </div>

        <!-- Manuscript Health Checker -->
        <div class="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
          <h3 class="text-sm font-bold">Pemeriksa Kesehatan Naskah (${book ? book.title : 'Belum ada buku'})</h3>
          <ul class="text-xs space-y-1">
            <li class="flex items-center gap-2"><i data-lucide="${hasCover ? 'check-circle-2' : 'alert-circle'}" class="w-3.5 h-3.5 ${hasCover ? 'text-emerald-500' : 'text-amber-500'}"></i>Sampul / Cover Book: ${hasCover ? 'Siap' : 'Belum diatur'}</li>
            <li class="flex items-center gap-2"><i data-lucide="${hasSynopsis ? 'check-circle-2' : 'alert-circle'}" class="w-3.5 h-3.5 ${hasSynopsis ? 'text-emerald-500' : 'text-amber-500'}"></i>Sinopsis (>15 karakter): ${hasSynopsis ? 'Lengkap' : 'Masih terlalu singkat'}</li>
            <li class="flex items-center gap-2"><i data-lucide="${emptyPages === 0 ? 'check-circle-2' : 'alert-circle'}" class="w-3.5 h-3.5 ${emptyPages === 0 ? 'text-emerald-500' : 'text-amber-500'}"></i>Halaman Kosong: ${emptyPages} halaman</li>
          </ul>
        </div>
      `;

      let sprintSec = 300;
      let sprintId = null;
      const ta = body.querySelector('#sprint-textarea');
      const wcEl = body.querySelector('#sprint-wc');
      const timerEl = body.querySelector('#sprint-timer');

      ta?.addEventListener('input', () => {
        const words = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0;
        if (wcEl) wcEl.textContent = `${words} / 100 kata`;
        if (words >= 100 && sprintId) {
          clearInterval(sprintId);
          sprintId = null;
          Store.addXP(30, 'Menyelesaikan Sprint 100 Kata');
          this.toast('Luar biasa! Target 100 kata tercapai (+30 XP)!');
        }
      });

      body.querySelector('#sprint-btn-start')?.addEventListener('click', () => {
        if (sprintId) return;
        sprintSec = 300;
        sprintId = setInterval(() => {
          sprintSec -= 1;
          const m = String(Math.floor(sprintSec / 60)).padStart(2, '0');
          const s = String(sprintSec % 60).padStart(2, '0');
          if (timerEl) timerEl.textContent = `${m}:${s}`;
          if (sprintSec <= 0) {
            clearInterval(sprintId);
            sprintId = null;
            this.toast('Waktu Sprint 5 menit selesai!');
          }
        }, 1000);
      });

      const dict = {
        sedih: 'pilu, sendu, muram, lara, duka, remuk redam, sayu',
        marah: 'murka, berang, geram, gusar, naik pitam, menyala-nyala',
        indah: 'elok, permai, jelita, memukau, memesona, molek, syahdu',
        malam: 'kelam, temaram, gulita, sunyi, larut, rembang petang',
        cepat: 'kilat, sekejap, tangkas, gesit, melesat, bergegas',
        takut: 'gentar, ngeri, kecut, cemas, gemetar, waswas',
        angin: 'bayu, semilir, desir, pusaran, embusan lembut',
        senyum: 'simpul senyum, seringai tipis, lengkung bibir, binar hangat'
      };
      body.querySelector('#dict-btn-search')?.addEventListener('click', () => {
        const key = (body.querySelector('#dict-input')?.value || '').trim().toLowerCase();
        const res = body.querySelector('#dict-result');
        if (res) res.textContent = dict[key] ? `Sinonim "${key}": ${dict[key]}` : `Kata "${key}" belum ada di kamus ringkas. Coba: sedih, marah, indah, malam, cepat, takut, angin, senyum.`;
      });
    }
    this.openDialog('modal-sprint');
  },

  toast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.innerHTML = `<i data-lucide="info" class="w-4 h-4 text-blue-600 shrink-0"></i><span>${message}</span>`;
    container.appendChild(item);
    refreshIcons(item);
    setTimeout(() => {
      item.remove();
    }, 3200);
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());

