// js/store.js — State Management, Book Templates, Sample Library & Sanitization

const STORAGE_KEY = 'kertasloka_library_v1';
const SETTINGS_KEY = 'kertasloka_settings_v1';
const ACTIVE_BOOK_KEY = 'kertasloka_active_book_v1';
const ACTIVE_PAGE_KEY = 'kertasloka_active_page_v1';
const GUEST_READ_KEY = 'kertasloka_guest_reads_v1';
const USER_PROFILE_KEY = 'kertasloka_user_profile_v1';

export const FONT_OPTIONS = [
  { id: 'Crimson Pro', label: 'Crimson Pro (Novel Klasik)', css: "'Crimson Pro', Georgia, serif" },
  { id: 'Lora', label: 'Lora (Sastra Modern)', css: "'Lora', Georgia, serif" },
  { id: 'Merriweather', label: 'Merriweather (Nyaman Dibaca)', css: "'Merriweather', Georgia, serif" },
  { id: 'EB Garamond', label: 'EB Garamond (Buku Cetak)', css: "'EB Garamond', Georgia, serif" },
  { id: 'Playfair Display', label: 'Playfair Display (Elegan)', css: "'Playfair Display', Georgia, serif" },
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Bersih)', css: "'Plus Jakarta Sans', sans-serif" },
  { id: 'Inter', label: 'Inter (Minimalis)', css: "'Inter', sans-serif" },
  { id: 'Poppins', label: 'Poppins (Bulat Modern)', css: "'Poppins', sans-serif" },
  { id: 'JetBrains Mono', label: 'JetBrains Mono (Mesin Tik)', css: "'JetBrains Mono', monospace" },
  { id: 'Caveat', label: 'Caveat (Tulisan Tangan)', css: "'Caveat', cursive" },
  { id: 'Dancing Script', label: 'Dancing Script (Kaligrafi)', css: "'Dancing Script', cursive" },
  { id: 'Bangers', label: 'Bangers (Judul Komik/Manga)', css: "'Bangers', cursive" },
  { id: 'Comic Neue', label: 'Comic Neue (Dialog Komik)', css: "'Comic Neue', cursive" }
];

export const PAPER_BG_OPTIONS = [
  { id: 'white', label: 'Putih Bersih', className: 'paper-bg-white', preview: '#ffffff' },
  { id: 'sepia', label: 'Krem Sepia', className: 'paper-bg-sepia', preview: '#fbf5e6' },
  { id: 'black', label: 'Hitam Malam', className: 'paper-bg-black', preview: '#12151c' },
  { id: 'stars', label: 'Animasi Bintang', className: 'paper-bg-stars', preview: '#1e1b4b', animated: true },
  { id: 'sakura', label: 'Animasi Sakura', className: 'paper-bg-sakura', preview: '#ffe4e6', animated: true },
  { id: 'bubbles', label: 'Animasi Gelembung', className: 'paper-bg-bubbles', preview: '#e0f2fe', animated: true }
];

export const COVER_GRADIENTS = [
  { id: 'ocean', label: 'Biru Samudra', css: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)' },
  { id: 'emerald', label: 'Zamrud Hutan', css: 'linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)' },
  { id: 'sunset', label: 'Senja Jingga', css: 'linear-gradient(135deg, #7c2d12 0%, #ea580c 100%)' },
  { id: 'noir', label: 'Hitam Monokrom', css: 'linear-gradient(135deg, #18181b 0%, #3f3f46 100%)' },
  { id: 'violet', label: 'Ungu Malam', css: 'linear-gradient(135deg, #4c1d95 0%, #8b5cf6 100%)' },
  { id: 'gold', label: 'Emas Klasik', css: 'linear-gradient(135deg, #78350f 0%, #d97706 100%)' }
];

export const PAPER_LINE_OPTIONS = [
  { id: 'blank', label: 'Polos', className: '' },
  { id: 'lined', label: 'Bergaris Buku', className: 'paper-lines-lined' },
  { id: 'grid', label: 'Kotak-Kotak', className: 'paper-lines-grid' },
  { id: 'dot', label: 'Titik-Titik', className: 'paper-lines-dot' },
  { id: 'manga', label: 'Bingkai Manga', className: 'paper-lines-manga' }
];

export const FEATURES_CATALOG = [
  {
    group: '1. Halaman Utama & Komunitas (Webtoon-Style)',
    items: [
      'Katalog karya komunitas terbit (Novel, Light Novel, Manga, Cerpen)',
      'Filter format karya secara real-time',
      'Pencarian judul, penulis, dan genre secara instan',
      'Pengurutan berdasarkan Terbaru, Populer (Like), & Terbanyak Dibaca',
      'Kartu buku interaktif dengan pratinjau sampul dan jumlah halaman',
      'Sistem Like / Apresiasi karya pembaca',
      'Sistem Bookmark / Simpan ke daftar baca pribadi',
      'Komentar pembaca per buku di Mode Baca',
      'Status Publikasi: Draf Pribadi vs Terbit ke Komunitas',
      'Info statistik platform & direktori fitur interaktif'
    ]
  },
  {
    group: '2. Halaman Kedua (Welcome Studio Beranimasi)',
    items: [
      'Animasi masuk bertahap (staggered entrance) yang halus',
      'Ilustrasi buku mengambang dengan efek pulse ring',
      'Tombol Putar Ulang Animasi & hormati preferensi reduced-motion',
      'Tombol utama "+ Buat Buku" dengan dialog pembuatan cepat',
      'Kartu Mulai Cepat berdasarkan format (Novel, Manga, Light Novel, Cerpen)',
      'Daftar draf terakhir untuk langsung melanjutkan menulis'
    ]
  },
  {
    group: '3. Struktur & Template Buku Otomatis',
    items: [
      'Template Sampul Depan (Cover Book) otomatis',
      'Template Halaman Pembukaan dengan penomoran Romawi (I, II, III, IV, V, VI, VII)',
      'Halaman I: Judul Dalam & Edisi Karya',
      'Halaman II: Persembahan & Kutipan Epigraf',
      'Halaman III: Kata Pengantar Penulis',
      'Halaman IV: Daftar Isi Otomatis',
      'Halaman V–VII: Prolog, Catatan Dunia/Karakter, & Pengantar Visual',
      'Halaman Isi Bab dengan penomoran Angka Arab (1, 2, 3, ...)',
      'Halaman Paling Belakang (Kolofon): Profil Penulis, Ilustrator, Editor, & Kontributor',
      'Tambah halaman bebas tanpa batas jumlah halaman',
      'Duplikat halaman, hapus halaman, & geser urutan halaman (Naik/Turun)'
    ]
  },
  {
    group: '4. Editor Penulisan & Desain Kertas',
    items: [
      '13 Pilihan Font (Serif Novel, Sans Modern, Mesin Tik, Tulisan Tangan, Komik)',
      'Pengaturan Ukuran Font (12px–32px) dengan tombol A- / A+',
      'Pengaturan Tinggi Baris (Line Height) & Perataan Teks (Kiri/Tengah/Kanan/Rata)',
      'Format Teks Kaya: Tebal, Miring, Garis Bawah, Coret, Kutipan, Subjudul',
      'Efek Huruf Awal Besar (Drop Cap) ala novel cetak',
      'Pilihan Garis Kertas: Polos, Bergaris Buku, Kotak-Kotak, Titik-Titik, Bingkai Manga',
      'Pilihan Latar Kertas: Putih, Hitam Malam, Krem Sepia',
      'Latar Animasi Lucu Kecil: Bintang Berkelip, Kelopak Sakura, & Gelembung Lembut',
      'Tombol Jeda/Putar Animasi Latar (Aksesibilitas WCAG)',
      'Upload Gambar Cover Book (Drag & Drop / File Picker)',
      'Generator warna/gradien Cover otomatis jika belum upload gambar',
      'Sisipkan gambar ilustrasi ke dalam halaman buku (upload gambar lokal)',
      'Kanvas Gambar Sketsa / Panel Manga bawaan langsung di halaman',
      'Alat Kuas (Brush) dengan pilihan warna & ketebalan garis',
      'Alat Eraser (Penghapus) kanvas gambar + Eraser format/bersihkan teks',
      'Pencarian & Ganti Kata (Find & Replace) di halaman aktif',
      'Penghitung jumlah kata, jumlah karakter, & estimasi waktu baca',
      'Mode Fokus (Zen Mode) menyembunyikan sidebar & topbar',
      'Simpan Otomatis (Auto-save) ke penyimpanan lokal + indikator status'
    ]
  },
  {
    group: '5. Mode Baca 3D Realistis (Seperti Buku Fisik)',
    items: [
      'Tampilan Spread 2 Halaman (Kiri & Kanan seperti buku terbuka)',
      'Animasi membalik kertas 3D realistis (rotateY, spine shadow, lipatan kertas)',
      'Klik sudut lipatan kertas (kiri/kanan) untuk membalik halaman',
      'Navigasi tombol & pintasan keyboard Panah Kiri / Panah Kanan',
      'Slider lompat halaman cepat & Daftar Isi interaktif',
      'Ubah tema kertas & ukuran font langsung saat membaca',
      'Efek suara gemerisik kertas opsional (Web Audio API tanpa file eksternal)',
      'Mode Layar Penuh (Fullscreen) untuk pengalaman baca imersif'
    ]
  },
  {
    group: '6. Navigasi, Analitik & Utilitas Sistem',
    items: [
      'Sidebar kiri bergaya dashboard modern dengan sub-menu lipat (accordion)',
      'Nol emoji di seluruh antarmuka — menggunakan ikon vektor Lucide',
      'Tema UI Sistem / Terang / Gelap dengan pencegahan FOUC',
      'Statistik Menulis: total kata, total buku, & progres target harian',
      'Ekspor buku ke HTML siap cetak (.html)',
      'Ekspor naskah ke Teks Polos (.txt)',
      'Cadangkan & Impor buku format JSON (.json)',
      'Pintasan keyboard (Ctrl+S, Ctrl+Shift+N, Panah, Esc)',
      'Sanitasi HTML aman untuk konten buatan pengguna'
    ]
  },
  {
    group: '7. Tambahan Fitur Lanjutan (30 Fitur Baru)',
    items: [
      'Pemilih warna Drop Cap kustom (tidak harus biru)',
      'Pemilih warna teks (Text Color Picker) di editor',
      'Pemilih warna stabilo / highlight teks di editor',
      'Pengaturan spasi antar huruf (Letter Spacing)',
      'Toggle indentasi awal paragraf otomatis ala novel cetak',
      'Tombol sisip Kutipan (Blockquote) di toolbar editor',
      'Tombol sisip Daftar Poin (Bullet List) & Daftar Angka',
      'Tombol sisip Garis Pemisah Adegan (Scene Divider)',
      'Tombol Undo & Redo ketikan langsung di toolbar',
      'Catatan Pinggir Penulis (Author Note) rahasia per halaman',
      'Estimasi waktu baca per halaman & total buku',
      'Pencarian & filter halaman di daftar halaman editor',
      'Alat Garis Lurus di kanvas gambar manga/ilustrasi',
      'Alat Kotak Panel (Rectangle) di kanvas gambar',
      'Alat Lingkaran / Balon Dialog di kanvas gambar',
      'Undo goresan terakhir di kanvas gambar',
      'Unduh hasil kanvas gambar ke file PNG (.png)',
      '6 Preset warna gradien Cover Book siap pilih',
      'Putar Otomatis Halaman (Auto-Flip Timer) di Mode Baca 3D',
      'Kontrol Zoom / Skala Buku (85%, 100%, 115%) di Mode Baca',
      'Toggle Tampilan 1 Halaman vs 2 Halaman Spread di desktop',
      'Salin ringkasan & bagikan tautan buku ke clipboard',
      'Duplikat / Remix buku komunitas ke Draf Saya',
      'Filter status terbit (Semua / Terbit / Draf) di Beranda',
      'Cetak buku langsung atau simpan sebagai PDF (Print)',
      'Generator Nama Karakter & Judul Cerita Acak',
      'Pengatur Waktu Fokus Menulis (Pomodoro 25 Menit)',
      'Indikator progres kata harian di bilah atas',
      'Hapus buku permanen dengan konfirmasi aman',
      'Ekspor & Impor seluruh perpustakaan sekaligus (.JSON)'
    ]
  },
  {
    group: '8. Fitur Pro, Dunia Cerita & Pengalaman Baca (30 Fitur Terbaru)',
    items: [
      'Alat Stempel Balon Dialog Manga di kanvas gambar',
      'Alat Isi Warna Latar (Fill) di kanvas gambar',
      'Alat Sisip Teks langsung ke kanvas gambar',
      'Toggle Kisi-Kisi Bantu 3x3 (Grid Overlay) di kanvas gambar',
      'Pengaturan Margin / Lebar Konten Kertas (Rapat, Standar, Lebar)',
      'Tombol Ubah Kapitalisasi Teks (BESAR / kecil / Judul)',
      'Sisip Cap Tanggal & Waktu otomatis ke naskah',
      'Sisip Ornamen Pemisah Bab Estetik ke naskah',
      'Kunci Halaman (Lock Page) agar tidak teredit atau terhapus',
      'Toggle Tampilkan / Sembunyikan Nomor Halaman di kertas',
      'Ekspor naskah buku ke format Markdown (.MD)',
      'Pindah cepat halaman ke Posisi Awal atau Akhir',
      'Pengaturan Kecerahan Kertas Baca (Brightness 60%–110%)',
      'Pengaturan Kecepatan Animasi Balik Halaman (Cepat, Normal, Lambat)',
      'Penanda Halaman Terakhir Dibaca & tombol Lanjut Baca',
      'Indikator Progres Membaca (%) di Mode Baca 3D',
      'Hapus komentar pembaca di Mode Baca',
      'Tombol Mode Baca Malam Cepat (Terang <-> Malam)',
      'Pratinjau Sampul Belakang Fisik di akhir buku',
      'Navigasi Sentuh / Geser (Swipe Kiri/Kanan) di Mode Baca 3D',
      'Manajer Profil Karakter / Tokoh per buku (Tab Tokoh & Dunia)',
      'Catatan Lokasi & Worldbuilding per buku (Tab Tokoh & Dunia)',
      'Generator Ide Plot & Konflik Cerita Acak',
      'Tag / Kata Kunci kustom per buku',
      'Status Seri Karya (On-Going / Tamat / Hiatus)',
      'Rating Bintang Pembaca (1–5 Bintang) & rata-rata skor',
      'Urutkan katalog berdasarkan Rating Tertinggi & Jumlah Halaman',
      'Penghitung Kata Sesi Menulis (Session Word Counter)',
      'Suara Hujan Lembut Ambient (Web Audio API tanpa file luar)',
      'Grafik Distribusi Format Karya di modal Statistik'
    ]
  },
  {
    group: '9. Akun, Peran Penulis/Pembaca & Gamifikasi (18 Fitur)',
    items: [
      'Pembatasan baca tamu (1x baca gratis sebelum wajib login Google)',
      'Modal wajib login Google dengan penjelasan manfaat akun',
      'Pilihan peran akun setelah login (Pembaca, Penulis, atau Keduanya)',
      'Formulir pendaftaran resmi sebagai Penulis (Nama Pena, Bio, Spesialisasi)',
      'Modal Profil Pengguna & Kartu Nama Penulis',
      'Upgrade peran dari Pembaca menjadi Penulis & Pembaca kapan saja',
      'Sistem Ikuti Penulis (Follow Author) & jumlah pengikut',
      'Lencana Penulis Terverifikasi & Pembaca Aktif',
      'Riwayat buku yang pernah dibaca (Reading History)',
      'Log notifikasi aktivitas akun (login, pencapaian, terbit)',
      'Sistem Poin XP Penulis & Pembaca',
      'Level pengguna (Pemula, Penjelajah, Pujangga, Maestro)',
      'Target baca mingguan (jumlah buku)',
      'Pelacak Streak menulis harian',
      '6 Lencana Pencapaian (Achievements) otomatis',
      'Tantangan Menulis Cepat (Sprint 5 Menit — 100 Kata)',
      'Peringkat Karya Populer (Top Trending) di Beranda',
      'Kutipan motivasi menulis harian di Welcome Studio'
    ]
  },
  {
    group: '10. Editor Lanjutan, TTS Pembaca & Utilitas (22 Fitur)',
    items: [
      'Kamus sinonim & kata sambung sastra Indonesia di alat penulis',
      'Penghitung kepadatan paragraf & rata-rata panjang kalimat',
      'Template adegan cepat (Konflik, Aksi, Monolog Batin, Latar)',
      'Efek suara mesin tik (Typewriter Sound) opsional saat mengetik',
      'Efek kertas tua / vintage overlay di editor & reader',
      'Pengaturan warna tinta kustom per buku',
      'Pratinjau cepat 1 klik tanpa meninggalkan halaman editor',
      'Sisip catatan kaki (Footnote) otomatis di naskah',
      'Penanda status revisi per halaman (Draf / Revisi / Final)',
      'Alat kanvas Spray / Efek Bintang untuk ilustrasi fantasi',
      'Alat kanvas Flip Horizontal (balik cermin gambar)',
      'Alat kanvas Filter Hitam-Putih Manga (Monochrome)',
      'Fitur Text-to-Speech (Bacakan Halaman dengan Suara Bahasa Indonesia)',
      'Pengatur kecepatan suara pembaca (0.8x, 1.0x, 1.25x)',
      'Simpan sorotan / kutipan favorit pembaca (Saved Highlights)',
      'Mode baca fokus tanpa gangguan (Sembunyikan Kontrol)',
      'Tombol lompat ke halaman acak (Surprise Me)',
      'Pengingat istirahat mata (20-20-20 Eye Care Reminder)',
      'Pintasan Ctrl + K fokus langsung ke kotak pencarian',
      'Filter katalog berdasarkan Status Seri (On-Going / Tamat / Hiatus)',
      'Ekspor kartu profil & pencapaian penulis ke teks',
      'Pemeriksa Kesehatan Naskah (Manuscript Checker)'
    ]
  }
];

export function sanitizeHtml(html) {
  if (!html) return '';
  // Use native Sanitizer / Document.parseHTML when available
  if (typeof Document !== 'undefined' && typeof Document.parseHTML === 'function') {
    try {
      const doc = Document.parseHTML(html);
      return doc.body.innerHTML;
    } catch (_) {}
  }
  // Safe DOMParser fallback stripping scripts & event attributes
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(html), 'text/html');
  const blockedTags = ['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta'];
  blockedTags.forEach(tag => {
    doc.querySelectorAll(tag).forEach(el => el.remove());
  });
  doc.querySelectorAll('*').forEach(el => {
    [...el.attributes].forEach(attr => {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on') || (name === 'href' && val.startsWith('javascript:')) || (name === 'src' && val.startsWith('javascript:'))) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
}

export function createDefaultBookTemplate({
  title = 'Judul Buku Baru',
  author = 'Penulis',
  category = 'Novel',
  genre = 'Fantasi',
  synopsis = 'Sebuah kisah baru yang siap ditulis.'
} = {}) {
  const id = 'book_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const now = new Date().toISOString();

  const isManga = category === 'Manga';
  const isLightNovel = category === 'Light Novel';
  const isCerpen = category === 'Cerpen';
  const defaultFont = isManga ? 'Comic Neue' : 'Crimson Pro';
  const defaultLines = isManga ? 'manga' : 'lined';

  const frontPages = isCerpen
    ? [
        {
          id: 'p_1',
          label: 'I',
          type: 'front',
          layout: 'text',
          title: 'Halaman Judul Dalam',
          content: `<div style="text-align:center; padding-top:40px;"><p style="letter-spacing:0.2em; font-size:12px; text-transform:uppercase; opacity:0.65;">${escapeText(category)} • ${escapeText(genre)}</p><h2 style="font-size:28px; font-weight:700; margin:16px 0 8px;">${escapeText(title)}</h2><p style="font-style:italic; opacity:0.8;">Karya ${escapeText(author)}</p></div>`,
          image: '',
          drawing: ''
        }
      ]
    : [
        {
          id: 'p_1',
          label: 'I',
          type: 'front',
          layout: 'text',
          title: 'Halaman Judul Dalam',
          content: `<div style="text-align:center; padding-top:40px;"><p style="letter-spacing:0.2em; font-size:12px; text-transform:uppercase; opacity:0.65;">${escapeText(category)} • ${escapeText(genre)}</p><h2 style="font-size:28px; font-weight:700; margin:16px 0 8px;">${escapeText(title)}</h2><p style="font-style:italic; opacity:0.8;">Karya ${escapeText(author)}</p></div>`,
          image: '',
          drawing: ''
        },
        {
          id: 'p_2',
          label: 'II',
          type: 'front',
          layout: 'text',
          title: 'Persembahan & Epigraf',
          content: `<div style="text-align:center; padding-top:64px; font-style:italic;"><p>"Setiap halaman kosong adalah dunia yang menunggu untuk diucapkan."</p><p style="margin-top:24px; font-size:13px; opacity:0.7;">Dipersembahkan untuk para pemimpi dan pembaca setia.</p></div>`,
          image: '',
          drawing: ''
        },
        {
          id: 'p_3',
          label: 'III',
          type: 'front',
          layout: 'text',
          title: 'Kata Pengantar',
          content: `<p>Selamat datang di lembar pembuka <b>${escapeText(title)}</b>. Karya ini ditulis sebagai ruang imajinasi yang memadukan kata, suasana, dan visual.</p>`,
          image: '',
          drawing: ''
        },
        {
          id: 'p_4',
          label: 'IV',
          type: 'front',
          layout: 'text',
          title: 'Daftar Isi',
          content: `<p><b>Bagian Awal</b></p><p>I. Halaman Judul Dalam<br>II. Persembahan &amp; Epigraf<br>III. Kata Pengantar<br>V. Prolog<br>VI. Catatan Dunia &amp; Tokoh<br>VII. Pengantar Visual</p><p style="margin-top:12px;"><b>Bagian Utama</b></p><p>1. Bab 1 — Awal Perjalanan<br>2. Bab 2 — Pertemuan Tak Terduga</p>`,
          image: '',
          drawing: ''
        },
        {
          id: 'p_5',
          label: 'V',
          type: 'front',
          layout: 'text',
          title: 'Prolog',
          content: `<p>Malam itu angin bertiup pelan melewati jendela perpustakaan tua. Di atas meja kayu, sebuah buku bersampul biru masih terbuka di halaman pertama.</p>`,
          image: '',
          drawing: ''
        },
        {
          id: 'p_6',
          label: 'VI',
          type: 'front',
          layout: 'text',
          title: 'Catatan Dunia & Tokoh',
          content: `<p><b>Tokoh Utama:</b> Tuliskan nama dan sifat karakter utama Anda di sini.</p><p><b>Latar Tempat:</b> Deskripsikan kota, akademi, atau dunia fantasi tempat cerita berlangsung.</p>`,
          image: '',
          drawing: ''
        },
        {
          id: 'p_7',
          label: 'VII',
          type: 'front',
          layout: isLightNovel ? 'illustration' : 'text',
          title: isLightNovel ? 'Ilustrasi Pembuka (Full Page)' : 'Pengantar Visual',
          content: isLightNovel ? '<p>Halaman ilustrasi penuh khas Light Novel.</p>' : `<p>Gunakan tab <i>Kanvas Gambar &amp; Eraser</i> atau tombol <i>Sisipkan Gambar</i> untuk menambahkan ilustrasi pembuka.</p>`,
          image: isLightNovel ? createSampleMangaDrawing() : '',
          drawing: ''
        }
      ];

  const mainPages = isManga
    ? [
        {
          id: 'p_8',
          label: '1',
          type: 'chapter',
          layout: 'manga-full',
          title: 'Halaman Panel 1',
          content: '<p>Panel komik penuh — gunakan Kanvas Gambar atau Sisipkan Gambar.</p>',
          image: createSampleMangaDrawing(),
          drawing: ''
        },
        {
          id: 'p_9',
          label: '2',
          type: 'chapter',
          layout: 'manga-full',
          title: 'Halaman Panel 2',
          content: '<p>Panel lanjutan cerita manga.</p>',
          image: '',
          drawing: ''
        }
      ]
    : isLightNovel
    ? [
        {
          id: 'p_8',
          label: '1',
          type: 'chapter',
          layout: 'text',
          title: 'Bab 1 — Awal Perjalanan (Teks)',
          content: `<p>Matahari pagi baru saja menyentuh atap-atap genteng kota ketika langkah kaki pertama dimulai. Di halaman sebelah kanan, pembaca akan melihat ilustrasi penuh adegan ini layaknya Light Novel cetak.</p>`,
          image: '',
          drawing: ''
        },
        {
          id: 'p_9',
          label: '2',
          type: 'chapter',
          layout: 'illustration',
          title: 'Bab 1 — Ilustrasi Adegan (1 Halaman Penuh)',
          content: '<p>Ilustrasi 1 halaman penuh untuk Bab 1.</p>',
          image: createSampleMangaDrawing(),
          drawing: ''
        }
      ]
    : [
        {
          id: 'p_8',
          label: '1',
          type: 'chapter',
          layout: 'text',
          title: isCerpen ? 'Cerita Utama' : 'Bab 1 — Awal Perjalanan',
          content: `<p>Matahari pagi baru saja menyentuh atap-atap genteng kota ketika langkah kaki pertama dimulai. Tidak ada yang menyangka bahwa keputusan sederhana hari ini akan mengubah segalanya.</p><p>Klik di area ini untuk mulai mengetik cerita Anda sendiri.</p>`,
          image: '',
          drawing: ''
        },
        {
          id: 'p_9',
          label: '2',
          type: 'chapter',
          layout: 'text',
          title: isCerpen ? 'Penutup Cerita' : 'Bab 2 — Pertemuan Tak Terduga',
          content: `<p>Di ujung lorong yang temaram, sebuah bayangan berhenti sejenak. "Kau datang lebih cepat dari dugaanku," ucapnya pelan sambil menutup buku catatan yang dibawanya.</p>`,
          image: '',
          drawing: ''
        }
      ];

  return {
    id,
    title,
    author,
    category,
    genre,
    synopsis,
    coverImage: '',
    coverGradient: pickGradient(category),
    published: false,
    isMine: true,
    likes: 0,
    views: 1,
    bookmarked: false,
    createdAt: now,
    updatedAt: now,
    fontFamily: defaultFont,
    fontSize: 17,
    lineHeight: 1.75,
    paperBg: 'white',
    paperLines: defaultLines,
    dropCap: false,
    dropCapColor: '#2563eb',
    letterSpacing: '0em',
    paragraphIndent: false,
    pagePadding: 'standard',
    showPageNumber: true,
    status: 'On-Going',
    tags: [genre],
    ratingSum: 0,
    ratingCount: 0,
    lastReadSpread: 0,
    characters: [],
    locations: [],
    contributors: {
      writer: author,
      illustrator: isManga ? author : 'Tim Ilustrasi',
      editor: 'Swasunting',
      publisher: 'KertasLoka Indie Press',
      year: new Date().getFullYear().toString(),
      acknowledgment: 'Terima kasih kepada seluruh pembaca yang telah menemani perjalanan cerita ini dari halaman pertama hingga akhir.'
    },
    comments: [],
    pages: [
      ...frontPages,
      ...mainPages,
      {
        id: 'p_back',
        label: 'Belakang',
        type: 'back',
        layout: 'text',
        title: 'Kolofon & Kontributor',
        content: `<p>Terima kasih telah membaca hingga halaman terakhir. Informasi penulis, ilustrator, editor, dan ucapan terima kasih di bawah ini dapat Anda ubah melalui tab <b>Kontributor &amp; Belakang</b>.</p>`,
        image: '',
        drawing: ''
      }
    ]
  };
}

function escapeText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pickGradient(category) {
  switch (category) {
    case 'Novel': return 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)';
    case 'Light Novel': return 'linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)';
    case 'Manga': return 'linear-gradient(135deg, #18181b 0%, #3f3f46 100%)';
    case 'Cerpen': return 'linear-gradient(135deg, #7c2d12 0%, #ea580c 100%)';
    default: return 'linear-gradient(135deg, #1d4ed8 0%, #6366f1 100%)';
  }
}

function createSampleMangaDrawing() {
  // Clean SVG data URI depicting a dramatic manga panel illustration
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 240">
    <rect width="420" height="240" fill="#f8fafc"/>
    <rect x="12" y="12" width="185" height="216" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>
    <rect x="208" y="12" width="200" height="102" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/>
    <rect x="208" y="124" width="200" height="104" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>
    <circle cx="104" cy="95" r="34" fill="#0f172a"/>
    <path d="M55 225 C60 155, 148 155, 155 225 Z" fill="#1e293b"/>
    <path d="M220 95 L395 25 M235 105 L395 55" stroke="#475569" stroke-width="2" stroke-dasharray="6 4"/>
    <ellipse cx="308" cy="176" rx="70" ry="30" fill="#ffffff" stroke="#0f172a" stroke-width="2.5"/>
    <text x="308" y="181" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#0f172a">BABAK BARU DIMULAI!</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function getSeedBooks() {
  const b1 = createDefaultBookTemplate({
    title: 'Kronik Langit Kertas',
    author: 'Raka Pratama',
    category: 'Novel',
    genre: 'Fantasi',
    synopsis: 'Di kota tempat setiap ingatan dicetak menjadi buku, seorang penjilid muda menemukan halaman kosong yang mampu menulis masa depan.'
  });
  b1.id = 'sample_novel_1';
  b1.published = true;
  b1.isMine = false;
  b1.likes = 128;
  b1.views = 1420;
  b1.paperBg = 'sepia';
  b1.comments = [
    { author: 'Nadia S.', text: 'Animasi balik halamannya bikin betah baca sampai bab akhir.', date: '2 hari lalu' }
  ];

  const b2 = createDefaultBookTemplate({
    title: 'Akademi Pedang & Pena',
    author: 'Sora Takahashi',
    category: 'Light Novel',
    genre: 'Aksi',
    synopsis: 'Seorang siswa peringkat terakhir ternyata mewarisi pena sihir yang mampu mengubah naskah menjadi jurus nyata di arena duel.'
  });
  b2.id = 'sample_ln_1';
  b2.published = true;
  b2.isMine = false;
  b2.likes = 94;
  b2.views = 980;
  b2.fontFamily = 'Lora';
  b2.paperBg = 'white';

  const b3 = createDefaultBookTemplate({
    title: 'Bayangan Stasiun Tengah',
    author: 'Kuroda Ken',
    category: 'Manga',
    genre: 'Misteri',
    synopsis: 'Komik misteri hitam-putih tentang kereta terakhir pukul 00:00 yang hanya berhenti bagi mereka yang kehilangan sesuatu.'
  });
  b3.id = 'sample_manga_1';
  b3.published = true;
  b3.isMine = false;
  b3.likes = 215;
  b3.views = 2640;
  b3.paperLines = 'manga';
  if (b3.pages[7]) {
    b3.pages[7].title = 'Episode 1 — Peron Nomor 9';
    b3.pages[7].layout = 'manga-full';
    b3.pages[7].image = createSampleMangaDrawing();
  }

  const b4 = createDefaultBookTemplate({
    title: 'Kopi Hujan di Sudut Jalan',
    author: 'Elena Wijaya',
    category: 'Cerpen',
    genre: 'Romansa',
    synopsis: 'Cerita pendek tentang dua orang asing yang bertukar payung dan catatan kecil di sebuah kedai kopi tua.'
  });
  b4.id = 'sample_cerpen_1';
  b4.published = true;
  b4.isMine = true;
  b4.likes = 67;
  b4.views = 510;
  b4.paperBg = 'sakura';

  return [b1, b2, b3, b4];
}

export const Store = {
  books: [],
  activeBookId: null,
  activePageIndex: 0,
  sessionStartWords: 0,
  guestReads: 0,
  userProfile: {
    role: null, // 'reader' | 'writer' | 'both'
    penName: '',
    bio: '',
    specialty: 'Novel',
    xp: 0,
    streak: 1,
    weeklyReadGoal: 3,
    following: [],
    history: [],
    highlights: [],
    notifications: []
  },
  settings: {
    soundEnabled: false,
    typewriterSound: false,
    eyeCareReminder: false,
    autoSave: true,
    dailyGoal: 1000,
    pausePaperAnimations: false
  },

  init() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.books = parsed;
        } else {
          this.books = getSeedBooks();
        }
      } else {
        this.books = getSeedBooks();
      }
    } catch (_) {
      this.books = getSeedBooks();
    }

    try {
      const sRaw = localStorage.getItem(SETTINGS_KEY);
      if (sRaw) {
        this.settings = { ...this.settings, ...JSON.parse(sRaw) };
      }
      this.guestReads = Number(localStorage.getItem(GUEST_READ_KEY) || 0);
      const pRaw = localStorage.getItem(USER_PROFILE_KEY);
      if (pRaw) {
        this.userProfile = { ...this.userProfile, ...JSON.parse(pRaw) };
      }
    } catch (_) {}

    // Restore activeBookId & activePageIndex from URL params or localStorage
    try {
      const params = new URLSearchParams(window.location.search);
      const urlBook = params.get('book');
      const urlPage = params.get('page');
      const storedBook = localStorage.getItem(ACTIVE_BOOK_KEY);
      const storedPage = localStorage.getItem(ACTIVE_PAGE_KEY);

      this.activeBookId = urlBook || storedBook || (this.books[0]?.id ?? null);
      if (!this.books.some(b => b.id === this.activeBookId) && this.books.length > 0) {
        this.activeBookId = this.books[0].id;
      }
      this.activePageIndex = urlPage !== null ? Math.max(0, Number(urlPage) || 0) : Math.max(0, Number(storedPage) || 0);
    } catch (_) {
      if (!this.activeBookId && this.books.length > 0) {
        this.activeBookId = this.books[0].id;
      }
    }

    this.sessionStartWords = this.books
      .filter(b => b.isMine)
      .reduce((s, b) => s + this.getTotalWords(b), 0);
    this.save();
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.books));
      if (this.activeBookId) localStorage.setItem(ACTIVE_BOOK_KEY, this.activeBookId);
      localStorage.setItem(ACTIVE_PAGE_KEY, String(this.activePageIndex));
    } catch (e) {
      console.warn('Gagal menyimpan ke localStorage (kuota penuh?):', e);
    }
  },

  saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch (_) {}
  },

  getActiveBook() {
    return this.books.find(b => b.id === this.activeBookId) || this.books[0] || null;
  },

  setActiveBook(id) {
    this.activeBookId = id;
    this.activePageIndex = 0;
    try {
      if (id) localStorage.setItem(ACTIVE_BOOK_KEY, id);
      localStorage.setItem(ACTIVE_PAGE_KEY, '0');
    } catch (_) {}
  },

  setActivePage(idx) {
    this.activePageIndex = Math.max(0, Number(idx) || 0);
    try {
      localStorage.setItem(ACTIVE_PAGE_KEY, String(this.activePageIndex));
    } catch (_) {}
  },

  addBook(bookData, user = null) {
    const newBook = createDefaultBookTemplate(bookData);
    if (user?.uid) newBook.ownerUid = user.uid;
    this.books.unshift(newBook);
    this.activeBookId = newBook.id;
    this.activePageIndex = 0;
    this.save();
    return newBook;
  },

  isBookOwner(book, user) {
    if (!book || !user) return false;
    if (book.ownerUid) return book.ownerUid === user.uid;
    return Boolean(book.isMine);
  },

  deleteBook(id) {
    this.books = this.books.filter(b => b.id !== id);
    if (this.activeBookId === id) {
      this.activeBookId = this.books[0]?.id || null;
      this.activePageIndex = 0;
    }
    this.save();
  },

  cloneBookToMine(id, user = null) {
    const src = this.books.find(b => b.id === id);
    if (!src) return null;
    const copy = JSON.parse(JSON.stringify(src));
    copy.id = 'book_' + Date.now();
    copy.title = src.title + ' (Salinan)';
    copy.isMine = true;
    copy.ownerUid = user?.uid || '';
    copy.published = false;
    copy.likes = 0;
    copy.views = 1;
    copy.createdAt = new Date().toISOString();
    copy.updatedAt = copy.createdAt;
    this.books.unshift(copy);
    this.activeBookId = copy.id;
    this.activePageIndex = 0;
    this.save();
    return copy;
  },

  resetDemo() {
    this.books = getSeedBooks();
    this.activeBookId = this.books[0].id;
    this.activePageIndex = 0;
    this.save();
  },

  getTotalWords(book) {
    if (!book) return 0;
    return book.pages.reduce((acc, p) => {
      const text = (p.content || '').replace(/<[^>]+>/g, ' ').trim();
      const words = text ? text.split(/\s+/).length : 0;
      return acc + words;
    }, 0);
  },

  canGuestRead() {
    return this.guestReads < 1;
  },

  recordGuestRead() {
    this.guestReads += 1;
    try { localStorage.setItem(GUEST_READ_KEY, String(this.guestReads)); } catch (_) {}
  },

  canWrite(user) {
    if (!user) return false;
    return this.userProfile.role === 'writer' || this.userProfile.role === 'both';
  },

  saveProfile() {
    try {
      localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(this.userProfile));
    } catch (_) {}
  },

  addXP(amount, reason = '') {
    this.userProfile.xp = (this.userProfile.xp || 0) + amount;
    if (reason) {
      this.userProfile.notifications = this.userProfile.notifications || [];
      this.userProfile.notifications.unshift({
        text: `+${amount} XP: ${reason}`,
        date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      });
      if (this.userProfile.notifications.length > 20) this.userProfile.notifications.pop();
    }
    this.saveProfile();
  },

  getLevelInfo() {
    const xp = this.userProfile.xp || 0;
    if (xp >= 500) return { level: 4, title: 'Maestro Aksara', next: 1000 };
    if (xp >= 250) return { level: 3, title: 'Pujangga', next: 500 };
    if (xp >= 100) return { level: 2, title: 'Penjelajah Kata', next: 250 };
    return { level: 1, title: 'Pemula', next: 100 };
  },

  getAchievements() {
    const myBooks = this.books.filter(b => b.isMine);
    const totalWords = myBooks.reduce((s, b) => s + this.getTotalWords(b), 0);
    const hasDrawing = myBooks.some(b => b.pages.some(p => p.drawing));
    const hasPublished = myBooks.some(b => b.published);
    return [
      { id: 'first_book', title: 'Buku Pertama', desc: 'Membuat minimal 1 buku', unlocked: myBooks.length >= 1 },
      { id: 'word_1k', title: 'Penulis 1000 Kata', desc: 'Menulis total 1.000+ kata', unlocked: totalWords >= 1000 },
      { id: 'artist', title: 'Pelukis Kanvas', desc: 'Menyimpan ilustrasi kanvas', unlocked: hasDrawing },
      { id: 'publisher', title: 'Penerbit Indie', desc: 'Menerbitkan karya ke komunitas', unlocked: hasPublished },
      { id: 'reader', title: 'Pembaca Setia', desc: 'Membaca minimal 2 buku', unlocked: (this.userProfile.history?.length || 0) >= 2 },
      { id: 'collector', title: 'Kolektor Kutipan', desc: 'Menyimpan sorotan atau bookmark', unlocked: (this.userProfile.highlights?.length || 0) >= 1 || this.books.some(b => b.bookmarked) }
    ];
  },

  recordReadHistory(book) {
    if (!book) return;
    this.userProfile.history = (this.userProfile.history || []).filter(h => h.id !== book.id);
    this.userProfile.history.unshift({ id: book.id, title: book.title, author: book.author, date: new Date().toLocaleDateString('id-ID') });
    if (this.userProfile.history.length > 15) this.userProfile.history.pop();
    this.saveProfile();
  }
};

