import React, { useState, useEffect } from 'react';
import { Question } from '@/shared/types';
import { Modal } from '@/shared/ui/feedback/Modal';
import { Button } from '@/shared/ui/forms/Button';

export interface QuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (questionData: {
    text: string;
    options: string[];
    correctOptionIndex: number;
    explanation: string;
  }) => void;
  initialQuestion?: Question | null;
  targetTitle?: string;
}

export const QuestionModal: React.FC<QuestionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialQuestion,
  targetTitle,
}) => {
  const [text, setText] = useState('');
  const [options, setOptions] = useState<string[]>(['', '', '', '']);
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0);
  const [explanation, setExplanation] = useState('');

  useEffect(() => {
    if (initialQuestion) {
      setText(initialQuestion.text);
      setOptions([...initialQuestion.options]);
      setCorrectOptionIndex(initialQuestion.correctOptionIndex ?? 0);
      setExplanation(initialQuestion.explanation || '');
    } else {
      setText('');
      setOptions(['', '', '', '']);
      setCorrectOptionIndex(0);
      setExplanation('');
    }
  }, [initialQuestion, isOpen]);

  const handleOptionChange = (index: number, value: string) => {
    const next = [...options];
    next[index] = value;
    setOptions(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || options.some((o) => !o.trim())) return;

    onSave({
      text: text.trim(),
      options: options.map((o) => o.trim()),
      correctOptionIndex,
      explanation: explanation.trim(),
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialQuestion ? 'تعديل السؤال' : 'إضافة سؤال جديد لبنك الأسئلة'}
      subtitle={targetTitle ? `الارتباط: ${targetTitle}` : undefined}
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            نص السؤال <span className="text-[var(--danger)]">*</span>
          </label>
          <textarea
            rows={2}
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب نص السؤال بوضوح..."
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-ink mb-2">
            خيارات الإجابة المتعددة (حدد الإجابة الصحيحة بالدائرة){' '}
            <span className="text-[var(--danger)]">*</span>
          </label>
          <div className="space-y-2">
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2.5">
                <input
                  type="radio"
                  name="correctOption"
                  checked={correctOptionIndex === idx}
                  onChange={() => setCorrectOptionIndex(idx)}
                  className="w-4 h-4 text-primary accent-primary cursor-pointer shrink-0"
                />
                <input
                  type="text"
                  required
                  value={opt}
                  onChange={(e) => handleOptionChange(idx, e.target.value)}
                  placeholder={`الخيار ${idx + 1}`}
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs sm:text-sm text-ink transition-colors ${
                    correctOptionIndex === idx
                      ? 'border-primary bg-primary/5 font-semibold'
                      : 'border-line bg-[var(--surface)]'
                  }`}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            الشرح والتفسير النموذجي للحل
          </label>
          <textarea
            rows={2}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="توضيح السبب العلمي للإجابة الصحيحة للطلاب..."
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink resize-none"
          />
        </div>

        <div className="flex items-center gap-3 pt-3 border-t border-line">
          <Button type="submit" variant="primary" fullWidth>
            {initialQuestion ? 'حفظ التعديلات' : 'إضافة السؤال'}
          </Button>
          <Button type="button" variant="outline" fullWidth onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
};
