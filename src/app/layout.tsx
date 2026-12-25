import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { DevAccessGate } from '@/components/auth/DevAccessGate';
import { DevAccessManagerModal } from '@/components/auth/DevAccessManagerModal';
import { Navbar } from '@/components/layout/Navbar';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { AuthProvider } from '@/lib/auth';
import { isAiInterfaceEnabled } from '@/lib/app-env';
import { ALL_TOPICS } from '@/data';
import { StudyProvider } from '@/lib/store';
import './globals.css';

const TOPIC_SECTION_IDS: Record<string, string[]> = Object.fromEntries(
  ALL_TOPICS.map((topic) => [
    topic.id,
    topic.sections.map((section) => section.id),
  ])
);

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: {
    default: 'Certopology — Enterprise Networking Mastery & Live Topology Lab',
    template: '%s | Certopology',
  },
  description:
    'Deep protocol research, scoped certification assessments, and interactive IOS-XE / GNS3 topology labs for CCNP ENARSI 300-410 and enterprise networking engineers.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const showAiInterface = isAiInterfaceEnabled();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {showAiInterface && (
          <link
            rel="alternate"
            type="text/plain"
            title="Certopology LLMs Index"
            href="/llms.txt"
          />
        )}
      </head>
      <body className="min-h-screen bg-[#FAFAFA] font-sans text-[#09090B] antialiased selection:bg-blue-600/15 selection:text-blue-700 dark:bg-[#09090B] dark:text-[#FAFAFA] dark:selection:bg-blue-500/25 dark:selection:text-blue-300">
        <ThemeProvider>
          <AuthProvider>
            <DevAccessGate>
              <StudyProvider topicSectionIds={TOPIC_SECTION_IDS}>
                <div className="flex min-h-screen flex-col overflow-x-clip">
                  <Navbar />
                  <main className="flex-1">{children}</main>
                </div>
                <DevAccessManagerModal />
              </StudyProvider>
            </DevAccessGate>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
