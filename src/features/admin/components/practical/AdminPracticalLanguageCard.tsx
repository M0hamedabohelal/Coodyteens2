import React from 'react';
import { Clock, Code2, Edit2, Layers, Plus, Sparkles, Trash2 } from 'lucide-react';
import { ProgrammingLanguage, Topic } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';

interface AdminPracticalLanguageCardProps {
  language: ProgrammingLanguage;
  onAddTopic: (langId: string) => void;
  onEditTopic: (langId: string, topic: Topic) => void;
  onDeleteTopic: (topic: Topic) => void;
}

export const AdminPracticalLanguageCard: React.FC<AdminPracticalLanguageCardProps> = ({
  language,
  onAddTopic,
  onEditTopic,
  onDeleteTopic,
}) => (
  <Card
    padding="lg"
    className="border border-[var(--line)] bg-[var(--surface)] space-y-4"
  >
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--line)]">
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-accent-soft text-accent font-mono font-bold text-xs flex items-center justify-center shrink-0">
          {language.name === 'Python'
            ? 'Py'
            : language.name === 'JavaScript'
              ? 'JS'
              : language.name === 'Scratch'
                ? 'Sc'
                : 'HTML'}
        </span>
        <div>
          <h4 className="text-sm sm:text-base font-bold text-ink dark:text-white">
            مسار {language.nameAr}
          </h4>
          <p className="text-xs text-ink-muted line-clamp-1 max-w-lg">{language.description}</p>
        </div>
      </div>
      <Button
        variant="primary"
        size="sm"
        icon={<Plus className="w-4 h-4" />}
        onClick={() => onAddTopic(language.id)}
      >
        إضافة موضوع
      </Button>
    </div>

    {language.topics.length === 0 ? (
      <div className="py-8 text-center space-y-2">
        <Code2 className="w-8 h-8 text-[var(--ink-muted)] mx-auto" />
        <p className="text-xs font-bold text-ink-muted">لا توجد موضوعات بعد في هذا المسار</p>
        <p className="text-xs text-ink-muted">ابدأ بإضافة أول موضوع برمجي لهذا الترم</p>
      </div>
    ) : (
      <div className="divide-y divide-line/60">
        {language.topics.map((topic, index) => (
          <div
            key={topic.id}
            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--bg-alt)]/70 p-3 rounded-xl transition-colors"
          >
            <div className="flex items-start gap-3.5">
              <span className="w-8 h-8 rounded-xl bg-accent-soft text-accent font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {index + 1}
              </span>

              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-sm sm:text-base font-bold text-ink dark:text-white">
                    {topic.titleAr}
                  </h4>
                  <span className="text-xs text-ink-muted">({topic.title})</span>
                </div>

                <p className="text-xs text-ink-muted line-clamp-1 max-w-xl">
                  {topic.description}
                </p>

                <div className="flex items-center gap-4 text-xs text-ink-muted pt-1">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[var(--ink-muted)]" />
                    {topic.durationMinutes} دقيقة
                  </span>
                  <span className="flex items-center gap-1">
                    <Layers className="w-3 h-3 text-primary" />
                    {topic.contentSections.length} أجزاء
                  </span>
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-accent" />
                    أسئلة تراكمية (1–{topic.topicNumber})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button
                onClick={() => onEditTopic(language.id, topic)}
                className="p-2 rounded-xl text-[var(--ink-muted)] hover:text-accent hover:bg-accent-soft dark:hover:bg-[var(--bg-alt)] transition-colors"
                title="تعديل الموضوع"
              >
                <Edit2 className="w-4 h-4" />
              </button>

              <button
                onClick={() => onDeleteTopic(topic)}
                className="p-2 rounded-xl text-[var(--ink-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 transition-colors"
                title="حذف الموضوع"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </Card>
);
