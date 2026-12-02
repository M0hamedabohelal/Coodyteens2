import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';
import { Button } from '../forms/Button';
import { logger } from '@/shared/lib/logger';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error('Uncaught error inside ErrorBoundary:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.hash = '/';
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-bg font-body text-ink text-start">
          <div
            role="alert"
            className="w-full max-w-lg p-5 sm:p-8 bg-surface rounded-card border border-line shadow-soft-lg space-y-5 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-[var(--danger)]/10 text-[var(--danger)] mx-auto flex items-center justify-center shadow-sm">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
                عذراً، حدث خطأ غير متوقع
              </h1>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                واجه النظام مشكلة مؤقتة أثناء معالجة الصفحة. لقد تم تسجيل تفاصيل الخطأ لضمان استقرار
                تجربتك التعليمية.
              </p>
            </div>

            {this.state.error && (
              <div
                className="p-3 bg-bg-alt rounded-xl text-left font-mono text-[11px] text-[var(--ink-muted)] overflow-x-auto"
                dir="ltr"
              >
                {this.state.error.message}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                variant="primary"
                onClick={this.handleReset}
                icon={<RotateCcw className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                إعادة تحميل الصفحة
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  window.location.hash = '/';
                }}
                icon={<Home className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                العودة للرئيسية
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
