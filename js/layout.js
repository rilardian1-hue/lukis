// js/layout.js — Shared Sidebar, Topbar, Dialog Modals & Page Shell across all HTML pages

export function getHeadHtml(pageTitle) {
  return `
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <script>
    try {
      document.querySelector('meta[name="color-scheme"]').content = localStorage.getItem('kertas_ui_scheme') ?? 'light dark';
    } catch (e) {}
  </script>
  <title>${pageTitle}</title>`;
}

export function renderAppShell(pageKey) {
  const mount = document.getElementById('app-mount');
  if (!mount) return;

  mount.innerHTML = `
  <div class="app-shell">
    <!-- Mobile Sidebar Backdrop -->
    <div id="sidebar-backdrop" class="sidebar-backdrop hidden" aria-hidden="true"></div>

    <!-- LEFT SIDEBAR -->
    <aside id="app-sidebar" class="app-sidebar" aria-label="Navigasi Utama">
      <div class="sidebar-brand">
        <a href="index.html" class="brand-logo-wrap text-inherit no-underline">
          <div class="brand-icon-box">
            <i data-lucide="book-open-check" class="w-5 h-5"></i>
          </div>
          <div class="brand-text">
            <span class="brand-title">KERTAS<span class="text-blue-600">LOKA</span></span>
            <span class="brand-sub">STUDIO KARYA &amp; BACA</span>
          </div>
        </a>
        <button id="btn-close-sidebar" type="button" class="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Tutup sidebar">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <div class="px-4 pb-3">
        <button id="sidebar-btn-new-book" type="button" class="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer">
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Buat Buku Baru</span>
        </button>
      </div>

      <nav class="sidebar-nav" id="sidebar-nav">
        <button type="button" class="nav-item ${pageKey === 'home' ? 'active' : ''}" data-view="home">
          <i data-lucide="compass" class="nav-icon"></i>
          <span>Halaman Utama</span>
        </button>

        <button type="button" class="nav-item ${pageKey === 'welcome' ? 'active' : ''}" data-view="welcome">
          <i data-lucide="sparkles" class="nav-icon"></i>
          <span>Welcome Studio</span>
        </button>

        <div class="nav-group">
          <button type="button" class="nav-group-toggle" aria-expanded="true" data-group="books">
            <span class="flex items-center gap-3">
              <i data-lucide="library" class="nav-icon"></i>
              <span>Karya &amp; Buku</span>
            </span>
            <i data-lucide="chevron-down" class="nav-chevron"></i>
          </button>
          <div class="nav-sublist open" id="group-books">
            <button type="button" class="nav-subitem" data-view="home" data-filter="mine">
              <i data-lucide="folder-open" class="nav-subicon"></i>
              <span>Semua Buku Saya</span>
            </button>
            <button type="button" class="nav-subitem" data-view="home" data-filter="Novel">
              <i data-lucide="book-text" class="nav-subicon"></i>
              <span>Novel</span>
            </button>
            <button type="button" class="nav-subitem" data-view="home" data-filter="Light Novel">
              <i data-lucide="feather" class="nav-subicon"></i>
              <span>Light Novel</span>
            </button>
            <button type="button" class="nav-subitem" data-view="home" data-filter="Manga">
              <i data-lucide="panels-top-left" class="nav-subicon"></i>
              <span>Manga &amp; Komik</span>
            </button>
            <button type="button" class="nav-subitem" data-view="home" data-filter="Cerpen">
              <i data-lucide="file-text" class="nav-subicon"></i>
              <span>Cerpen</span>
            </button>
            <button type="button" class="nav-subitem" data-view="home" data-filter="bookmarks">
              <i data-lucide="bookmark" class="nav-subicon"></i>
              <span>Tersimpan</span>
            </button>
          </div>
        </div>

        <div class="nav-group">
          <button type="button" class="nav-group-toggle" aria-expanded="true" data-group="editor">
            <span class="flex items-center gap-3">
              <i data-lucide="pen-tool" class="nav-icon"></i>
              <span>Studio Penulisan</span>
            </span>
            <i data-lucide="chevron-down" class="nav-chevron"></i>
          </button>
          <div class="nav-sublist open" id="group-editor">
            <button type="button" class="nav-subitem" data-view="editor" data-editor-tab="write">
              <i data-lucide="edit-3" class="nav-subicon"></i>
              <span>Tulis Halaman</span>
            </button>
            <button type="button" class="nav-subitem" data-view="editor" data-editor-tab="cover">
              <i data-lucide="image" class="nav-subicon"></i>
              <span>Sampul / Cover Book</span>
            </button>
            <button type="button" class="nav-subitem" data-view="editor" data-editor-tab="draw">
              <i data-lucide="brush" class="nav-subicon"></i>
              <span>Kanvas Gambar &amp; Eraser</span>
            </button>
            <button type="button" class="nav-subitem" data-view="editor" data-editor-tab="templates">
              <i data-lucide="layout-template" class="nav-subicon"></i>
              <span>Template (I-VII &amp; Bab)</span>
            </button>
            <button type="button" class="nav-subitem" data-view="editor" data-editor-tab="world">
              <i data-lucide="globe-2" class="nav-subicon"></i>
              <span>Tokoh &amp; Dunia</span>
            </button>
            <button type="button" class="nav-subitem" data-view="editor" data-editor-tab="credits">
              <i data-lucide="users" class="nav-subicon"></i>
              <span>Kontributor &amp; Belakang</span>
            </button>
          </div>
        </div>

        <button type="button" class="nav-item ${pageKey === 'reader' ? 'active' : ''}" data-view="reader">
          <i data-lucide="book-open" class="nav-icon"></i>
          <span>Mode Baca 3D</span>
        </button>

        <div class="nav-group">
          <button type="button" class="nav-group-toggle" aria-expanded="false" data-group="tools">
            <span class="flex items-center gap-3">
              <i data-lucide="sliders-horizontal" class="nav-icon"></i>
              <span>Alat &amp; Pengaturan</span>
            </span>
            <i data-lucide="chevron-down" class="nav-chevron"></i>
          </button>
          <div class="nav-sublist" id="group-tools">
            <button type="button" class="nav-subitem" id="nav-btn-tutorial">
              <i data-lucide="help-circle" class="nav-subicon"></i>
              <span>Panduan Pemula</span>
            </button>
            <button type="button" class="nav-subitem" id="nav-btn-profile">
              <i data-lucide="user-check" class="nav-subicon"></i>
              <span>Profil, Peran &amp; Lencana</span>
            </button>
            <button type="button" class="nav-subitem" id="nav-btn-sprint">
              <i data-lucide="zap" class="nav-subicon"></i>
              <span>Sprint 5 Menit &amp; Kamus</span>
            </button>
            <button type="button" class="nav-subitem" id="nav-btn-stats">
              <i data-lucide="bar-chart-3" class="nav-subicon"></i>
              <span>Statistik Menulis</span>
            </button>
            <button type="button" class="nav-subitem" id="nav-btn-generator">
              <i data-lucide="wand-2" class="nav-subicon"></i>
              <span>Generator Nama &amp; Judul</span>
            </button>
            <button type="button" class="nav-subitem" id="nav-btn-features">
              <i data-lucide="list-checks" class="nav-subicon"></i>
              <span>Daftar 160+ Fitur</span>
            </button>
            <button type="button" class="nav-subitem" id="nav-btn-export">
              <i data-lucide="download" class="nav-subicon"></i>
              <span>Ekspor &amp; Impor</span>
            </button>
            <button type="button" class="nav-subitem" id="nav-btn-settings">
              <i data-lucide="settings" class="nav-subicon"></i>
              <span>Pengaturan Sistem</span>
            </button>
          </div>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="active-book-pill" id="sidebar-active-book">
          <div class="flex items-center gap-2 min-w-0">
            <i data-lucide="book" class="w-4 h-4 text-blue-600 shrink-0"></i>
            <div class="min-w-0">
              <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Buku Aktif</p>
              <p class="text-xs font-semibold truncate" id="sidebar-active-book-title">Belum ada</p>
            </div>
          </div>
          <button type="button" id="sidebar-quick-read" class="p-1.5 rounded-md hover:bg-blue-50 dark:hover:bg-slate-700 text-blue-600 cursor-pointer" title="Buka di Mode Baca 3D">
            <i data-lucide="play" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    </aside>

    <!-- MAIN CONTENT AREA -->
    <div class="app-main">
      <header class="app-topbar">
        <div class="flex items-center gap-3">
          <button id="btn-open-sidebar" type="button" class="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Buka menu">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>
          <div class="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span class="font-semibold text-slate-800 dark:text-slate-100" id="topbar-view-title">KertasLoka</span>
            <span class="hidden sm:inline">/</span>
            <span class="hidden sm:inline text-xs" id="topbar-view-sub"></span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <div class="relative hidden md:block">
            <i data-lucide="search" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input id="global-search-input" type="search" placeholder="Cari judul, penulis, genre..." class="pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 focus:outline-none focus:ring-2 focus:ring-blue-500 w-52 lg:w-60">
          </div>

          <span id="topbar-word-goal" class="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300" title="Progres Target Kata">
            <i data-lucide="target" class="w-3.5 h-3.5 text-emerald-600"></i>
            <span id="topbar-word-goal-text">0 / 1000 kata</span>
          </span>

          <button id="btn-pomodoro" type="button" class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer" title="Timer Fokus Menulis 25 Menit">
            <i data-lucide="clock" class="w-3.5 h-3.5 text-amber-600"></i>
            <span id="pomodoro-display">25:00</span>
          </button>

          <button id="btn-ambient-rain" type="button" class="hidden sm:inline-flex p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title="Suara Hujan Lembut (Ambient Menulis)">
            <i data-lucide="cloud-rain" class="w-4 h-4"></i>
          </button>

          <button id="btn-open-tutorial" type="button" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-semibold hover:bg-blue-100 dark:hover:bg-blue-900/60 cursor-pointer" title="Buka Panduan Interaktif">
            <i data-lucide="help-circle" class="w-3.5 h-3.5"></i>
            <span class="hidden sm:inline">Panduan</span>
          </button>

          <button id="btn-shortcuts" type="button" class="hidden md:inline-flex p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800" title="Pintasan Keyboard">
            <i data-lucide="keyboard" class="w-4 h-4"></i>
          </button>

          <button id="btn-open-settings" type="button" class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800" title="Pengaturan Tema &amp; Sistem">
            <i data-lucide="sun-moon" class="w-4 h-4"></i>
          </button>

          <!-- Google Sign-In / Account Slot -->
          <div id="auth-topbar-slot" class="flex items-center">
            <button id="btn-google-login" type="button" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 cursor-pointer" title="Masuk dengan Akun Google (Firebase)">
              <i data-lucide="log-in" class="w-3.5 h-3.5"></i>
              <span>Masuk Google</span>
            </button>
          </div>
        </div>
      </header>

      <main class="app-content" id="app-content">
        <section id="view-${pageKey}" class="view-section active"></section>
      </main>
    </div>
  </div>

  <!-- MODALS -->
  <dialog id="modal-create-book" class="app-dialog" closedby="any" aria-labelledby="create-book-title">
    <div class="dialog-card max-w-xl">
      <div class="dialog-header">
        <div class="flex items-center gap-2.5">
          <div class="p-2 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600">
            <i data-lucide="book-plus" class="w-5 h-5"></i>
          </div>
          <div>
            <h1 id="create-book-title" class="text-lg font-bold">Buat Buku Baru</h1>
            <p class="text-xs text-slate-500">Pilih format dan template awal otomatis</p>
          </div>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-create-book" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <form id="form-create-book" class="dialog-body space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="new-book-title" class="block text-xs font-semibold mb-1">Judul Buku</label>
            <input id="new-book-title" type="text" required placeholder="Contoh: Senja di Balik Kertas" class="app-input" autofocus>
          </div>
          <div>
            <label for="new-book-author" class="block text-xs font-semibold mb-1">Nama Penulis</label>
            <input id="new-book-author" type="text" required placeholder="Nama Pena / Penulis" class="app-input">
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="new-book-category" class="block text-xs font-semibold mb-1">Format Karya</label>
            <select id="new-book-category" class="app-input">
              <option value="Novel">Novel (Bab Teks Panjang)</option>
              <option value="Light Novel">Light Novel (Teks + 1 Foto Penuh)</option>
              <option value="Manga">Manga / Komik (Panel Penuh)</option>
              <option value="Cerpen">Cerpen (Ringkas)</option>
            </select>
          </div>
          <div>
            <label for="new-book-genre" class="block text-xs font-semibold mb-1">Genre Utama</label>
            <select id="new-book-genre" class="app-input">
              <option value="Fantasi">Fantasi</option>
              <option value="Romansa">Romansa</option>
              <option value="Misteri">Misteri &amp; Thriller</option>
              <option value="Aksi">Aksi &amp; Petualangan</option>
              <option value="Slice of Life">Slice of Life</option>
              <option value="Sci-Fi">Sci-Fi</option>
              <option value="Horor">Horor</option>
            </select>
          </div>
        </div>
        <div>
          <label for="new-book-synopsis" class="block text-xs font-semibold mb-1">Sinopsis / Deskripsi Singkat</label>
          <textarea id="new-book-synopsis" rows="3" placeholder="Ceritakan premis singkat buku Anda..." class="app-input"></textarea>
        </div>
        <div class="dialog-footer">
          <button type="button" class="btn-secondary" data-close-dialog="modal-create-book">Batal</button>
          <button type="submit" class="btn-primary">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            <span>Buat &amp; Buka Studio</span>
          </button>
        </div>
      </form>
    </div>
  </dialog>

  <dialog id="modal-settings" class="app-dialog" closedby="any" aria-labelledby="settings-title">
    <div class="dialog-card max-w-md">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="settings" class="w-5 h-5 text-blue-600"></i>
          <h1 id="settings-title" class="text-lg font-bold">Pengaturan Sistem</h1>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-settings" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="dialog-body space-y-5">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Tema Antarmuka</p>
          <div class="grid grid-cols-3 gap-2" id="ui-theme-selector">
            <button type="button" class="theme-opt-btn" data-scheme="system"><i data-lucide="monitor" class="w-4 h-4"></i><span>Sistem</span></button>
            <button type="button" class="theme-opt-btn" data-scheme="light"><i data-lucide="sun" class="w-4 h-4"></i><span>Terang</span></button>
            <button type="button" class="theme-opt-btn" data-scheme="dark"><i data-lucide="moon" class="w-4 h-4"></i><span>Gelap</span></button>
          </div>
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Preferensi Studio &amp; Baca</p>
          <label class="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
            <span class="text-sm">Efek Suara Kertas (Web Audio)</span>
            <input id="setting-sound" type="checkbox" class="accent-blue-600 w-4 h-4">
          </label>
          <label class="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer mt-2">
            <span class="text-sm">Suara Mesin Tik (Typewriter)</span>
            <input id="setting-typewriter" type="checkbox" class="accent-blue-600 w-4 h-4">
          </label>
          <label class="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer mt-2">
            <span class="text-sm">Pengingat Istirahat Mata (20-20-20)</span>
            <input id="setting-eyecare" type="checkbox" class="accent-blue-600 w-4 h-4">
          </label>
          <label class="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer mt-2">
            <span class="text-sm">Simpan Otomatis (Auto-save)</span>
            <input id="setting-autosave" type="checkbox" checked class="accent-blue-600 w-4 h-4">
          </label>
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Target Menulis Harian</p>
          <div class="flex items-center gap-3">
            <input id="setting-daily-goal" type="number" min="100" max="20000" step="100" value="1000" class="app-input w-32">
            <span class="text-sm text-slate-500">kata / hari</span>
          </div>
        </div>
        <div>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Reset Data Demo</p>
          <button id="btn-reset-demo" type="button" class="btn-danger-outline w-full justify-center">
            <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
            <span>Pulihkan Buku Contoh Bawaan</span>
          </button>
        </div>
      </div>
    </div>
  </dialog>

  <dialog id="modal-features" class="app-dialog" closedby="any" aria-labelledby="features-title">
    <div class="dialog-card max-w-3xl">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="list-checks" class="w-5 h-5 text-blue-600"></i>
          <div>
            <h1 id="features-title" class="text-lg font-bold">Katalog Fitur Aktif KertasLoka</h1>
            <p class="text-xs text-slate-500">Seluruh fitur di bawah ini telah terpasang dan dapat langsung digunakan</p>
          </div>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-features" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div id="features-modal-body" class="dialog-body max-h-[65vh] overflow-y-auto space-y-4"></div>
    </div>
  </dialog>

  <dialog id="modal-stats" class="app-dialog" closedby="any" aria-labelledby="stats-title">
    <div class="dialog-card max-w-lg">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="bar-chart-3" class="w-5 h-5 text-blue-600"></i>
          <h1 id="stats-title" class="text-lg font-bold">Statistik Penulisan</h1>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-stats" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div id="stats-modal-body" class="dialog-body space-y-4"></div>
    </div>
  </dialog>

  <dialog id="modal-export" class="app-dialog" closedby="any" aria-labelledby="export-title">
    <div class="dialog-card max-w-md">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="download" class="w-5 h-5 text-blue-600"></i>
          <h1 id="export-title" class="text-lg font-bold">Ekspor &amp; Impor Buku</h1>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-export" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="dialog-body space-y-3">
        <button id="btn-export-html" type="button" class="btn-secondary w-full justify-start"><i data-lucide="file-code" class="w-4 h-4 text-blue-600"></i><span>Unduh Buku Aktif (.HTML Siap Cetak)</span></button>
        <button id="btn-export-txt" type="button" class="btn-secondary w-full justify-start"><i data-lucide="file-text" class="w-4 h-4 text-emerald-600"></i><span>Unduh Naskah Teks (.TXT)</span></button>
        <button id="btn-export-json" type="button" class="btn-secondary w-full justify-start"><i data-lucide="braces" class="w-4 h-4 text-amber-600"></i><span>Cadangkan Buku Aktif (.JSON)</span></button>
        <button id="btn-export-all" type="button" class="btn-secondary w-full justify-start"><i data-lucide="archive" class="w-4 h-4 text-indigo-600"></i><span>Cadangkan Seluruh Perpustakaan (.JSON)</span></button>
        <div class="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <div>
            <label class="block text-xs font-semibold mb-1">Impor 1 Buku (.JSON)</label>
            <input id="input-import-json" type="file" accept=".json,application/json" class="block w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer">
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Impor Seluruh Perpustakaan (.JSON)</label>
            <input id="input-import-all" type="file" accept=".json,application/json" class="block w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer">
          </div>
        </div>
      </div>
    </div>
  </dialog>

  <dialog id="modal-shortcuts" class="app-dialog" closedby="any" aria-labelledby="shortcuts-title">
    <div class="dialog-card max-w-md">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="keyboard" class="w-5 h-5 text-blue-600"></i>
          <h1 id="shortcuts-title" class="text-lg font-bold">Pintasan Keyboard</h1>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-shortcuts" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="dialog-body space-y-2 text-sm">
        <div class="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800"><span>Simpan Manual</span><kbd class="kbd">Ctrl + S</kbd></div>
        <div class="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800"><span>Buat Buku Baru</span><kbd class="kbd">Ctrl + Shift + N</kbd></div>
        <div class="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800"><span>Halaman Sebelumnya (Mode Baca)</span><kbd class="kbd">Panah Kiri</kbd></div>
        <div class="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800"><span>Halaman Berikutnya (Mode Baca)</span><kbd class="kbd">Panah Kanan</kbd></div>
        <div class="flex justify-between py-1.5"><span>Keluar Mode Fokus / Tutup Modal</span><kbd class="kbd">Esc</kbd></div>
      </div>
    </div>
  </dialog>

  <dialog id="modal-generator" class="app-dialog" closedby="any" aria-labelledby="gen-title">
    <div class="dialog-card max-w-md">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="wand-2" class="w-5 h-5 text-blue-600"></i>
          <h1 id="gen-title" class="text-lg font-bold">Generator Nama &amp; Judul</h1>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-generator" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="dialog-body space-y-4">
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
          <p class="text-[11px] font-bold uppercase text-slate-400">Nama Karakter</p>
          <p id="gen-char-result" class="text-base font-bold">Arka Mahendra</p>
          <button type="button" id="btn-gen-char" class="btn-secondary py-1.5 px-3 text-xs">Acak Nama Karakter</button>
        </div>
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
          <p class="text-[11px] font-bold uppercase text-slate-400">Ide Judul Cerita</p>
          <p id="gen-title-result" class="text-base font-bold">Lentera di Ujung Musim Hujan</p>
          <button type="button" id="btn-gen-title" class="btn-secondary py-1.5 px-3 text-xs">Acak Judul Cerita</button>
        </div>
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
          <p class="text-[11px] font-bold uppercase text-slate-400">Ide Plot &amp; Konflik</p>
          <p id="gen-plot-result" class="text-xs font-medium leading-relaxed">Seorang penjaga perpustakaan menemukan buku harian yang menulis kejadian esok hari.</p>
          <button type="button" id="btn-gen-plot" class="btn-secondary py-1.5 px-3 text-xs">Acak Ide Plot</button>
        </div>
      </div>
    </div>
  </dialog>

  <dialog id="modal-login-required" class="app-dialog" closedby="any" aria-labelledby="login-req-title">
    <div class="dialog-card max-w-md">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="shield-check" class="w-5 h-5 text-blue-600"></i>
          <h1 id="login-req-title" class="text-lg font-bold">Masuk dengan Google Diperlukan</h1>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-login-required" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div class="dialog-body space-y-4">
        <p id="login-req-reason" class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Pengunjung tanpa akun hanya dapat membaca 1 kali secara gratis. Masuk dengan akun Google untuk membuka semua fitur!
        </p>
        <ul class="text-xs space-y-1.5 text-slate-500 dark:text-slate-400">
          <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-emerald-500"></i>Baca semua Novel, Light Novel, Manga &amp; Cerpen tanpa batas</li>
          <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-emerald-500"></i>Daftar sebagai Penulis untuk membuat &amp; menerbitkan buku</li>
          <li class="flex items-center gap-2"><i data-lucide="check" class="w-3.5 h-3.5 text-emerald-500"></i>Simpan karya ke Cloud Firestore &amp; kumpulkan lencana XP</li>
        </ul>
        <button id="btn-modal-google-login" type="button" class="btn-primary w-full justify-center py-2.5">
          <i data-lucide="log-in" class="w-4 h-4"></i>
          <span>Masuk dengan Google Sekarang</span>
        </button>
      </div>
    </div>
  </dialog>

  <dialog id="modal-role-setup" class="app-dialog" closedby="any" aria-labelledby="role-setup-title">
    <div class="dialog-card max-w-lg">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="user-plus" class="w-5 h-5 text-blue-600"></i>
          <h1 id="role-setup-title" class="text-lg font-bold">Pilih Peran &amp; Daftar Jadi Penulis</h1>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-role-setup" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <form id="form-role-setup" class="dialog-body space-y-4">
        <p class="text-xs text-slate-500">Anda bisa masuk sebagai Pembaca saja, Penulis saja, atau Keduanya (Menulis &amp; Membaca).</p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <label class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer flex flex-col gap-1 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50/60 dark:has-[:checked]:bg-blue-950/40">
            <input type="radio" name="user-role" value="reader" class="accent-blue-600">
            <span class="text-xs font-bold">Pembaca</span>
            <span class="text-[11px] text-slate-500">Baca tanpa batas, like, rating &amp; komentar</span>
          </label>
          <label class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer flex flex-col gap-1 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50/60 dark:has-[:checked]:bg-blue-950/40">
            <input type="radio" name="user-role" value="writer" class="accent-blue-600">
            <span class="text-xs font-bold">Penulis</span>
            <span class="text-[11px] text-slate-500">Tulis buku, kanvas manga &amp; terbitkan karya</span>
          </label>
          <label class="p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer flex flex-col gap-1 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50/60 dark:has-[:checked]:bg-blue-950/40">
            <input type="radio" name="user-role" value="both" checked class="accent-blue-600">
            <span class="text-xs font-bold">Keduanya</span>
            <span class="text-[11px] text-slate-500">Akses penuh menulis sekaligus membaca</span>
          </label>
        </div>

        <div id="writer-reg-fields" class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700">
          <p class="text-xs font-bold text-blue-600">Formulir Pendaftaran Penulis</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold mb-1">Nama Pena Penulis</label>
              <input id="reg-pen-name" type="text" placeholder="Contoh: Runa Aksara" class="app-input text-xs">
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Spesialisasi Format</label>
              <select id="reg-specialty" class="app-input text-xs">
                <option value="Novel">Novel</option>
                <option value="Light Novel">Light Novel</option>
                <option value="Manga">Manga / Komik</option>
                <option value="Cerpen">Cerpen</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Bio Singkat Penulis</label>
            <textarea id="reg-bio" rows="2" placeholder="Ceritakan singkat gaya tulisan Anda..." class="app-input text-xs"></textarea>
          </div>
        </div>

        <div class="dialog-footer">
          <button type="submit" class="btn-primary w-full justify-center">Simpan Peran &amp; Lanjutkan</button>
        </div>
      </form>
    </div>
  </dialog>

  <dialog id="modal-profile" class="app-dialog" closedby="any" aria-labelledby="profile-title">
    <div class="dialog-card max-w-2xl">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="user-check" class="w-5 h-5 text-blue-600"></i>
          <h1 id="profile-title" class="text-lg font-bold">Profil, Peran &amp; Pencapaian</h1>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-profile" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div id="profile-modal-body" class="dialog-body max-h-[70vh] overflow-y-auto space-y-4"></div>
    </div>
  </dialog>

  <dialog id="modal-sprint" class="app-dialog" closedby="any" aria-labelledby="sprint-title">
    <div class="dialog-card max-w-2xl">
      <div class="dialog-header">
        <div class="flex items-center gap-2">
          <i data-lucide="zap" class="w-5 h-5 text-amber-500"></i>
          <h1 id="sprint-title" class="text-lg font-bold">Tantangan Menulis, Kamus Diksi &amp; Cek Naskah</h1>
        </div>
        <button type="button" class="dialog-close-btn" data-close-dialog="modal-sprint" aria-label="Tutup">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>
      <div id="sprint-modal-body" class="dialog-body max-h-[70vh] overflow-y-auto space-y-5"></div>
    </div>
  </dialog>

  <div id="toast-container" class="toast-container" aria-live="polite"></div>
  `;
}

