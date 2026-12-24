import type { Metadata } from 'next';
import {
  getAllCertSummaries,
  getAllTopicSummaries,
} from '@/lib/ai-lesson-exporter';
import {
  AiInterfaceHub,
  type AiHubTab,
} from '@/components/ai/AiInterfaceHub';

export const metadata: Metadata = {
  title: 'AI Lesson Interface & Template Studio',
  description:
    'Token-efficient Markdown/JSON lesson endpoints for web-based AI models (Gemini, ChatGPT, Claude) plus a generic Certopology lesson authoring template with automatic visual diagram creation.',
};

interface AiPageProps {
  searchParams?: Promise<{ topic?: string; tab?: string }>;
}

export default async function AiInterfacePage({ searchParams }: AiPageProps) {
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
