import React, { useState, useEffect } from 'react';
import { Lesson } from '@/shared/types';
import { Modal } from '@/shared/ui/feedback/Modal';
import { Button } from '@/shared/ui/forms/Button';

export interface LessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (lessonData: {
    title: string;
    description: string;
    durationMinutes: number;
    videoUrl: string;
    videoDuration: string;
    pdfUrl: string;
    pdfTitle: string;
    pdfPages: number;
    pdfSize: string;
    lessonNumber: number;
  }) => void;
  initialLesson?: Lesson | null;
  unitTitle?: string;
}

export const LessonModal: React.FC<LessonModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialLesson,
  unitTitle,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lessonNumber, setLessonNumber] = useState(1);
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [videoUrl, setVideoUrl] = useState('');
  const [pdfTitle, setPdfTitle] = useState('');

  useEffect(() => {
    if (initialLesson) {
      setTitle(initialLesson.title);
      setDescription(initialLesson.description);
      setLessonNumber(initialLesson.lessonNumber);
      setDurationMinutes(initialLesson.durationMinutes);
      setVideoUrl(initialLesson.videoUrl);
      setPdfTitle(initialLesson.pdfTitle);
    } else {
      setTitle('');
      setDescription('');
      setLessonNumber(5);
      setDurationMinutes(30);
      setVideoUrl('');
      setPdfTitle('');
    }
  }, [initialLesson, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const cleanVideoUrl = videoUrl.trim();
    onSave({
      title: title.trim(),
      description: description.trim(),
      lessonNumber,
      durationMinutes,
      videoUrl: cleanVideoUrl,
      videoDuration: cleanVideoUrl ? `${durationMinutes}:00` : '',
      pdfUrl: '',
      pdfTitle: '',
      pdfPages: 0,
      pdfSize: '',
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialLesson ? 'تعديل بيانات الدرس' : 'إضافة درس جديد للوحدة'}
      subtitle={unitTitle ? `الوحدة المستهدفة: ${unitTitle}` : undefined}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            عنوان الدرس <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: مبادئ التشفير المتماثل"
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-[var(--primary)] text-ink"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              رقم الدرس في الوحدة
            </label>
            <input
              type="number"
              min="1"
              max="20"
              value={lessonNumber}
              onChange={(e) => setLessonNumber(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">
              المدة التقديرية (دقيقة)
            </label>
            <input
              type="number"
              min="5"
              max="120"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            رابط الفيديو التعليمي (Video URL)
          </label>
          <input
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink font-mono focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            اسم ملف الملخص (PDF Summary)
          </label>
          <input
            type="text"
            value={pdfTitle}
            onChange={(e) => setPdfTitle(e.target.value)}
            placeholder="ملخص الدرس.pdf"
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            شرح تفصيلي وملاحظات الدرس
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="وصف مختصر لمحتوى الدرس وأهم نقاطه..."
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-[var(--primary)] text-ink resize-none"
          />
        </div>

        <div className="flex items-center gap-3 pt-3 border-t border-line">
          <Button type="submit" variant="primary" fullWidth>
            {initialLesson ? 'حفظ التعديلات' : 'إضافة الدرس'}
          </Button>
          <Button type="button" variant="outline" fullWidth onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
};
