import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import { Providers } from '@/components/providers';
import './globals.css';

const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Komukuna Connect CRM',
    template: '%s | Komukuna Connect',
  },
  description:
    'Sistem CRM internal untuk mengelola database pelanggan, campaign promosi WhatsApp, dan tracking follow-up customer Komukuna Studio.',
  keywords: ['CRM', 'Komukuna Studio', 'WhatsApp Campaign', 'Customer Management'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${poppins.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
