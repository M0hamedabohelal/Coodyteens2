'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { BookOpen, FileText, Play } from 'lucide-react';
import { Lesson } from '@/shared/types';
import { VideoPlayer } from '@/shared/media/video/VideoPlayer';
import { HeavyLoadFallback } from '@/shared/ui/feedback/HeavyLoadFallback';
import { isValidPdfUrl } from '@/shared/lib';

// Heavy client-only chunk: split out of the lesson bundle, fetched on demand.
const PdfViewer = dynamic(
  () => import('@/shared/media/pdf/PdfViewer').then((m) => m.PdfViewer),
  {
    ssr: false,
    loading: () => (
      <HeavyLoadFallback label="جاري تحميل ملخص الدرس..." height="420px" />
    ),
  },
);

interface LessonContentSectionsProps {
  lesson: Lesson;
}

export const LessonContentSections: React.FC<LessonContentSectionsProps> = ({ lesson }) => (
  <>
    <section className="rounded-card bg-[var(--surface)] border border-[var(--line)] p-5 sm:p-8 shadow-nile-1 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)] flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[var(--primary)]" />
          <span>محاور الدرس ونواتج التعلم</span>
        </h2>
        <span className="text-xs font-heading font-semibold px-3 py-1 rounded-full bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)]">
          {lesson.questions.length} أسئلة تقييم تفاعلية
        </span>
      </div>
      <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-[1.85]">
        {lesson.description}
      </p>
    </section>

    {lesson.videoUrl ? (
      <section id="video-section" className="space-y-4 scroll-mt-24">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)] flex items-center gap-2">
            <Play className="w-5 h-5 text-[var(--primary)] fill-[var(--primary)] rtl:rotate-180" />
            <span>فيديو الدرس</span>
          </h2>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono text-[var(--ink-muted)] hidden sm:inline">
              المدة: {lesson.durationMinutes} دقيقة
            </span>
          </div>
        </div>

        <VideoPlayer
          title={lesson.title}
          duration={lesson.videoDuration}
          videoUrl={lesson.videoUrl}
        />
      </section>
    ) : null}

    {isValidPdfUrl(lesson.pdfUrl) ? (
      <section id="summary-section" className="space-y-4 scroll-mt-24">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-heading font-bold text-[var(--ink)] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--accent)]" />
            <span>ملخص الدرس وكتيب المفاهيم</span>
          </h2>
        </div>

        <PdfViewer
          title={lesson.pdfTitle}
          pdfUrl={lesson.pdfUrl}
          pagesCount={lesson.pdfPages}
          fileSize={lesson.pdfSize}
        />
      </section>
    ) : null}
  </>
);
