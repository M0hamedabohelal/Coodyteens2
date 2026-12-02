import React from 'react';
import { BookMarked, Sparkles } from 'lucide-react';

interface PdfDocumentSheetProps {
  title: string;
  currentPage: number;
  pagesCount: number;
  zoomLevel: number;
  nightReading: boolean;
}

export const PdfDocumentSheet: React.FC<PdfDocumentSheetProps> = ({
  title,
  currentPage,
  pagesCount,
  zoomLevel,
  nightReading,
}) => (
  <div
    style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
    className={`w-full max-w-2xl shadow-lg rounded-panel border p-8 sm:p-12 min-h-[550px] transition-all duration-200 select-none text-start font-body ${
      nightReading
        ? 'bg-[#0E1713] text-[#EAE4D7] border-[#24352D]'
        : 'bg-[var(--surface)] border-[var(--line)]'
    }`}
  >
    <div className="border-b-2 border-[var(--primary)]/20 pb-4 mb-6 flex items-center justify-between">
      <div>
        <span className="text-xs font-heading font-semibold text-[var(--primary)] tracking-wide">
          جمهورية مصر العربية • وزارة التربية والتعليم
        </span>
        <h3 className="text-base font-heading font-bold text-[var(--ink)] mt-0.5">{title}</h3>
      </div>
      <div className="w-10 h-10 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center font-bold text-xs font-mono">
        {currentPage}
      </div>
    </div>

    <div className="space-y-4 text-xs sm:text-sm text-[var(--ink)] leading-relaxed">
      <div className="p-3.5 bg-[var(--primary-soft)]/50 rounded-xl border-s-4 border-[var(--primary)] flex items-start gap-2.5">
        <BookMarked className="w-4 h-4 text-[var(--primary)] shrink-0 mt-0.5" />
        <p className="font-heading font-bold text-[var(--primary)] text-xs sm:text-sm">
          المفاهيم الجوهرية للدرس (القسم {currentPage} من المنهج المقرّر)
        </p>
      </div>

      <p className="text-[var(--ink-muted)] text-xs sm:text-sm leading-relaxed">
        تم إعداد هذا الملخص التعليمي بواسطة نخبة من موجهي الحاسب الآلي وتكنولوجيا المعلومات لتغطية
        نواتج التعلم المستهدفة طبقاً لكتيب المفاهيم المعتمد للثانوية العامة.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-4">
        <div className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--surface)]">
          <h5 className="font-heading font-bold text-[var(--ink)] text-xs mb-1">
            ١. التعريفات والمصطلحات
          </h5>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            البيانات (Data) هي المدخلات الرقمية الخام، بينما المعلومات (Information) هي المخرجات ذات
            الدلالة بعد إتمام دورة المعالجة.
          </p>
        </div>
        <div className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--surface)]">
          <h5 className="font-heading font-bold text-[var(--ink)] text-xs mb-1">
            ٢. نواتج التعلم المستهدفة
          </h5>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            فهم دورة حياة معالجة البيانات، والتمييز بين وحدات الإدخال والإخراج ووسائط التخزين
            الثانوية.
          </p>
        </div>
      </div>

      <div className="p-3.5 bg-[var(--gold)]/10 rounded-xl border border-[var(--gold)]/20 text-[var(--gold-ink)] text-xs flex items-start gap-2">
        <Sparkles className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" />
        <span>
          <strong>تنبيه هام للاختبار:</strong> ركّز على جداول التتبع والتمييز الدقيق بين المعاملات
          المنطقية وحساب مساحة الذاكرة المخصصة.
        </span>
      </div>
    </div>

    <div className="mt-12 pt-4 border-t border-[var(--line)] flex items-center justify-between text-xs text-[var(--ink-muted)] font-mono">
      <span>منصة CodyTeens التعليمية • كتيب المفاهيم المعتمد</span>
      <span>
        الصفحة {currentPage} من {pagesCount}
      </span>
    </div>
  </div>
);
