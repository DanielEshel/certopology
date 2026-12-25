'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { AccountMenu } from '@/components/auth/AccountMenu';
import { getCertificationById } from '@/data/certifications';
import { useAuth } from '@/lib/auth';
import { useAllLabGns3Sessions } from '@/lib/gns3/labSessionStore';
import { useStudyStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { useTheme } from './ThemeProvider';

const CommandSearch = dynamic(
  () => import('./CommandSearch').then((mod) => mod.CommandSearch),
  { ssr: false }
);

interface NavLinkItem {
  label: string;
  href: string;
  active: boolean;
  badgeCount?: number;
  liveDotCount?: number;
}

function CertopologyMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="6"
        className="fill-blue-600/10 stroke-blue-600/30 dark:fill-blue-500/15 dark:stroke-blue-400/30"
        strokeWidth="1.2"
      />
      <path
        d="M7 8L17 8M7 8L12 16.5M17 8L12 16.5M7 8L12 11.2L17 8"
        className="stroke-blue-600 dark:stroke-blue-400"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="7"
        cy="8"
        r="2"
        className="fill-white stroke-blue-600 dark:fill-[#111113] dark:stroke-blue-400"
        strokeWidth="1.5"
      />
      <circle
        cx="17"
        cy="8"
        r="2"
        className="fill-white stroke-blue-600 dark:fill-[#111113] dark:stroke-blue-400"
        strokeWidth="1.5"
      />
      <circle
        cx="12"
        cy="16.5"
        r="2"
        className="fill-blue-600 dark:fill-blue-400"
      />
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { isDevEnv } = useAuth();
  const { hydrated, getWeakConcepts } = useStudyStore();
  const activeGns3Sessions = useAllLabGns3Sessions();
  const activeGns3Count = activeGns3Sessions.length;
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeCert = useMemo(() => {
    if (!pathname.startsWith('/certs/')) {
      return undefined;
    }
    const segment = pathname.slice('/certs/'.length).split('/')[0];
    if (!segment) {
      return undefined;
    }
    return getCertificationById(segment);
  }, [pathname]);

  const isExamMode = Boolean(activeCert);

  const certTopicIdSet = useMemo(() => {
    if (!activeCert) {
      return new Set<string>();
    }
    return new Set(activeCert.domains.flatMap((domain) => domain.topicIds));
  }, [activeCert]);

  const weakConceptsCount = useMemo(() => {
    if (!hydrated || !activeCert || activeCert.status !== 'active') {
      return 0;
    }
    return getWeakConcepts().filter((concept) =>
      certTopicIdSet.has(concept.topicId)
    ).length;
  }, [hydrated, activeCert, getWeakConcepts, certTopicIdSet]);

  const navItems = useMemo<NavLinkItem[]>(() => {
    if (!activeCert) {
      return [
        {
          label: 'Certifications',
          href: '/',
          active: pathname === '/',
        },
        {
          label: '300-410 ENARSI',
          href: '/certs/ccnp-enarsi',
          active: pathname.startsWith('/certs/ccnp-enarsi'),
        },
        {
          label: '200-301 CCNA',
          href: '/certs/ccna-200-301',
          active: pathname.startsWith('/certs/ccna-200-301'),
        },
        {
          label: 'GNS3 Labs',
          href: '/gns3',
          active: pathname.startsWith('/gns3'),
          liveDotCount: activeGns3Count,
        },
        ...(isDevEnv
          ? [
              {
                label: 'AI Interface',
                href: '/ai',
                active: pathname.startsWith('/ai'),
              },
            ]
          : []),
      ];
    }

    const baseHref = `/certs/${activeCert.id}`;

    if (activeCert.status === 'active') {
      return [
        {
          label: 'Overview & Progress',
          href: baseHref,
          active:
            pathname === baseHref ||
            pathname.startsWith(`${baseHref}/topics`),
        },
        {
          label: 'Weak Areas',
          href: `${baseHref}/weak-areas`,
          active: pathname.startsWith(`${baseHref}/weak-areas`),
          badgeCount: weakConceptsCount,
        },
        {
          label: 'Exam Quiz',
          href: `${baseHref}/quiz`,
          active: pathname.startsWith(`${baseHref}/quiz`),
        },
        {
          label: 'Lab Builder',
          href: `${baseHref}/lab-builder`,
          active: pathname.startsWith(`${baseHref}/lab-builder`),
        },
        {
          label: 'GNS3 Labs',
          href: '/gns3',
          active: pathname.startsWith('/gns3'),
          liveDotCount: activeGns3Count,
        },
        ...(isDevEnv
          ? [
              {
                label: 'AI Interface',
                href: '/ai',
                active: pathname.startsWith('/ai'),
              },
            ]
          : []),
      ];
    }

    return [
      {
        label: 'Blueprint Preview',
        href: baseHref,
        active: pathname === baseHref,
      },
      {
        label: '300-410 ENARSI',
        href: '/certs/ccnp-enarsi',
        active: false,
      },
    ];
  }, [activeCert, pathname, weakConceptsCount, activeGns3Count, isDevEnv]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/85 backdrop-blur-md dark:border-zinc-800 dark:bg-[#09090B]/85">
        <div className="mx-auto flex max-w-7xl flex-col md:h-14 md:flex-row md:items-center md:justify-between md:gap-3 md:px-6 lg:px-8">
          {/* Row 1 on mobile / Left region on desktop */}
          <div className="flex min-h-12 min-w-0 items-center justify-between gap-2.5 px-4 py-2 sm:gap-4 md:min-h-0 md:justify-start md:px-0 md:py-0">
            {isExamMode && activeCert ? (
              <div className="grid w-full min-w-0 grid-cols-[1fr_auto_1fr] items-center gap-2 md:flex md:w-auto md:gap-4">
                <Link
                  href="/"
                  className="inline-flex w-fit shrink-0 items-center gap-1.5 justify-self-start rounded-md px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">All Certifications</span>
                  <span className="sm:hidden">Certs</span>
                </Link>

                <span
                  className="hidden h-4 w-px shrink-0 bg-zinc-200 dark:bg-zinc-800 md:block"
                  aria-hidden="true"
                />

                <Link
                  href={`/certs/${activeCert.id}`}
                  className="inline-flex max-w-full min-w-0 items-center justify-self-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
                >
                  <span
                    className={cn(
                      'h-1.5 w-1.5 shrink-0 rounded-full',
                      activeCert.status === 'active'
                        ? 'bg-emerald-500'
                        : activeCert.status === 'preview'
                        ? 'bg-amber-500'
                        : 'bg-zinc-400'
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {activeCert.track} · {activeCert.code}
                  </span>
                </Link>

                <span className="md:hidden" aria-hidden="true" />
              </div>
            ) : (
              <>
                <Link
                  href="/"
                  className="flex shrink-0 items-center gap-2.5 text-zinc-950 transition-opacity hover:opacity-90 dark:text-zinc-50"
                >
                  <CertopologyMark />
                  <span className="text-[15px] font-semibold tracking-tight">
                    Certopology
                  </span>
                  {isDevEnv ? (
                    <span className="rounded border border-amber-300/80 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-amber-800 uppercase dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      Dev
                    </span>
                  ) : null}
                </Link>

                <nav
                  className="hidden items-center gap-1 md:flex"
                  aria-label="Primary navigation"
                >
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                        item.active
                          ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800/80 dark:text-zinc-50'
                          : 'text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-50'
                      )}
                    >
                      <span>{item.label}</span>
                      {item.liveDotCount && item.liveDotCount > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          {item.liveDotCount}
                        </span>
                      ) : null}
                    </Link>
                  ))}
                </nav>
              </>
            )}
          </div>

          {/* Center navigation for Dedicated Exam Mode */}
          {isExamMode ? (
            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="Certification workspace navigation"
            >
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors',
                    item.active
                      ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800/80 dark:text-zinc-50'
                      : 'text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-50'
                  )}
                >
                  <span>{item.label}</span>
                  {item.liveDotCount && item.liveDotCount > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {item.liveDotCount}
                    </span>
                  ) : null}
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="inline-flex min-w-[18px] items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
                      {item.badgeCount}
                    </span>
                  ) : null}
                </Link>
              ))}
            </nav>
          ) : null}

          {/* Row 2 on mobile (full-width bar, flush left-to-right) / Right actions on desktop */}
          <div className="flex w-full items-center justify-between gap-2 border-t border-zinc-200/70 px-4 py-2 dark:border-zinc-800/70 md:w-auto md:shrink-0 md:justify-end md:border-t-0 md:px-0 md:py-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50/90 px-2.5 text-xs font-medium text-zinc-500 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 sm:h-8"
              aria-label="Quick search"
            >
              <Search className="h-3.5 w-3.5" />
              <span
                className={cn(
                  isExamMode ? 'inline md:hidden xl:inline' : 'inline'
                )}
              >
                Search...
              </span>
              <kbd className="hidden rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 sm:inline">
                ⌘K
              </kbd>
            </button>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <AccountMenu />

              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 sm:h-8 sm:w-8"
                aria-label={
                  theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
                }
                title={
                  theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
                }
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className={cn(
                  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 sm:h-8 sm:w-8',
                  isExamMode ? 'lg:hidden' : 'md:hidden'
                )}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Menu className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileMenuOpen ? (
          <div
            className={cn(
              'border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-[#09090B]',
              isExamMode ? 'lg:hidden' : 'md:hidden'
            )}
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                    item.active
                      ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800/80 dark:text-zinc-50'
                      : 'text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-50'
                  )}
                >
                  <span>{item.label}</span>
                  {item.liveDotCount && item.liveDotCount > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {item.liveDotCount}
                    </span>
                  ) : null}
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="inline-flex min-w-[20px] items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300">
                      {item.badgeCount}
                    </span>
                  ) : null}
                </Link>
              ))}
            </nav>
          </div>
        ) : null}
      </header>

      {searchOpen ? (
        <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
      ) : null}
    </>
  );
}
