import React from 'react';
import { Topic, ProgrammingLanguage } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';
import { Button } from '@/shared/ui/forms/Button';
import { Video, FileText, Lock, Play, Clock, Code2, BookOpen } from 'lucide-react';
import { LessonIcon } from '@/shared/icons/LessonIcon';
import { isValidPdfUrl } from '@/shared/lib';

export interface TopicCardProps {
  topic: Topic;
  language: ProgrammingLanguage;
  isCompleted: boolean;
  isLocked: boolean;
  onSelectTopic: (topic: Topic) => void;
  onQuiz?: (topic: Topic) => void;
  onOpenPdf?: (topic: Topic) => void;
}

export const TopicCard: React.FC<TopicCardProps> = ({
  topic,
  isCompleted,
  isLocked,
  onSelectTopic,
  onQuiz,
  onOpenPdf,
}) => {
  const hasRealVideo = Boolean(topic.videoUrl);
  const hasRealPdf = isValidPdfUrl(topic.pdfUrl);
  return (
    <Card
      padding="md"
      hoverable={!isLocked}
      className={`transition-all duration-200 border ${
        isCompleted
          ? 'border-[var(--success)]/40 bg-[var(--surface)]'
          : isLocked
            ? 'bg-[var(--bg-alt)]/75 border-[var(--line)]'
            : 'border-[var(--primary)] ring-2 ring-[var(--primary)]/15 bg-[var(--surface)]'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Topic Info */}
        <div className="flex items-start gap-3.5">
          {/* Status Indicator Icon */}
          <div className="shrink-0 mt-0.5">
            {isCompleted ? (
              <div className="w-9 h-9 rounded-xl bg-[var(--success)]/12 text-[var(--success)] flex items-center justify-center">
                <LessonIcon className="w-5 h-5" />
              </div>
            ) : isLocked ? (
              <div className="w-9 h-9 rounded-xl bg-[var(--bg-alt)] text-[var(--ink-muted)] border border-[var(--line)] flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
                <LessonIcon className="w-5 h-5" />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-xs font-bold text-[var(--ink-muted)]">
                الموضوع {topic.topicNumber}
              </span>
              {!isCompleted && !isLocked && (
                <Badge variant="primary" size="sm">
                  متاح الآن
                </Badge>
              )}
            </div>

            <h3
              className={`text-sm sm:text-base font-bold transition-colors ${
                isLocked
                  ? 'text-[var(--ink-muted)]'
                  : 'text-[var(--ink)] hover:text-[var(--primary)]'
              }`}
            >
              {topic.titleAr}
            </h3>

            {/* Media Indicators */}
            <div className="flex items-center gap-3 mt-2.5 text-xs text-[var(--ink-muted)] flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                {topic.durationMinutes} دقيقة
              </span>
              {hasRealVideo ? (
                <span className="flex items-center gap-1">
                  <Video className="w-3.5 h-3.5 text-[var(--primary)]" />
                  فيديو تطبيقي
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Code2 className="w-3.5 h-3.5 text-[var(--primary)]" />
                  تطبيق كود تفاعلي
                </span>
              )}
              {hasRealPdf ? (
                <span className="flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-[var(--accent)]" />
                  ملخص PDF
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                  شرح وأمثلة تطبيقية
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons: pill row — Watch / PDF / Questions */}
        <div className="shrink-0 self-end sm:self-center w-full sm:w-auto">
          {isLocked ? (
            <Button
              variant="ghost"
              size="sm"
              disabled
              fullWidth
              icon={<Lock className="w-3.5 h-3.5" />}
              className="text-[var(--ink-muted)]"
            >
              أكمل السابق أولاً
            </Button>
          ) : (
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="primary"
                size="sm"
                icon={<Play className="w-3.5 h-3.5 fill-current" />}
                onClick={() => onSelectTopic(topic)}
                className="!rounded-full !px-4"
              >
                متابعة الدرس
              </Button>

              {hasRealPdf && onOpenPdf && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={<FileText className="w-3.5 h-3.5 text-[var(--primary)]" />}
                  onClick={() => onOpenPdf(topic)}
                  className="!rounded-full !px-4"
                >
                  ملف PDF
                </Button>
              )}

              {onQuiz && (
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Clock className="w-3.5 h-3.5 text-primary" />}
                  onClick={() => onQuiz(topic)}
                  className="!rounded-full !px-4"
                >
                  حل الأسئلة
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
