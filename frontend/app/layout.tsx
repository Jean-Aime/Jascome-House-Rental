import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from '@/Frontend/components/ui/toaster';
import { AuthProvider } from '@/Frontend/contexts/auth-context';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Display font uses a system font stack to avoid Google Fonts timeout.
// If you want Playfair Display back, download it locally into app/fonts/ and use next/font/local.

export const metadata: Metadata = {
  metadataBase: new URL('https://rwandaprop.rw'),
  title: {
    default: 'Rwanda Digital Property Marketplace',
    template: '%s | Rwanda Digital Property Marketplace',
  },
  description:
    'Discover, verify, rent and sell property across Rwanda. A trusted digital ecosystem connecting owners, buyers, tenants, agents and developers.',
  keywords: [
    'Rwanda property',
    'Kigali real estate',
    'property for sale Rwanda',
    'property for rent Rwanda',
    'real estate agents Rwanda',
  ],
  openGraph: {
    title: 'Rwanda Digital Property Marketplace',
    description:
      'Discover, verify, rent and sell property across Rwanda with transparency and trust.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Rwanda Digital Property Marketplace',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rwanda Digital Property Marketplace',
    description:
      'Discover, verify, rent and sell property across Rwanda with transparency and trust.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
