import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import Script from 'next/script';
import NextTopLoader from 'nextjs-toploader';
import { ThemeProvider } from './theme-provider';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import './globals.css';

// Fonts are self-hosted (from Fontsource, OFL-1.1) so builds never depend on reaching
// Google Fonts; a failed download there broke a Vercel build on 2026-12-04.
const sans = localFont({
  src: './fonts/plus-jakarta-sans-latin-wght-normal.woff2',
  weight: '200 800',
  style: 'normal',
  display: 'swap',
  variable: '--font-sans',
  fallback: ['system-ui', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
});

const mono = localFont({
  src: [
    { path: './fonts/ibm-plex-mono-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-mono-latin-500-normal.woff2', weight: '500', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-mono',
  fallback: ['ui-monospace', 'Consolas', 'monospace'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.teldev.org'),
  title: {
    default: 'TELDEV Technologies',
    template: '%s · TELDEV Technologies',
  },
  description: 'Bringing technology to you.',
};

// Google tag container for teldev.org. NEXT_PUBLIC_GTM_ID can override it; it only loads in production builds.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || 'GTM-MLLLPGDN';
const loadGtm = process.env.NODE_ENV === 'production';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Marks JS as available before first paint, so scroll reveals only start hidden when they can run. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {loadGtm && (
          <>
            <Script id="google-tag" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
            </Script>
            <Script id="google-tag-loader" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
          </>
        )}
      </head>
      <body className={`${sans.variable} ${mono.variable}`}>
        <NextTopLoader color="#1C6CFE" showSpinner={false} />
        <ThemeProvider>
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
