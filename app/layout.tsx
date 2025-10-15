// Dosya Yolu: app/layout.tsx

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ixir8 - PC Performans Testi ve Optimizasyon',
  description: 'Programsız, güvenli ve akıllı PC hız testi.',
};

export default function RootLayout({
  children,
}: {
  // Düzeltme: React.Node yerine React.ReactNode kullanıldı
  children: React.ReactNode; 
}) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}