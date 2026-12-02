import React from 'react';
import { Check, Copy, PanelBottom, PanelRight, Play, RotateCcw, Terminal } from 'lucide-react';
import { Button } from '@/shared/ui/forms/Button';
import { useCodePlayground } from '@/features/programming/model/useCodePlayground';

export interface CodePlaygroundProps {
  initialCode?: string;
  language?: string;
  title?: string;
  className?: string;
  storageKey?: string;
}

export const CodePlayground: React.FC<CodePlaygroundProps> = ({
  initialCode = '',
  language = 'python',
  className = '',
  storageKey,
}) => {
  const {
    code,
    setCode,
    copied,
    isRunning,
    output,
    isSuccess,
    execTimeMs,
    consolePosition,
    setConsolePosition,
    consoleSize,
    dragging,
    bodyRef,
    textareaRef,
    gutterRef,
    handleEditorScroll,
    startDrag,
    onDrag,
    endDrag,
    handleCopy,
    handleReset,
    handleRun,
    handleKeyDown,
  } = useCodePlayground(initialCode, language, storageKey);

  const lineNumbers = Array.from({ length: Math.max(1, code.split('\n').length) }, (_, i) => i + 1);

  return (
    <div
      className={`rounded-2xl border border-line bg-slate-900 text-slate-100 overflow-hidden shadow-soft-lg flex flex-col h-full ${className}`}
    >
      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 me-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 bg-slate-800/60 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setConsolePosition('bottom')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                consolePosition === 'bottom'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Console في الأسفل"
              aria-label="Console في الأسفل"
            >
              <PanelBottom className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setConsolePosition('right')}
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                consolePosition === 'right'
                  ? 'bg-slate-700 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="Console على اليمين"
              aria-label="Console على اليمين"
            >
              <PanelRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={handleReset}
            title="استعادة الكود الافتراضي"
            className="flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'تم النسخ' : 'نسخ الكود'}</span>
          </button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleRun}
            disabled={isRunning}
            icon={<Play className="w-3.5 h-3.5 fill-white" />}
            className="py-1 px-3 text-xs bg-emerald-600 hover:bg-emerald-500"
          >
            {isRunning ? 'جاري التشغيل...' : 'تشغيل الكود'}
          </Button>
        </div>
      </div>

      <div
        ref={bodyRef}
        className={`flex-1 min-h-0 flex ${consolePosition === 'bottom' ? 'flex-col' : 'flex-row-reverse'} ${
          dragging ? 'select-none' : ''
        }`}
      >
        <div
          className="relative min-h-0 min-w-0 bg-slate-900 flex"
          dir="ltr"
          style={{ flex: '1 1 0%' }}
        >
          <div
            ref={gutterRef}
            aria-hidden="true"
            className="w-11 shrink-0 py-4 px-2 text-right font-mono text-[11px] leading-6 text-slate-500 bg-slate-950/60 border-r border-slate-800/80 select-none overflow-hidden"
          >
            {lineNumbers.map((n) => (
              <div key={n}>{n}</div>
            ))}
          </div>
          <div className="relative flex-1 min-w-0 min-h-0">
            <textarea
              ref={textareaRef}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onScroll={handleEditorScroll}
              onKeyDown={handleKeyDown}
              placeholder={
                language === 'python' ? '# اكتب كود Python هنا...' : '// اكتب كود JavaScript هنا...'
              }
              aria-label="محرر الكود"
              dir="ltr"
              className="absolute inset-0 w-full h-full bg-transparent text-emerald-300 placeholder:text-slate-500 font-mono text-xs sm:text-sm resize-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]/50 border-none selection:bg-primary/40 leading-6 p-4 ide-dark-scroll"
              spellCheck={false}
            />
          </div>
        </div>

        <div
          onPointerDown={startDrag}
          onPointerMove={onDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          title="اسحب لتغيير حجم الـ Console"
          className={`group shrink-0 touch-none select-none bg-slate-950 transition-colors hover:bg-primary/20 flex items-center justify-center ${
            consolePosition === 'bottom'
              ? 'h-1.5 cursor-row-resize border-y border-slate-800'
              : 'w-1.5 cursor-col-resize border-s border-slate-800'
          } ${dragging ? 'bg-primary/30' : ''}`}
        >
          <span
            className={`rounded-full bg-slate-700 group-hover:bg-slate-500 ${
              consolePosition === 'bottom' ? 'w-10 h-0.5' : 'h-10 w-0.5'
            }`}
          />
        </div>

        <div
          className="min-h-0 min-w-0 bg-black/90 flex flex-col"
          style={{ flex: `0 0 ${consoleSize}%` }}
        >
          <div className="shrink-0 flex items-center justify-between gap-2 text-slate-400 px-4 py-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-bold text-[11px] text-slate-300">Console</span>
              {isSuccess !== null && (
                <span
                  className={`text-xs px-1.5 py-0.5 rounded font-bold ${
                    isSuccess
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {isSuccess ? 'نجح' : 'خطأ'}
                </span>
              )}
            </div>
            {execTimeMs !== null && (
              <span dir="ltr" className="text-xs font-mono text-slate-400">
                {execTimeMs}ms
              </span>
            )}
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 font-mono text-xs ide-dark-scroll">
            {output ? (
              <pre
                dir="ltr"
                className={`whitespace-pre-wrap leading-5 ${
                  isSuccess === false ? 'text-rose-300' : 'text-slate-200'
                }`}
              >
                {output}
              </pre>
            ) : (
              <span dir="ltr" className="text-slate-500 select-none">
                $ _&nbsp;&nbsp;{isRunning ? 'جاري التشغيل...' : 'Ctrl+Enter للتشغيل وعرض المخرجات'}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
