import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-bg text-ink">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <span className="text-7xl font-title font-bold text-primary block">404</span>
          <h1 className="text-2xl font-title font-bold text-ink">الصفحة غير موجودة</h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            عذراً، الرابط الذي تحاول الوصول إليه غير متاح أو تم نقله. يمكنك العودة إلى الصفحة
            الرئيسية أو استعراض المنهج.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-6 py-3 rounded-btn bg-primary hover:bg-primary-hover text-surface font-title font-semibold text-sm transition-colors shadow-nile-1"
          >
            الرئيسية
          </Link>
          <Link
            href="/curriculum"
            className="px-6 py-3 rounded-btn bg-surface hover:bg-bg-alt text-ink font-title font-semibold text-sm border border-line transition-colors"
          >
            المنهج الدراسي
          </Link>
        </div>
      </div>
    </div>
  );
}
