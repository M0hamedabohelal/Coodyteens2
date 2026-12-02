import React from 'react';
import { Globe, Terminal, Trash2 } from 'lucide-react';
import type { LanguageMeta, SupportedLanguage } from './languages';

interface ConsolePaneProps {
  selectedLang: SupportedLanguage;
  currentLang: LanguageMeta;
  currentCode: string;
  activeTab: 'console' | 'preview';
  output: string | null;
  isSuccess: boolean | null;
  execTimeMs: number | null;
  consoleSize: number;
  onChangeTab: (tab: 'console' | 'preview') => void;
  onClearOutput: () => void;
}

export const ConsolePane: React.FC<ConsolePaneProps> = ({
  selectedLang,
  currentLang,
  currentCode,
  activeTab,
  output,
  isSuccess,
  execTimeMs,
  consoleSize,
  onChangeTab,
  onClearOutput,
}) => {
  return (
    <div
      className="min-h-0 min-w-0 flex flex-col bg-[#0A0E18] overflow-hidden"
      style={{ flex: `0 0 ${consoleSize}%` }}
    >
      <div className="bg-[#0D121F] px-3 py-2 border-b border-slate-800/80 flex flex-row-reverse items-center justify-between gap-2 select-none">
        <div className="flex items-center gap-1.5" dir="ltr">
          <button
            type="button"
            onClick={() => onChangeTab('console')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
              activeTab === 'console'
                ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-xs'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Console</span>
          </button>

          {selectedLang === 'html' && (
            <button
              type="button"
              onClick={() => onChangeTab('preview')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                activeTab === 'preview'
                  ? 'bg-slate-800 text-sky-400 border border-slate-700 shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>معاينة حية (Live)</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {execTimeMs !== null && (
            <span className="text-xs font-mono text-slate-300 px-2 py-0.5 rounded bg-slate-800/60 border border-slate-700/50">
              {execTimeMs}ms
            </span>
          )}

          {isSuccess !== null && (
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded ${
                isSuccess
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
              }`}
            >
              {isSuccess ? '✓ تم بنجاح' : ' خطأ في الكود'}
            </span>
          )}

          {output && (
            <button
              type="button"
              onClick={onClearOutput}
              title="مسح شاشة المخرجات"
              aria-label="مسح شاشة المخرجات"
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 font-mono text-xs relative ide-dark-scroll">
        {activeTab === 'preview' && selectedLang === 'html' ? (
          <div className="w-full h-full bg-white rounded-xl overflow-hidden shadow-inner">
            <iframe
              srcDoc={currentCode}
              title="Live Web Preview"
              sandbox="allow-scripts"
              className="w-full h-full border-0"
            />
          </div>
        ) : output ? (
          <pre
            dir="ltr"
            className="whitespace-pre-wrap font-mono leading-relaxed text-slate-200 select-text selection:bg-emerald-500/30"
          >
            {output}
          </pre>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-2 py-8 select-none">
            <div className="w-10 h-10 rounded-xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-center text-slate-400">
              <Terminal className="w-5 h-5 text-emerald-400/70" />
            </div>
            <p className="text-xs text-slate-400 font-body">
              اضغط على زر <strong className="text-emerald-400 font-bold">تشغيل</strong> أو اختصار{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-300">
                Ctrl + Enter
              </kbd>{' '}
              لعرض المخرجات هنا
            </p>
            <span className="text-[11px] text-slate-500 font-body">
              يدعم تشغيل {currentLang.nameAr} فورياً بدقة متناهية
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
