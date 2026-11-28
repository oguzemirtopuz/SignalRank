import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { LanguageProvider } from '@/lib/i18n';
import './globals.css';

export const metadata: Metadata = {
  title: 'SignalRank — AI Search Visibility (GEO) & Competitor Citation Auditor',
  description:
    'Discover why ChatGPT, Perplexity, and Gemini recommend your competitors instead of you. Audit robots.txt AI crawlers, llms.txt, and JSON-LD schemas in 10 seconds.',
  openGraph: {
    title: 'SignalRank — AI Search Visibility (GEO) Auditor',
    description: 'Crawl your site alongside up to 3 competitors and fix AI citation gaps in 60 seconds.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        <LanguageProvider>
          {children}
          <Toaster richColors position="bottom-right" theme="dark" />
        </LanguageProvider>
      </body>
    </html>
  );
}
