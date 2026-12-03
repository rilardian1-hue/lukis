import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import { GlobalModals } from '@/components/modals/GlobalModals';
import { KertasLokaProvider } from '@/components/providers/KertasLokaProvider';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'KertasLoka — Studio Penulisan & Baca Buku 3D',
  description:
    'Platform menulis dan membaca Novel, Light Novel, Manga, dan Cerpen dengan pengalaman editorial modern serta tampilan buku 3D.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${playfair.variable} ${jakarta.variable} dark`}>
      <body className="min-h-screen bg-[#121212] font-sans text-zinc-100 antialiased selection:bg-amber-500/20 selection:text-amber-400">
        <KertasLokaProvider>
          {children}
          <GlobalModals />
        </KertasLokaProvider>
      </body>
    </html>
  );
}

