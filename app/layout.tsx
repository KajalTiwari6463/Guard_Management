import './globals.css';
import { Inter } from 'next/font/google';
import { ReactNode } from 'react';
import { SupabaseProvider } from '../lib/supabaseProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'Guard Manager',
  description: 'Mobile‑first security guard management app',
  manifest: '/manifest.webmanifest',
};

type Props = {
  children: ReactNode;
};

export default function RootLayout({ children }: Props) {
  return (
    <html lang="en" className={inter.className}>
      <head />
      <body className="bg-gray-50 min-h-screen">
        <SupabaseProvider>{children}</SupabaseProvider>
      </body>
    </html>
  );
}