import React from 'react';
import { Clock, Maximize2, Minimize2, Sparkles, Video } from 'lucide-react';

interface VideoFallbackViewProps {
  title: string;
  duration: string;
  className: string;
  isFullscreen: boolean;
  sideBySide: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  onToggleFullscreen: () => void;
  ideFab: React.ReactNode;
  ideAside: React.ReactNode;
}

export const VideoFallbackView: React.FC<VideoFallbackViewProps> = ({
  title,
  duration,
  className,
  isFullscreen,
  sideBySide,
  containerRef,
  onToggleFullscreen,
  ideFab,
  ideAside,
}) => (
  <div
    ref={containerRef}
    className={`rounded-card border border-[var(--line)] bg-[var(--surface)] overflow-hidden shadow-md ${className} ${
      isFullscreen ? 'rounded-none border-0 bg-slate-950' : ''
    }`}
  >
    <div
      className={`${sideBySide ? 'grid grid-cols-1 lg:grid-cols-3 items-stretch' : ''} ${
        isFullscreen ? 'h-full grid-rows-[minmax(0,1fr)]' : ''
      }`}
    >
      <div
        className={`${sideBySide ? 'lg:col-span-2 min-w-0' : ''} ${isFullscreen ? 'h-full min-h-0' : ''}`}
      >
        <div
          className={`relative w-full bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 sm:p-10 flex flex-col items-center justify-center text-center ${
            isFullscreen ? 'h-full' : 'aspect-video'
          }`}
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mb-4 shadow-lg">
            <Video className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--gold)]/10 border border-[var(--gold)]/20 text-[var(--gold-ink)] text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>فيديو الشرح المعتمد قيد الإعداد النهائي</span>
          </div>

          <h3 className="text-base sm:text-xl font-heading font-bold text-white max-w-lg mb-2">
            {title}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 max-w-md leading-relaxed font-body">
            يجري حالياً تجهيز ورفع تسجيلات الشرح الرقمي المعتمدة بدقة عالية وفق أحدث تعديلات وزارة
            التربية والتعليم. يمكنك الآن دراسة الشرح التفصيلي والملخص التفاعلي أدناه وخوض الاختبار
            التقييمي.
          </p>

          <div className="mt-4 flex items-center gap-4 text-xs text-slate-400 font-body">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              المدة المقدرة: {duration}
            </span>
            <span>•</span>
            <span className="text-emerald-400 font-medium">
              الشرح النظري والأسئلة متاحة بالكامل
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="absolute bottom-4 start-4 z-10 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm transition-colors cursor-pointer"
            title={isFullscreen ? 'الخروج من ملء الشاشة' : 'ملء الشاشة'}
            aria-label={isFullscreen ? 'الخروج من ملء الشاشة' : 'ملء الشاشة'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {ideFab}
        </div>
      </div>

      {ideAside}
    </div>
  </div>
);
