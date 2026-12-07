import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Schibsted_Grotesk } from 'next/font/google';
import { SiteConfigProvider } from '@/components/site-config-context';
import { ToastProvider } from '@/components/ui/toast';
import { BRAND_COLOR } from '@/lib/constants';
import { getSiteConfig, getSiteUrl } from '@/lib/site-config';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

// Headings only: a grotesk drawn for a news publisher, for a product that publishes.
const schibstedGrotesk = Schibsted_Grotesk({
  variable: '--font-schibsted-grotesk',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: 'Auto Publisher | Automate Your Discord Announcements Easily',
    template: '%s | Auto Publisher',
  },
  applicationName: 'Auto Publisher',
  description:
    'Auto Publisher automatically publishes messages in your announcement channels, ensuring they reach your followers automatically. Trusted by 17,000+ Discord servers.',
  keywords: ['Discord', 'bot', 'announcements', 'auto publish', 'Discord bot'],
  openGraph: { siteName: 'Auto Publisher' },
  // X falls back to `og:image` (from `opengraph-image.png`) but shows it as a small thumbnail
  // unless told to use the large card.
  twitter: { card: 'summary_large_image' },
};

// Colours the edge of Discord's link preview and the mobile browser bar.
export const viewport: Viewport = {
  themeColor: BRAND_COLOR,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Resolved server-side and handed to the client tree, so the deployment is
  // configured purely at runtime — no NEXT_PUBLIC_* baked in at build time.
  const siteConfig = await getSiteConfig();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${schibstedGrotesk.variable} ${geistSans.className} antialiased`}
      >
        <SiteConfigProvider config={siteConfig}>
          <div className="relative min-h-screen overflow-clip bg-slate-950">
            {children}
            <ToastProvider />
          </div>
        </SiteConfigProvider>
      </body>
    </html>
  );
}
