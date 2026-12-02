// js/landing.js — Halaman Utama (Beranda, Info Platform & Katalog Karya Komunitas)

import { Store } from './store.js';
import { refreshIcons, categoryIconName } from './icons.js';
import { updateBookEngagementInCloud } from './firebase.js';

export const LandingView = {
  filter: 'all',
  statusFilter: 'all',
  seriesFilter: 'all',
  sort: 'newest',
  searchQuery: '',

  render(container, app) {
    const allBooks = Store.books;
    const totalPublished = allBooks.filter(b => b.published).length;
    const totalMine = allBooks.filter(b => b.isMine).length;
    const totalViews = allBooks.reduce((s, b) => s + (b.views || 0), 0);

    const filtered = this.getFilteredBooks(allBooks);

    container.innerHTML = `
      <div class="space-y-6 max-w-7xl mx-auto">
        <!-- Hero & Info Card -->
        <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 lg:p-8 shadow-sm">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div class="lg:col-span-8 space-y-4">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                <span>Platform Menulis &amp; Baca Interaktif 3D</span>
              </div>
              <h1 id="home-heading" class="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Tulis Novel, Light Novel, Manga &amp; Cerpen Seperti Buku Nyata
              </h1>
              <p class="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                Rancang sampul buku Anda sendiri, atur garis kertas, pilih belasan font klasik hingga komik, gambar ilustrasi dengan alat kuas &amp; eraser, lalu terbitkan ke komunitas untuk dibaca dengan animasi membalik halaman 3D layaknya buku fisik.
              </p>
              <div class="flex flex-wrap items-center gap-3 pt-1">
                <button type="button" id="home-btn-create" class="btn-primary">
                  <i data-lucide="plus" class="w-4 h-4"></i>
                  <span>Buat Cerita Baru</span>
                </button>
                <button type="button" id="home-btn-welcome" class="btn-secondary">
                  <i data-lucide="compass" class="w-4 h-4 text-blue-600"></i>
                  <span>Masuk Welcome Studio</span>
                </button>
                ${!app.currentUser ? `
                  <button type="button" id="home-btn-login" class="btn-secondary border-blue-400 text-blue-600">
                    <i data-lucide="log-in" class="w-4 h-4"></i>
                    <span>Masuk Google (Gratis 1x Baca Tamu)</span>
                  </button>
                ` : Store.userProfile.role === 'reader' ? `
                  <button type="button" id="home-btn-become-writer" class="btn-secondary border-emerald-400 text-emerald-600">
                    <i data-lucide="pen-tool" class="w-4 h-4"></i>
                    <span>Daftar Jadi Penulis</span>
                  </button>
                ` : ''}
                <button type="button" id="home-btn-features" class="btn-secondary">
                  <i data-lucide="list-checks" class="w-4 h-4 text-emerald-600"></i>
                  <span>Lihat 160+ Fitur</span>
                </button>
              </div>
            </div>

            <!-- Info Stats Grid -->
            <div class="lg:col-span-4 grid grid-cols-2 gap-3">
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
                <div class="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                  <i data-lucide="globe" class="w-3.5 h-3.5 text-blue-600"></i>
                  <span>Karya Terbit</span>
                </div>
                <p class="text-2xl font-bold">${totalPublished}</p>
              </div>
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
                <div class="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                  <i data-lucide="pen-line" class="w-3.5 h-3.5 text-emerald-600"></i>
                  <span>Buku Saya</span>
                </div>
                <p class="text-2xl font-bold">${totalMine}</p>
              </div>
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
                <div class="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                  <i data-lucide="eye" class="w-3.5 h-3.5 text-amber-600"></i>
                  <span>Total Dibaca</span>
                </div>
                <p class="text-2xl font-bold">${totalViews.toLocaleString('id-ID')}</p>
              </div>
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
                <div class="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                  <i data-lucide="layers" class="w-3.5 h-3.5 text-indigo-600"></i>
                  <span>Format</span>
                </div>
                <p class="text-sm font-bold pt-1">4 Jenis Karya</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Filter & Sort Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-1.5" id="home-filter-pills">
            ${this.renderFilterPill('all', 'Semua Karya', 'layout-grid')}
            ${this.renderFilterPill('mine', 'Buku Saya', 'folder-open')}
            ${this.renderFilterPill('Novel', 'Novel', 'book-text')}
            ${this.renderFilterPill('Light Novel', 'Light Novel', 'feather')}
            ${this.renderFilterPill('Manga', 'Manga', 'panels-top-left')}
            ${this.renderFilterPill('Cerpen', 'Cerpen', 'file-text')}
            ${this.renderFilterPill('bookmarks', 'Tersimpan', 'bookmark')}
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <select id="home-series-select" class="app-input py-1.5 px-2.5 w-32 text-xs font-semibold" title="Filter Status Seri">
              <option value="all" ${this.seriesFilter === 'all' ? 'selected' : ''}>Semua Seri</option>
              <option value="On-Going" ${this.seriesFilter === 'On-Going' ? 'selected' : ''}>On-Going</option>
              <option value="Tamat" ${this.seriesFilter === 'Tamat' ? 'selected' : ''}>Tamat</option>
              <option value="Hiatus" ${this.seriesFilter === 'Hiatus' ? 'selected' : ''}>Hiatus</option>
            </select>
            <select id="home-status-select" class="app-input py-1.5 px-2.5 w-32 text-xs font-semibold" title="Filter Status Terbit">
              <option value="all" ${this.statusFilter === 'all' ? 'selected' : ''}>Semua Status</option>
              <option value="published" ${this.statusFilter === 'published' ? 'selected' : ''}>Sudah Terbit</option>
              <option value="draft" ${this.statusFilter === 'draft' ? 'selected' : ''}>Draf Pribadi</option>
            </select>
            <select id="home-sort-select" class="app-input py-1.5 px-3 w-44 text-xs font-semibold">
              <option value="newest" ${this.sort === 'newest' ? 'selected' : ''}>Terbaru</option>
              <option value="trending" ${this.sort === 'trending' ? 'selected' : ''}>Top Trending</option>
              <option value="popular" ${this.sort === 'popular' ? 'selected' : ''}>Terpopuler (Like)</option>
              <option value="views" ${this.sort === 'views' ? 'selected' : ''}>Terbanyak Dibaca</option>
              <option value="rating" ${this.sort === 'rating' ? 'selected' : ''}>Rating Tertinggi</option>
              <option value="pages" ${this.sort === 'pages' ? 'selected' : ''}>Halaman Terbanyak</option>
            </select>
          </div>
        </div>

        <!-- Books Grid -->
        ${filtered.length === 0 ? `
          <div class="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-3">
            <div class="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 mx-auto grid place-items-center text-slate-400">
              <i data-lucide="book-x" class="w-6 h-6"></i>
            </div>
            <h2 class="text-base font-bold">Belum ada karya di kategori ini</h2>
            <p class="text-sm text-slate-500">Mulai buat buku pertama Anda atau ubah filter pencarian.</p>
            <button type="button" id="empty-create-btn" class="btn-primary">
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>Buat Buku Baru</span>
            </button>
          </div>
        ` : `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            ${filtered.map(book => this.renderBookCard(book)).join('')}
          </div>
        `}
      </div>
    `;

    refreshIcons(container);
    this.bindEvents(container, app);
  },

  renderFilterPill(key, label, icon) {
    const active = this.filter === key;
    return `
      <button type="button" data-filter-key="${key}" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
        active
          ? 'bg-blue-600 text-white shadow-sm'
          : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
      }">
        <i data-lucide="${icon}" class="w-3.5 h-3.5"></i>
        <span>${label}</span>
      </button>
    `;
  },

  renderBookCard(book) {
    const iconName = categoryIconName(book.category);
    const coverStyle = book.coverImage
      ? `background-image: url('${book.coverImage}'); background-size: cover; background-position: center;`
      : `background: ${book.coverGradient};`;

    return `
      <article class="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col">
        <!-- Cover Preview -->
        <div class="relative h-48 p-4 flex flex-col justify-between text-white" style="${coverStyle}">
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-slate-950/30"></div>
          <div class="relative z-10 flex items-center justify-between gap-2">
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-black/45 backdrop-blur-sm text-[11px] font-semibold">
              <i data-lucide="${iconName}" class="w-3 h-3"></i>
              <span>${escapeHtml(book.category)}</span>
            </span>
            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
              book.published ? 'bg-emerald-500/90 text-white' : 'bg-amber-500/90 text-white'
            }">
              ${book.published ? 'Terbit' : 'Draf'}
            </span>
          </div>
          <div class="relative z-10">
            <p class="text-[11px] uppercase tracking-wider text-slate-200/90 font-semibold">${escapeHtml(book.genre)}</p>
            <h3 class="text-base font-bold leading-snug line-clamp-2">${escapeHtml(book.title)}</h3>
            <p class="text-xs text-slate-200 mt-0.5">Oleh ${escapeHtml(book.author)}</p>
          </div>
        </div>

        <!-- Card Body -->
        <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
          <p class="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            ${escapeHtml(book.synopsis || 'Belum ada sinopsis.')}
          </p>

          <div class="space-y-3">
            ${(book.tags && book.tags.length) ? `
              <div class="flex flex-wrap gap-1">
                ${book.tags.slice(0, 3).map(t => `<span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500">#${escapeHtml(t)}</span>`).join('')}
              </div>
            ` : ''}
            <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span class="inline-flex items-center gap-1">
                <i data-lucide="files" class="w-3.5 h-3.5"></i>
                <span>${book.pages.length} Hal</span>
                <span>•</span>
                <span class="text-amber-500 inline-flex items-center gap-0.5"><i data-lucide="star" class="w-3 h-3 fill-amber-400"></i>${book.ratingCount ? (book.ratingSum / book.ratingCount).toFixed(1) : '5.0'}</span>
              </span>
              <div class="flex items-center gap-3">
                <button type="button" class="inline-flex items-center gap-1 hover:text-blue-600 transition-colors cursor-pointer btn-card-follow" data-author="${escapeHtml(book.author)}" title="Ikuti Penulis">
                  <i data-lucide="user-plus" class="w-3.5 h-3.5 ${(Store.userProfile.following || []).includes(book.author) ? 'text-blue-600' : ''}"></i>
                </button>
                <button type="button" class="inline-flex items-center gap-1 hover:text-rose-600 transition-colors cursor-pointer btn-card-like" data-book-id="${book.id}" title="Sukai karya">
                  <i data-lucide="heart" class="w-3.5 h-3.5 ${book.likedByMe ? 'fill-rose-500 text-rose-500' : ''}"></i>
                  <span>${book.likes || 0}</span>
                </button>
                <button type="button" class="inline-flex items-center gap-1 hover:text-blue-600 transition-colors cursor-pointer btn-card-bookmark" data-book-id="${book.id}" title="Simpan ke daftar baca">
                  <i data-lucide="bookmark" class="w-3.5 h-3.5 ${book.bookmarked ? 'fill-blue-600 text-blue-600' : ''}"></i>
                </button>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <button type="button" class="btn-primary flex-1 justify-center py-2 text-xs btn-card-read" data-book-id="${book.id}">
                <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
                <span>Baca 3D</span>
              </button>
              ${Store.isBookOwner(book, window.__currentUser || null) ? `
                <button type="button" class="btn-secondary py-2 px-3 text-xs btn-card-edit" data-book-id="${book.id}" title="Edit di Studio (Khusus Publisher)">
                  <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                  <span>Edit</span>
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      </article>
    `;
  },

  getFilteredBooks(books) {
    const q = this.searchQuery.trim().toLowerCase();
    let list = books.filter(b => {
      if (this.filter === 'mine' && !b.isMine) return false;
      if (this.filter === 'bookmarks' && !b.bookmarked) return false;
      if (['Novel', 'Light Novel', 'Manga', 'Cerpen'].includes(this.filter) && b.category !== this.filter) return false;
      if (this.statusFilter === 'published' && !b.published) return false;
      if (this.statusFilter === 'draft' && b.published) return false;
      if (this.seriesFilter !== 'all' && (b.status || 'On-Going') !== this.seriesFilter) return false;
      if (!this.filter || this.filter === 'all') {
        // Show published community books + user's own drafts
        if (!b.published && !b.isMine) return false;
      }
      if (q) {
        const hay = `${b.title} ${b.author} ${b.genre} ${b.category} ${b.synopsis}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (this.sort === 'trending') {
      const score = (x) => (x.views || 0) + (x.likes || 0) * 5 + (x.ratingCount ? (x.ratingSum / x.ratingCount) * 10 : 0);
      list.sort((a, b) => score(b) - score(a));
    } else if (this.sort === 'popular') {
      list.sort((a, b) => (b.likes || 0) - (a.likes || 0));
    } else if (this.sort === 'views') {
      list.sort((a, b) => (b.views || 0) - (a.views || 0));
    } else if (this.sort === 'rating') {
      const avg = (x) => x.ratingCount ? x.ratingSum / x.ratingCount : 0;
      list.sort((a, b) => avg(b) - avg(a));
    } else if (this.sort === 'pages') {
      list.sort((a, b) => (b.pages?.length || 0) - (a.pages?.length || 0));
    } else {
      list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    }
    return list;
  },

  bindEvents(container, app) {
    container.querySelector('#home-btn-create')?.addEventListener('click', () => app.openCreateModal());
    container.querySelector('#empty-create-btn')?.addEventListener('click', () => app.openCreateModal());
    container.querySelector('#home-btn-welcome')?.addEventListener('click', () => app.navigate('welcome'));
    container.querySelector('#home-btn-features')?.addEventListener('click', () => app.openFeaturesModal());
    container.querySelector('#home-btn-login')?.addEventListener('click', () => app.openDialog('modal-login-required'));
    container.querySelector('#home-btn-become-writer')?.addEventListener('click', () => app.openRoleModal(true));

    container.querySelector('#home-series-select')?.addEventListener('change', (e) => {
      this.seriesFilter = e.target.value;
      this.render(container, app);
    });

    container.querySelectorAll('[data-filter-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.filter = btn.dataset.filterKey;
        this.render(container, app);
      });
    });

    container.querySelector('#home-status-select')?.addEventListener('change', (e) => {
      this.statusFilter = e.target.value;
      this.render(container, app);
    });

    container.querySelector('#home-sort-select')?.addEventListener('change', (e) => {
      this.sort = e.target.value;
      this.render(container, app);
    });

    container.querySelectorAll('.btn-card-read').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.setActiveBook(btn.dataset.bookId);
        const book = Store.getActiveBook();
        if (book) {
          book.views = (book.views || 0) + 1;
          Store.save();
          updateBookEngagementInCloud(book);
        }
        app.updateActiveBookPill();
        app.navigate('reader');
      });
    });

    container.querySelectorAll('.btn-card-edit').forEach(btn => {
      btn.addEventListener('click', () => {
        Store.setActiveBook(btn.dataset.bookId);
        app.updateActiveBookPill();
        app.navigate('editor');
      });
    });

    container.querySelectorAll('.btn-card-follow').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!app.requireAuth('Masuk dengan Google untuk mengikuti penulis favorit Anda.')) return;
        const author = btn.dataset.author;
        const list = Store.userProfile.following || [];
        if (list.includes(author)) {
          Store.userProfile.following = list.filter(a => a !== author);
          app.toast(`Berhenti mengikuti ${author}`);
        } else {
          list.push(author);
          Store.userProfile.following = list;
          Store.addXP(5, `Mengikuti penulis ${author}`);
          app.toast(`Sekarang mengikuti ${author} (+5 XP)`);
        }
        Store.saveProfile();
        this.render(container, app);
      });
    });

    container.querySelectorAll('.btn-card-like').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!app.requireAuth('Masuk dengan Google untuk menyukai karya.')) return;
        const b = Store.books.find(x => x.id === btn.dataset.bookId);
        if (!b) return;
        b.likedByMe = !b.likedByMe;
        b.likes = Math.max(0, (b.likes || 0) + (b.likedByMe ? 1 : -1));
        Store.save();
        this.render(container, app);
        await updateBookEngagementInCloud(b);
      });
    });

    container.querySelectorAll('.btn-card-bookmark').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!app.requireAuth('Masuk dengan Google untuk menyimpan buku ke daftar baca.')) return;
        const b = Store.books.find(x => x.id === btn.dataset.bookId);
        if (!b) return;
        b.bookmarked = !b.bookmarked;
        Store.save();
        app.toast(b.bookmarked ? 'Disimpan ke daftar baca' : 'Dihapus dari tersimpan');
        this.render(container, app);
      });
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

