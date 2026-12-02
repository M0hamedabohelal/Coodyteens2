import { notFound } from 'next/navigation';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { LanguageClient } from '@/features/programming/pages/LanguageClient';

export default async function LanguagePage({
  params,
}: {
  params: Promise<{ languageId: string }>;
}) {
  const { languageId } = await params;

  const langExists = mockProgrammingLanguages.some((l) => l.id === languageId);

  if (!langExists) {
    notFound();
  }

  return <LanguageClient languageId={languageId} />;
}
