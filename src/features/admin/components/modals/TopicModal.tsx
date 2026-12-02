import React, { useState, useEffect } from 'react';
import { Topic } from '@/shared/types';
import { Modal } from '@/shared/ui/feedback/Modal';
import { Button } from '@/shared/ui/forms/Button';

export interface TopicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (topicData: {
    title: string;
    titleAr: string;
    description: string;
    durationMinutes: number;
    videoUrl: string;
    videoDuration: string;
    pdfUrl: string;
    pdfTitle: string;
    pdfPages: number;
    codeSnippet: string;
    codeLanguage: string;
    contentSections: Topic['contentSections'];
    topicNumber: number;
  }) => void;
  initialTopic?: Topic | null;
  languageName?: string;
}

export const TopicModal: React.FC<TopicModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialTopic,
  languageName,
}) => {
  const [title, setTitle] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [codeSnippet, setCodeSnippet] = useState('');

  useEffect(() => {
    if (initialTopic) {
      setTitle(initialTopic.title);
      setTitleAr(initialTopic.titleAr);
      setDescription(initialTopic.description);
      setDurationMinutes(initialTopic.durationMinutes);
      setCodeSnippet(initialTopic.codeSnippet || '');
    } else {
      setTitle('');
      setTitleAr('');
      setDescription('');
      setDurationMinutes(45);
      setCodeSnippet('# كود Python توضيحي للموضوع الجديد\n');
    }
  }, [initialTopic, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleAr.trim()) return;

    onSave({
      title: title || titleAr,
      titleAr: titleAr.trim(),
      description: description.trim(),
      durationMinutes,
      videoUrl: '',
      videoDuration: '',
      pdfUrl: '',
      pdfTitle: '',
      pdfPages: 0,
      codeSnippet: codeSnippet.trim(),
      codeLanguage: 'python',
      contentSections: [
        {
          id: `sec-${Date.now()}`,
          title: '1. المفاهيم الأساسية للموضوع',
          body: description || 'شرح نظري وتطبيقي للمفاهيم البرمجية المرتبطة.',
        },
      ],
      topicNumber: initialTopic ? initialTopic.topicNumber : 6,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialTopic ? 'تعديل الموضوع البرمجي' : 'إضافة موضوع برمجي جديد'}
      subtitle={languageName ? `مسار لغة: ${languageName}` : undefined}
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              عنوان الموضوع (بالعربية) <span className="text-[var(--danger)]">*</span>
            </label>
            <input
              type="text"
              required
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: القوائم وهياكل البيانات"
              className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              العنوان التقني (بالإنجليزية)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lists and Data Structures"
              className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              dir="ltr"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            المدة المقدرة للدراسة والتطبيق (دقيقة)
          </label>
          <input
            type="number"
            min="10"
            max="180"
            value={durationMinutes}
            onChange={(e) => setDurationMinutes(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            وصف الموضوع وأهميته البرمجية
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="شرح أهداف الموضوع البرمجي وتطبيقاته العملية..."
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-[var(--primary)] text-ink resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            مثال الكود البرمجي الرئيسي
          </label>
          <textarea
            rows={5}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="# Write Python code example here..."
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs font-mono bg-slate-900 text-emerald-300 resize-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            dir="ltr"
          />
        </div>

        <div className="flex items-center gap-3 pt-3 border-t border-line">
          <Button type="submit" variant="primary" fullWidth>
            {initialTopic ? 'حفظ التعديلات' : 'إضافة الموضوع'}
          </Button>
          <Button type="button" variant="outline" fullWidth onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
};
