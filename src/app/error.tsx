'use client';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-bg text-ink">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-xl font-title font-bold text-ink">حدث خطأ غير متوقع</h1>
          <p className="text-xs text-ink-muted leading-relaxed">
            نعتذر عن هذا الخطأ المؤقت. يرجى المحاولة مرة أخرى أو العودة للصفحة الرئيسية.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-btn bg-primary hover:bg-primary-hover text-surface font-title font-semibold text-xs transition-colors shadow-nile-1 cursor-pointer"
          >
            إعادة المحاولة
          </button>
          <a
            href="/"
            className="px-5 py-2.5 rounded-btn bg-surface hover:bg-bg-alt text-ink font-title font-semibold text-xs border border-line transition-colors"
          >
            الرئيسية
          </a>
        </div>
      </div>
    </div>
  );
}
