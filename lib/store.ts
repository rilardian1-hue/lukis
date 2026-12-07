import type {
  AppSettings,
  Book,
  BookCategory,
  BookPage,
  UserProfile,
} from './types';

export const STORAGE_KEYS = {
  LIBRARY: 'kertasloka_library_v2',
  SETTINGS: 'kertasloka_settings_v2',
  ACTIVE_BOOK: 'kertasloka_active_book_v2',
  ACTIVE_PAGE: 'kertasloka_active_page_v2',
  USER_PROFILE: 'kertasloka_user_profile_v2',
} as const;

export const FONT_OPTIONS = [
  { id: 'Playfair Display', label: 'Playfair Display (Sastra Klasik)', css: 'var(--font-serif), Georgia, serif' },
  { id: 'Lora', label: 'Lora (Sastra Modern)', css: '"Lora", Georgia, serif' },
  { id: 'Crimson Pro', label: 'Crimson Pro (Novel Klasik)', css: '"Crimson Pro", Georgia, serif' },
  { id: 'Merriweather', label: 'Merriweather (Nyaman Dibaca)', css: '"Merriweather", Georgia, serif' },
  { id: 'EB Garamond', label: 'EB Garamond (Buku Cetak)', css: '"EB Garamond", Georgia, serif' },
  { id: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Bersih)', css: 'var(--font-sans), system-ui, sans-serif' },
  { id: 'Inter', label: 'Inter (Minimalis)', css: '"Inter", sans-serif' },
  { id: 'Poppins', label: 'Poppins (Bulat Modern)', css: '"Poppins", sans-serif' },
  { id: 'JetBrains Mono', label: 'JetBrains Mono (Mesin Tik)', css: '"JetBrains Mono", monospace' },
  { id: 'Caveat', label: 'Caveat (Tulisan Tangan)', css: '"Caveat", cursive' },
  { id: 'Dancing Script', label: 'Dancing Script (Kaligrafi)', css: '"Dancing Script", cursive' },
  { id: 'Bangers', label: 'Bangers (Judul Komik/Manga)', css: '"Bangers", cursive' },
  { id: 'Comic Neue', label: 'Comic Neue (Dialog Komik)', css: '"Comic Neue", cursive' },
] as const;

export const RANDOM_NAMES = [
  'Elian Valdris', 'Larasati Kirana', 'Kaelen Arden', 'Sora Takahashi',
  'Nadia Cendrawasih', 'Raka Mahendra', 'Aurelia Senja', 'Damian Baskara',
  'Kuroda Ken', 'Selena Lembayung', 'Arjuna Prakasa', 'Mireille Alaric',
];

export const RANDOM_TITLES = [
  'Kronik Langit yang Retak', 'Perpustakaan di Ujung Musim Dingin',
  'Surat Terakhir dari Stasiun Nol', 'Pena Besi dan Mahkota Abu',
  'Di Balik Kabut Menara Lonceng', 'Nyanyian Hujan di Kertas Tua',
];

export const PLOT_IDEAS = [
  'Seorang pengarsip menemukan catatan tangannya sendiri dari masa depan yang belum terjadi.',
  'Dua rival akademi terpaksa bekerja sama saat seluruh tinta sihir di kota mendadak membeku.',
  'Kereta tengah malam hanya berhenti bagi penumpang yang bersedia menukar satu kenangan berharga.',
  'Sebuah surat tanpa pengirim memicu pencarian rahasia keluarga yang disembunyikan selama tiga generasi.',
  'Penjaga mercusuar melihat kapal hantu berlabuh tepat ketika jam dinding berhenti berdetak.',
];

export const SCENE_TEMPLATES = [
  {
    name: 'Adegan Konflik',
    html: '<p><strong>[Konflik]</strong> Ketegangan memenuhi ruangan ketika kata-kata terakhir itu terucap. Tidak ada lagi jalan kembali.</p>',
  },
  {
    name: 'Monolog Batin',
    html: '<p><em>Apakah semua pengorbanan ini benar-benar sepadan, atau aku hanya sedang mengejar bayangan masa lalu?</em></p>',
  },
  {
    name: 'Deskripsi Latar',
    html: '<p>Kabut tipis merayap di atas batu jalanan yang basah, memantulkan cahaya lentera keemasan yang mulai meredup.</p>',
  },
  {
    name: 'Pemisah Bab Estetik',
    html: '<p style="text-align:center;">✦ &nbsp; ✦ &nbsp; ✦</p>',
  },
];

export const SYNONYM_DICT: Array<{ word: string; alts: string[] }> = [
  { word: 'Melihat', alts: ['memandang', 'menatap', 'mengamati', 'melirik', 'menyaksikan'] },
  { word: 'Berjalan', alts: ['melangkah', 'menyusuri', 'berderap', 'mengendap', 'menapak'] },
  { word: 'Sedih', alts: ['pilu', 'muram', 'sendu', 'merana', 'terpukul'] },
  { word: 'Marah', alts: ['murka', 'geram', 'berang', 'naik pitam', 'gusar'] },
  { word: 'Sunyi', alts: ['hening', 'senyap', 'lengang', 'sepi', 'bungkam'] },
  { word: 'Cepat', alts: ['gesit', 'kilat', 'sigap', 'deras', 'tangkas'] },
];

export const DAILY_QUOTES = [
  'Menulis adalah cara paling sunyi untuk membuat dunia yang tak pernah padam.',
  'Halaman pertama tidak harus sempurna; ia hanya perlu ada.',
  'Setiap bab yang selesai adalah satu langkah lebih dekat menuju buku nyata.',
];

export function getUserLevelInfo(xp: number) {
  if (xp >= 2000) return { level: 'Maestro', nextXp: 5000 };
  if (xp >= 1000) return { level: 'Pujangga', nextXp: 2000 };
  if (xp >= 400) return { level: 'Penjelajah', nextXp: 1000 };
  return { level: 'Pemula', nextXp: 400 };
}

export interface ChangelogRelease {
  id: string;
  version: string;
  title: string;
  releasedAt: string; // ISO date
  featureCount: number;
  highlights: string[];
}

export const CHANGELOG_RELEASES: ChangelogRelease[] = [
  {
    id: 'rel_2026_12_07_copylink',
    version: 'v2.5 — Salin Link & Berbagi',
    title: 'Tombol Salin Link di Kartu Buku & Format Berbagi Seragam',
    releasedAt: '2026-12-07T02:00:00Z',
    featureCount: 3,
    highlights: [
      'Tombol Salin Link (ikon tautan) di setiap kartu buku pada Dashboard',
      'Format berbagi seragam: "Judul — oleh Penulis" + tautan buku /reader?bookId=...',
      'Feedback visual "Tersalin" (centang hijau) + toast, lengkap dengan fallback clipboard untuk browser lama',
    ],
  },
  {
    id: 'rel_2026_12_03_major',
    version: 'v2.4 — Edisi Cetak & Studio Pro',
    title: 'Pembaruan Besar 30+ Fitur Studio, Reader 3D & Cetak Buku Nyata',
    releasedAt: '2026-12-03T04:00:00Z',
    featureCount: 30,
    highlights: [
      'Cetak Buku Fisik / PDF (Halaman Sampul, Judul Dalam, Hak Cipta/ISBN, Daftar Isi, Isi Bab, Tentang Penulis, & Sampul Belakang)',
      'Auto-Lanjut Halaman Otomatis di Editor (batas 22 baris) & Mode Baca 3D tanpa scrollbar',
      'Halaman /settings lengkap (Profil Penulis, Jadwal Rilis, Streak Harian, Preferensi, Backup JSON)',
      'Kanvas Manga Pro (Kuas Bintang, Stempel Balon, Flip Horizontal, Filter Monochrome)',
      'Alat Penulis (Author Note, Status Revisi, Footnote, Typewriter FX, Undo/Redo, Align, Lists, Ekspor HTML)',
      'Mode Baca 3D (Auto-Resume, Highlights, Surprise Me, TTS Speed, Eye Care 20-20-20, Promo Copy)',
    ],
  },
  {
    id: 'rel_2026_12_03_minor',
    version: 'v2.1 — Sinkronisasi Cloud',
    title: 'Sinkronisasi Komentar, Rating & Like Realtime',
    releasedAt: '2026-12-02T10:00:00Z',
    featureCount: 8,
    highlights: [
      'Migrasi otomatis cerita lokal dari versi lama (v1 -> v2)',
      'Sinkronisasi komentar pembaca, rating bintang, like & views ke Cloud Firestore',
    ],
  },
];

export function getActiveChangelogInfo(release: ChangelogRelease) {
  const durationDays = release.featureCount >= 20 ? 14 : 7;
  const startMs = new Date(release.releasedAt).getTime();
  const endMs = startMs + durationDays * 24 * 60 * 60 * 1000;
  const remainingMs = endMs - Date.now();
  const isActive = remainingMs > 0;
  const remainingDays = Math.max(0, Math.ceil(remainingMs / (24 * 60 * 60 * 1000)));
  return {
    durationDays,
    isActive,
    remainingDays,
    isMajor: release.featureCount >= 20,
  };
}

export const PAPER_BG_OPTIONS = [
  { id: 'white', label: 'Putih Bersih', bg: '#faf8f5', text: '#1c1917', border: '#e7e5e4', dark: false },
  { id: 'sepia', label: 'Krem Sepia', bg: '#f4ecd8', text: '#2c2219', border: '#dfd1b4', dark: false },
  { id: 'black', label: 'Hitam Malam', bg: '#161618', text: '#e7e5e4', border: '#27272a', dark: true },
  { id: 'stars', label: 'Malam Berbintang', bg: '#151624', text: '#e5e7eb', border: '#2a2c44', dark: true },
  { id: 'sakura', label: 'Sakura Lembut', bg: '#fdf2f4', text: '#2d1c22', border: '#f3d5dc', dark: false },
] as const;

export const PAPER_LINE_OPTIONS = [
  { id: 'blank', label: 'Polos' },
  { id: 'lined', label: 'Bergaris Buku' },
  { id: 'grid', label: 'Kotak-Kotak' },
  { id: 'dot', label: 'Titik-Titik' },
  { id: 'manga', label: 'Bingkai Manga' },
] as const;

export const COVER_GRADIENTS = [
  { id: 'amber', label: 'Emas Klasik', css: 'linear-gradient(135deg, #78350f 0%, #d97706 100%)', hex: '#92400e' },
  { id: 'ocean', label: 'Biru Samudra', css: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)', hex: '#1e3a8a' },
  { id: 'emerald', label: 'Zamrud Hutan', css: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)', hex: '#065f46' },
  { id: 'crimson', label: 'Merah Marun', css: 'linear-gradient(135deg, #7f1d1d 0%, #dc2626 100%)', hex: '#7f1d1d' },
  { id: 'noir', label: 'Hitam Monokrom', css: 'linear-gradient(135deg, #18181b 0%, #3f3f46 100%)', hex: '#27272a' },
  { id: 'violet', label: 'Ungu Senja', css: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)', hex: '#5b21b6' },
] as const;

export const GENRE_OPTIONS = [
  'Fantasi',
  'Isekai',
  'Aksi',
  'Petualangan',
  'Romansa',
  'Drama',
  'Misteri',
  'Thriller',
  'Horor',
  'Sci-Fi',
  'Slice of Life',
  'Komedi',
  'Sekolah',
  'Sejarah',
  'Sastra',
  'Supranatural',
  'Psikologis',
  'Musik',
] as const;

export const DEFAULT_SETTINGS: AppSettings = {
  dailyWordGoal: 1000,
  pausePaperAnimations: false,
  soundFxEnabled: true,
  typewriterSound: false,
  showPageNumbers: true,
  readerZoom: 100,
  readerBrightness: 100,
  readerSpreadMode: 'double',
};

export const DEFAULT_USER_PROFILE: UserProfile = {
  uid: '',
  displayName: 'Tamu Penulis',
  email: 'Masuk untuk sinkronisasi cloud',
  photoURL: '',
  penName: 'Penulis Xianlywrts',
  bio: 'Menulis cerita yang hidup di atas lembar kertas digital.',
  specialty: 'Novel',
  weeklyReadGoal: 2,
  writingStreak: 1,
  lastCheckInDate: '',
  releaseDays: ['Sabtu'],
  releaseTime: '19:00',
  releaseNote: 'Rilis bab baru mingguan',
  coins: 120,
  xp: 250,
  likedBookIds: [],
  bookmarkedBookIds: [],
  ratedBooks: {},
  followingAuthors: [],
  notifications: [
    {
      id: 'notif_welcome',
      text: 'Selamat datang di Xianlywrts Editorial Studio. Ketuk + Buat Buku Baru untuk mulai menulis.',
      time: 'Baru saja',
      read: false,
    },
  ],
};

export function sanitizeHtml(html: string): string {
  if (!html) return '';
  if (typeof window === 'undefined') {
    return html.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '');
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(String(html), 'text/html');
  const blocked = ['script', 'style', 'iframe', 'object', 'embed', 'link', 'meta'];
  blocked.forEach((tag) => {
    doc.querySelectorAll(tag).forEach((el) => el.remove());
  });
  doc.querySelectorAll('*').forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith('on') || val.startsWith('javascript:')) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
}

export function stripHtmlToText(html: string): string {
  return (html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

export function countBookWords(book: Book): number {
  return (book.pages || []).reduce((acc, p) => {
    const text = stripHtmlToText(p.content);
    if (!text) return acc;
    return acc + text.split(/\s+/).filter(Boolean).length;
  }, 0);
}

export function createDefaultBookTemplate(params: {
  title: string;
  author: string;
  category: BookCategory;
  genre: string;
  synopsis: string;
  coverGradient?: string;
  coverColor?: string;
  ownerUid?: string;
}): Book {
  const id = `book_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const now = new Date().toISOString();
  const isManga = params.category === 'Manga';
  const isCerpen = params.category === 'Cerpen';
  const grad = COVER_GRADIENTS.find((g) => g.css === params.coverGradient) || COVER_GRADIENTS[0];

  const frontPages: BookPage[] = isCerpen
    ? [
        {
          id: `p_${Date.now()}_f1`,
          label: 'I',
          type: 'front',
          title: 'Halaman Judul & Dedikasi',
          content: `<p><strong>${params.title}</strong></p><p><em>Karya ${params.author}</em></p><p>${params.synopsis}</p>`,
        },
      ]
    : [
        {
          id: `p_${Date.now()}_f1`,
          label: 'I',
          type: 'front',
          title: 'Halaman Judul & Hak Cipta',
          content: `<p><strong>${params.title}</strong></p><p>Oleh: ${params.author}</p><p>Format: ${params.category} · Genre: ${params.genre}</p><p>Hak cipta dilindungi oleh penulis di platform Xianlywrts.</p>`,
        },
        {
          id: `p_${Date.now()}_f2`,
          label: 'II',
          type: 'front',
          title: 'Persembahan & Epigraf',
          content: `<p><em>"Untuk setiap pembaca yang menemukan rumah di antara baris kata."</em></p>`,
        },
        {
          id: `p_${Date.now()}_f3`,
          label: 'III',
          type: 'front',
          title: 'Prolog',
          content: `<p>Tuliskan prolog atau pengantar cerita Anda di halaman ini...</p>`,
        },
      ];

  const mainPages: BookPage[] = [
    {
      id: `p_${Date.now()}_c1`,
      label: '1',
      type: 'chapter',
      layout: isManga ? 'manga-full' : 'text',
      title: isCerpen ? params.title : 'Bab 1 — Permulaan',
      content: `<p>Mulai menulis kisah Anda di sini. Ketika teks melebihi 22 baris kertas buku, Xianlywrts akan otomatis menawarkan pemisahan ke halaman atau bab baru.</p>`,
    },
  ];

  const backPage: BookPage = {
    id: `p_${Date.now()}_b1`,
    label: 'Akhir',
    type: 'back',
    title: 'Kolofon & Catatan Penulis',
    content: `<p>Terima kasih telah membaca <strong>${params.title}</strong> oleh ${params.author}.</p>`,
  };

  const pages = [...frontPages, ...mainPages, backPage];

  return {
    id,
    ownerUid: params.ownerUid || 'local',
    title: params.title.trim() || 'Tanpa Judul',
    author: params.author.trim() || 'Penulis',
    category: params.category,
    genre: params.genre.trim() || 'Fantasi',
    synopsis: params.synopsis.trim() || 'Belum ada sinopsis.',
    coverColor: params.coverColor || grad.hex,
    coverGradient: params.coverGradient || grad.css,
    published: false,
    status: 'On-Going',
    tags: [params.category, params.genre || 'Fiksi'],
    pagesCount: pages.length,
    pages,
    likes: 0,
    views: 1,
    rating: 5.0,
    ratingSum: 0,
    ratingCount: 0,
    fontFamily: 'Playfair Display',
    fontSize: 17,
    lineHeight: 1.75,
    paperBg: 'sepia',
    paperLines: isManga ? 'manga' : 'lined',
    paperMargin: 'standard',
    dropCap: true,
    dropCapColor: '#d97706',
    showPageNumbers: true,
    contributors: {
      editor: params.author,
    },
    characters: [],
    locations: [],
    comments: [],
    isMine: true,
    updatedAt: now,
  };
}

export const SAMPLE_BOOKS: Book[] = [
  {
    id: 'book_kronik_langit_kertas',
    ownerUid: 'seed',
    title: 'Kronik Langit Kertas',
    author: 'Raka Mahendra',
    category: 'Novel',
    genre: 'Fantasi Sastra',
    synopsis: 'Di kota tempat ingatan dicetak di atas kertas perkamen, seorang pengarsip muda menemukan buku yang menulis masa depan.',
    coverColor: '#92400e',
    coverGradient: COVER_GRADIENTS[0].css,
    published: true,
    status: 'On-Going',
    tags: ['Fantasi', 'Misteri', 'Arsip'],
    pagesCount: 5,
    likes: 412,
    views: 2150,
    rating: 4.9,
    ratingSum: 49,
    ratingCount: 10,
    fontFamily: 'Playfair Display',
    fontSize: 17,
    lineHeight: 1.75,
    paperBg: 'sepia',
    paperLines: 'lined',
    paperMargin: 'standard',
    dropCap: true,
    dropCapColor: '#b45309',
    showPageNumbers: true,
    contributors: { illustrator: 'Nadia Putri', editor: 'Surya Pratama' },
    characters: [
      { id: 'ch1', name: 'Elian', role: 'Protagonis', trait: 'Teliti & Pendiam', description: 'Pengarsip lantai bawah Menara Kertas.' },
    ],
    locations: [
      { id: 'loc1', name: 'Menara Kertas', type: 'Perpustakaan Kuno', atmosphere: 'Sunyi & berbau tinta cedar', description: 'Pusat penyimpanan kronik kerajaan.' },
    ],
    comments: [
      { id: 'cm1', authorUid: 'seed', author: 'Larasati', text: 'Prolognya langsung membawa suasana klasik yang hangat.', date: '2 Des 2026' },
    ],
    updatedAt: '2026-12-01T10:00:00Z',
    pages: [
      {
        id: 'klk_1',
        label: 'I',
        type: 'front',
        title: 'Persembahan & Epigraf',
        content: '<p><em>"Setiap huruf yang ditulis dengan kejujuran akan selalu menemukan pembacanya."</em></p><p>Dipersembahkan untuk para penjaga sunyi di perpustakaan tua.</p>',
      },
      {
        id: 'klk_2',
        label: 'II',
        type: 'front',
        title: 'Prolog',
        content: '<p>Sepuluh tahun sebelum menara arsip runtuh, hujan abu turun tanpa suara di pinggiran kota Valdris. Elian kecil menggenggam kunci kuningan milik ibunya erat-erat.</p>',
      },
      {
        id: 'klk_3',
        label: '1',
        type: 'chapter',
        title: 'Bab 1 — Tinta yang Belum Kering',
        content: '<p>Lampu minyak di meja kerja Elian berkedip pelan ketika lonceng tengah malam berdentang tiga kali. Di hadapannya terbentang kitab bersampul kulit gelap yang seharusnya kosong sejak abad lalu.</p><p>Namun malam ini, baris-baris kalimat baru muncul sendiri di atas kertas, satu huruf demi satu huruf, seakan ada tangan tak kasatmata yang sedang menuliskan langkahnya esok pagi.</p>',
      },
      {
        id: 'klk_4',
        label: '2',
        type: 'chapter',
        title: 'Bab 2 — Lorong Rak Ketujuh',
        content: '<p>Lorong rak ketujuh selalu dikunci sejak kebakaran besar dua dekade silam. Debu menempel setebal jari di setiap punggung buku, kecuali pada satu celah sempit di sudut paling gelap.</p><p>Elian mengangkat lenteranya lebih tinggi dan membaca nama yang terukir di pelat kuningan itu.</p>',
      },
      {
        id: 'klk_5',
        label: 'Akhir',
        type: 'back',
        title: 'Kolofon',
        content: '<p>Ditulis oleh Raka Mahendra di Studio Xianlywrts.</p>',
      },
    ],
  },
  {
    id: 'book_akademi_pedang_pena',
    ownerUid: 'seed',
    title: 'Akademi Pedang & Pena',
    author: 'Kenji Pratama',
    category: 'Light Novel',
    genre: 'Aksi Akademi',
    synopsis: 'Ketika sihir hanya bisa dipanggil melalui kaligrafi cepat di medan duel, siswa peringkat terbawah menemukan gaya tulis kuno.',
    coverColor: '#1e3a8a',
    coverGradient: COVER_GRADIENTS[1].css,
    published: true,
    status: 'On-Going',
    tags: ['Akademi', 'Sihir', 'Duel'],
    pagesCount: 4,
    likes: 289,
    views: 1420,
    rating: 4.8,
    ratingSum: 24,
    ratingCount: 5,
    fontFamily: 'Lora',
    fontSize: 17,
    lineHeight: 1.75,
    paperBg: 'white',
    paperLines: 'lined',
    updatedAt: '2026-12-01T09:00:00Z',
    pages: [
      { id: 'app_1', label: 'I', type: 'front', title: 'Pengantar', content: '<p>Selamat datang di Akademi Kaligrafi Militer Aurelia.</p>' },
      { id: 'app_2', label: '1', type: 'chapter', title: 'Bab 1 — Ujian Tinta Merah', content: '<p>Sorak penonton di arena memudar ketika Ren mencelupkan ujung penanya ke tinta besi. Lawannya sudah menggambar lingkaran sihir tingkat tiga di udara.</p>' },
      { id: 'app_3', label: '2', type: 'chapter', title: 'Bab 2 — Goresan Tanpa Nama', content: '<p>Satu tarikan garis lurus membelah medan duel menjadi dua bagian yang sunyi.</p>' },
      { id: 'app_4', label: 'Akhir', type: 'back', title: 'Catatan Penulis', content: '<p>Ikuti kelanjutan bab terbaru setiap minggu.</p>' },
    ],
  },
  {
    id: 'book_di_antara_salju',
    ownerUid: 'seed',
    title: 'Di Antara Salju dan Akar Hangat',
    author: 'Saraswati Dewi',
    category: 'Cerpen',
    genre: 'Slice of Life',
    synopsis: 'Pertemuan singkat dua penjelajah di rumah kayu tua yang menyimpan kehangatan teh jahe di tengah badai pegunungan.',
    coverColor: '#065f46',
    coverGradient: COVER_GRADIENTS[2].css,
    published: true,
    status: 'Tamat',
    tags: ['Hangat', 'Musim Dingin', 'Reflektif'],
    pagesCount: 3,
    likes: 195,
    views: 980,
    rating: 4.9,
    ratingSum: 49,
    ratingCount: 10,
    fontFamily: 'Playfair Display',
    fontSize: 17,
    lineHeight: 1.8,
    paperBg: 'sepia',
    paperLines: 'blank',
    updatedAt: '2026-11-30T15:00:00Z',
    pages: [
      { id: 'das_1', label: 'I', type: 'front', title: 'Judul', content: '<p><strong>Di Antara Salju dan Akar Hangat</strong></p><p>Sebuah cerita pendek tentang pulang.</p>' },
      { id: 'das_2', label: '1', type: 'chapter', title: 'Bagian Tunggal', content: '<p>Angin gunung mengetuk jendela kayu dengan irama yang sabar. Di dalam, poci tanah liat mengepulkan aroma jahe dan kayu manis yang perlahan mencairkan beku di ujung jari.</p>' },
      { id: 'das_3', label: 'Akhir', type: 'back', title: 'Penutup', content: '<p>Tamat.</p>' },
    ],
  },
  {
    id: 'book_senja_stasiun_akhir',
    ownerUid: 'seed',
    title: 'Senja di Stasiun Akhir',
    author: 'Dimas Wijaya',
    category: 'Manga',
    genre: 'Drama Misteri',
    synopsis: 'Kereta terakhir pukul 23.59 selalu berhenti di peron yang tidak pernah tercatat di peta kota mana pun.',
    coverColor: '#27272a',
    coverGradient: COVER_GRADIENTS[4].css,
    published: true,
    status: 'On-Going',
    tags: ['Kereta', 'Misteri', 'Monokrom'],
    pagesCount: 3,
    likes: 340,
    views: 1013,
    rating: 4.7,
    ratingSum: 47,
    ratingCount: 10,
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 16,
    lineHeight: 1.7,
    paperBg: 'black',
    paperLines: 'manga',
    updatedAt: '2026-11-29T20:00:00Z',
    pages: [
      { id: 'ssa_1', label: 'I', type: 'front', title: 'Prolog Visual', content: '<p>Peron 00 — Tidak ada jadwal keberangkatan yang kembali.</p>' },
      { id: 'ssa_2', label: '1', type: 'chapter', layout: 'manga-full', title: 'Episode 1 — Tiket Tanpa Tanggal', content: '<p>[Panel 1: Jam stasiun berhenti tepat di angka 23:59.]</p><p>[Panel 2: Seorang kondektur tua mengetuk kaca jendela gerbong.]</p>' },
      { id: 'ssa_3', label: 'Akhir', type: 'back', title: 'Kolofon', content: '<p>Terima kasih telah membaca Episode 1.</p>' },
    ],
  },
];

export function normalizeBook(b: Partial<Book> & { id: string }): Book {
  const pages = Array.isArray(b.pages) ? b.pages : [];
  const ratingCount = Number(b.ratingCount || 0);
  const ratingSum = Number(b.ratingSum || 0);
  const computedRating =
    typeof b.rating === 'number' && !Number.isNaN(b.rating)
      ? b.rating
      : ratingCount > 0
        ? Number((ratingSum / ratingCount).toFixed(1))
        : 5.0;

  return {
    ...b,
    id: String(b.id),
    ownerUid: String(b.ownerUid || 'local'),
    title: String(b.title || 'Tanpa Judul'),
    author: String(b.author || 'Penulis'),
    category: (['Novel', 'Light Novel', 'Manga', 'Cerpen'].includes(String(b.category))
      ? b.category
      : 'Novel') as BookCategory,
    genre: String(b.genre || 'Umum'),
    synopsis: String(b.synopsis || ''),
    coverColor: String(b.coverColor || '#262626'),
    published: Boolean(b.published),
    status: (['On-Going', 'Tamat', 'Hiatus'].includes(String(b.status))
      ? b.status
      : 'On-Going') as Book['status'],
    pagesCount: Number(b.pagesCount || pages.length || 1),
    pages,
    likes: Number(b.likes || 0),
    views: Number(b.views || 0),
    rating: computedRating,
    ratingSum,
    ratingCount,
    updatedAt: typeof b.updatedAt === 'string' && b.updatedAt ? b.updatedAt : new Date().toISOString(),
  };
}

export function loadLocalBooks(): Book[] {
  if (typeof window === 'undefined') return SAMPLE_BOOKS;
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEYS.LIBRARY);
    const rawV1 = localStorage.getItem('kertasloka_library_v1');
    const v2List: Book[] = rawV2 ? JSON.parse(rawV2) : [];
    const v1List: Book[] = rawV1 ? JSON.parse(rawV1) : [];

    const map = new Map<string, Book>();
    SAMPLE_BOOKS.forEach((b) => map.set(b.id, normalizeBook(b)));
    if (Array.isArray(v1List)) {
      v1List.forEach((b) => {
        if (b && b.id) map.set(b.id, normalizeBook(b));
      });
    }
    if (Array.isArray(v2List)) {
      v2List.forEach((b) => {
        if (b && b.id) map.set(b.id, normalizeBook(b));
      });
    }

    const merged = Array.from(map.values());
    if (merged.length > 0) {
      const hasUnmigratedV1 =
        Array.isArray(v1List) &&
        v1List.some((b) => b?.id && (!Array.isArray(v2List) || !v2List.some((x) => x.id === b.id)));
      if (hasUnmigratedV1) {
        saveLocalBooks(merged);
      }
      return merged;
    }
    return SAMPLE_BOOKS;
  } catch {
    return SAMPLE_BOOKS;
  }
}

export function saveLocalBooks(books: Book[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.LIBRARY, JSON.stringify(books));
  } catch {
    // ignore quota errors
  }
}

export function loadLocalSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveLocalSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadLocalProfile(): UserProfile {
  if (typeof window === 'undefined') return DEFAULT_USER_PROFILE;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    if (!raw) return DEFAULT_USER_PROFILE;
    const p = JSON.parse(raw);
    return {
      ...DEFAULT_USER_PROFILE,
      ...p,
      coins: Number(p?.coins ?? DEFAULT_USER_PROFILE.coins),
      xp: Number(p?.xp ?? DEFAULT_USER_PROFILE.xp),
      likedBookIds: Array.isArray(p?.likedBookIds) ? p.likedBookIds : [],
      bookmarkedBookIds: Array.isArray(p?.bookmarkedBookIds) ? p.bookmarkedBookIds : [],
      ratedBooks: p?.ratedBooks && typeof p.ratedBooks === 'object' ? p.ratedBooks : {},
      followingAuthors: Array.isArray(p?.followingAuthors) ? p.followingAuthors : [],
      notifications: Array.isArray(p?.notifications)
        ? p.notifications
        : DEFAULT_USER_PROFILE.notifications,
    };
  } catch {
    return DEFAULT_USER_PROFILE;
  }
}

export function saveLocalProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

