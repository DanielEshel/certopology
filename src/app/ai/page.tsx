import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import {
  getAllCertSummaries,
  getAllTopicSummaries,
} from '@/lib/ai-lesson-exporter';
import { isAiInterfaceEnabled } from '@/lib/app-env';
import {
  AiInterfaceHub,
  type AiHubTab,
} from '@/components/ai/AiInterfaceHub';

async function isAiEnabledForCurrentHeaders(): Promise<boolean> {
  const hdrs = await headers();
  const host =
    hdrs.get('x-forwarded-host')?.split(',')[0]?.trim() ||
    hdrs.get('host')?.trim() ||
    null;
  return isAiInterfaceEnabled(host);
}

export async function generateMetadata(): Promise<Metadata> {
  if (!(await isAiEnabledForCurrentHeaders())) {
    return {};
  }

  return {
    title: 'AI Lesson Interface & Template Studio',
    description:
      'Token-efficient Markdown/JSON lesson endpoints for web-based AI models (Gemini, ChatGPT, Claude) plus a generic Certopology lesson authoring template with automatic visual diagram creation.',
  };
}

interface AiPageProps {
  searchParams?: Promise<{ topic?: string; tab?: string }>;
}

export default async function AiInterfacePage({ searchParams }: AiPageProps) {
  if (!(await isAiEnabledForCurrentHeaders())) {
    notFound();
  }

  const resolved = searchParams ? await searchParams : undefined;
  const topics = getAllTopicSummaries();
  const certs = getAllCertSummaries();

  const rawTab = resolved?.tab;
  const initialTab: AiHubTab =
    rawTab === 'template' || rawTab === 'studio' ? rawTab : 'fetch';

  return (
    <AiInterfaceHub
      topics={topics}
      certs={certs}
      initialTopicId={resolved?.topic}
      initialTab={initialTab}
    />
  );
}
