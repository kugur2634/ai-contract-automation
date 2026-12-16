import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Deva Yazılım | Sözleşme Otomasyon Sistemi',
  description: 'Deva Yazılım Kurumsal B2B Sözleşme Hazırlama ve PDF Otomasyon Portali',
};

const themeInitScript = `
  (function() {
    try {
      var saved = localStorage.getItem('deva-theme');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (saved === 'dark' || (!saved && prefersDark)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-deva-bg dark:bg-[#0b1120] text-deva-dark dark:text-slate-100 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
