'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { FileText, Play, Terminal } from 'lucide-react';
import { ProgrammingLanguage, Topic } from '@/shared/types';
import { VideoPlayer } from '@/shared/media/video/VideoPlayer';
import { HeavyLoadFallback } from '@/shared/ui/feedback/HeavyLoadFallback';
import { isValidPdfUrl } from '@/shared/lib';

// Heavy client-only chunk: split out of the topic bundle, fetched on demand.
const PdfViewer = dynamic(
  () => import('@/shared/media/pdf/PdfViewer').then((m) => m.PdfViewer),
  {
    ssr: false,
    loading: () => (
      <HeavyLoadFallback label="جاري تحميل دليل الموضوع..." height="420px" />
    ),
  },
);

const CodePlayground = dynamic(
  () => import('@/features/programming/components/editor/CodePlayground').then((m) => m.CodePlayground),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] rounded-2xl bg-slate-900 border border-white/10 flex flex-col items-center justify-center gap-2 text-slate-300">
        <div className="w-6 h-6 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
        <span className="text-xs">جاري تحميل محرر الأكواد...</span>
      </div>
    ),
  },
);

interface TopicPracticeMediaProps {
  topic: Topic;
  language: ProgrammingLanguage;
  ideOpen: boolean;
  hasOpenedIde: boolean;
  onIdeOpenChange: (open: boolean) => void;
}

export const TopicPracticeMedia: React.FC<TopicPracticeMediaProps> = ({
  topic,
  language,
  ideOpen,
  hasOpenedIde,
  onIdeOpenChange,
}) => {
  const editorLanguage =
    topic.codeLanguage || (language.id === 'javascript' ? 'javascript' : 'python');

  return (
    <>
      {!topic.videoUrl && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2">
              <Terminal className="w-5 h-5 text-[var(--primary)]" />
              <span>التطبيق العملي بالمتصفح</span>
            </h2>
            <button
              type="button"
              onClick={() => onIdeOpenChange(!ideOpen)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                ideOpen
                  ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                  : 'bg-[var(--surface)] text-[var(--primary)] border-[var(--primary)]/40 hover:bg-[var(--primary-soft)]/40'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>{ideOpen ? 'إغلاق محرر الأكواد' : 'تجربة الكود في المحرر'}</span>
            </button>
          </div>

          {hasOpenedIde && ideOpen && (
            <div className="h-[440px]">
              <CodePlayground
                initialCode={topic.codeSnippet || ''}
                language={editorLanguage}
                storageKey={`topic_${topic.id}`}
              />
            </div>
          )}
        </section>
      )}

      {topic.videoUrl ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2">
              <Play className="w-5 h-5 text-[var(--primary)] fill-[var(--primary)]" />
              <span>فيديو الشرح</span>
            </h2>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--ink-muted)] font-mono">
                المدة: {topic.videoDuration}
              </span>
              <button
                type="button"
                onClick={() => onIdeOpenChange(!ideOpen)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  ideOpen
                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                    : 'bg-transparent text-[var(--primary)] border-[var(--primary)]/30 hover:bg-[var(--primary-soft)]/50'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>{ideOpen ? 'إغلاق المحرر' : 'فتح محرر الأكواد'}</span>
              </button>
            </div>
          </div>

          <VideoPlayer
            title={`${topic.titleAr}: تطبيق عملي`}
            duration={topic.videoDuration}
            videoUrl={topic.videoUrl}
            ideOpen={ideOpen}
            onIdeOpenChange={onIdeOpenChange}
            idePanel={
              hasOpenedIde ? (
                <CodePlayground
                  initialCode=""
                  language={editorLanguage}
                  storageKey={`topic_${topic.id}`}
                />
              ) : undefined
            }
          />
        </section>
      ) : null}

      {isValidPdfUrl(topic.pdfUrl) ? (
        <section id="pdf-section" className="space-y-3 scroll-mt-24">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--accent)]" />
              <span>دليل الموضوع البرمجي (PDF)</span>
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">{topic.pdfPages} صفحات</span>
          </div>

          <PdfViewer
            title={topic.pdfTitle}
            pdfUrl={topic.pdfUrl}
            pagesCount={topic.pdfPages}
            fileSize="2.8 MB"
          />
        </section>
      ) : null}
    </>
  );
};
