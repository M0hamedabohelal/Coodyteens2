import { isValidPdfUrl } from '@/shared/lib';
import { PdfDocumentSheet } from '@/shared/media/pdf/PdfDocumentSheet';
import { Button } from '@/shared/ui/forms/Button';
import { Card } from '@/shared/ui/layout/Card';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Maximize2,
  Minimize2,
  Moon,
  Printer,
  Sparkles,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

export interface PdfViewerProps {
  title: string;
  pdfUrl?: string;
  pagesCount?: number;
  fileSize?: string;
  className?: string;
}

export const PdfViewer: React.FC<PdfViewerProps> = ({
  title,
  pdfUrl,
  pagesCount = 8,
  className = '',
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showViewer, setShowViewer] = useState(true);
  const [nightReading, setNightReading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    const el = viewerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
  };

  const handleDownload = () => {
    if (isValidPdfUrl(pdfUrl)) {
      window.open(pdfUrl, '_blank');
    } else {
      setDownloadNotice(
        'ملف PDF الأصلي المطبوع قيد الاعتماد من التوجيه — تصفح المفاهيم الأساسية عبر المعاينة التفاعلية أدناه.',
      );
      setTimeout(() => setDownloadNotice(null), 5000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      ref={viewerRef}
      className={isFullscreen ? 'bg-[var(--bg)] p-4 overflow-y-auto h-screen' : ''}
    >
      <Card
        padding="none"
        className={`rounded-card border border-[var(--line)] bg-[var(--surface)] overflow-hidden shadow-xs ${className}`}
      >
        <div className="p-4 sm:p-5 bg-[var(--surface)] border-b border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 border border-[var(--accent)]/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-heading font-semibold text-[var(--accent)]">
                  ملخص دراسي
                </span>
                <span className="text-xs bg-[var(--bg-alt)] text-[var(--ink-muted)] px-2 py-0.5 rounded-full font-heading font-medium">
                  معاينة تفاعلية
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-heading font-bold text-[var(--ink)] truncate max-w-md">
                {title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              icon={<Eye className="w-4 h-4" />}
              onClick={() => setShowViewer(!showViewer)}
              className="text-xs font-heading"
            >
              {showViewer ? 'إخفاء المعاينة' : 'عرض الملخص'}
            </Button>

            {isValidPdfUrl(pdfUrl) ? (
              <Button
                variant="primary"
                size="sm"
                icon={<Download className="w-4 h-4" />}
                onClick={handleDownload}
                className="text-xs font-heading"
              >
                تحميل الملخص
              </Button>
            ) : (
              <span className="text-[11px] font-heading font-medium text-[var(--ink-muted)] bg-[var(--bg-alt)] px-3 py-1.5 rounded-lg border border-[var(--line)]">
                نسخة الطباعة قيد التجهيز
              </span>
            )}
          </div>
        </div>

        {downloadNotice && (
          <div className="p-3 bg-[var(--gold)]/10 border-b border-[var(--gold)]/20 text-[var(--gold-ink)] text-xs flex items-center gap-2 animate-fade-in font-body">
            <Sparkles className="w-4 h-4 shrink-0 text-[var(--gold)]" />
            <span>{downloadNotice}</span>
          </div>
        )}

        {showViewer && (
          <div className="bg-[var(--bg-alt)]/60 p-4 sm:p-6 flex flex-col items-center">
            <div className="bg-[var(--surface)] rounded-xl shadow-xs border border-[var(--line)] px-4 py-2 mb-4 flex items-center justify-between gap-4 w-full max-w-2xl text-xs text-[var(--ink-muted)] font-heading font-medium">
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="p-1 rounded-md hover:bg-[var(--bg-alt)] disabled:opacity-40 transition-colors cursor-pointer"
                  title="الصفحة السابقة"
                >
                  <ChevronRight className="w-4 h-4 rtl:rotate-0" />
                </button>
                <span className="font-semibold text-[var(--ink)]">
                  صفحة {currentPage} من {pagesCount}
                </span>
                <button
                  disabled={currentPage >= pagesCount}
                  onClick={() => setCurrentPage((p) => Math.min(pagesCount, p + 1))}
                  className="p-1 rounded-md hover:bg-[var(--bg-alt)] disabled:opacity-40 transition-colors cursor-pointer"
                  title="الصفحة التالية"
                >
                  <ChevronLeft className="w-4 h-4 rtl:rotate-0" />
                </button>
              </div>

              <div className="flex items-center gap-2 border-s border-[var(--line)] ps-3">
                <button
                  onClick={() => setZoomLevel((z) => Math.max(80, z - 10))}
                  className="p-1 rounded-md hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                  title="تصغير"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs font-bold text-[var(--ink)]">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
                  className="p-1 rounded-md hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                  title="تكبير"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5 border-s border-[var(--line)] ps-3">
                <button
                  type="button"
                  onClick={() => setNightReading((v) => !v)}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    nightReading
                      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                      : 'hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                  title={nightReading ? 'الوضع العادي للقراءة' : 'وضع القراءة الليلي المريح للعين'}
                  aria-label="تبديل وضع القراءة الليلي"
                >
                  {nightReading ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="p-1.5 rounded-md hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors cursor-pointer"
                  title={isFullscreen ? 'الخروج من وضع التركيز' : 'وضع التركيز (ملء الشاشة)'}
                  aria-label={isFullscreen ? 'الخروج من وضع التركيز' : 'وضع التركيز'}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="p-1.5 rounded-md hover:bg-[var(--bg-alt)] text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors hidden sm:block cursor-pointer"
                  title="طباعة الملخص"
                >
                  <Printer className="w-4 h-4" />
                </button>
              </div>
            </div>

            <PdfDocumentSheet
              title={title}
              currentPage={currentPage}
              pagesCount={pagesCount}
              zoomLevel={zoomLevel}
              nightReading={nightReading}
            />
          </div>
        )}
      </Card>
    </div>
  );
};
