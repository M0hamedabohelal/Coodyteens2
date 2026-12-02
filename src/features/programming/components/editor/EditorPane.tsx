import React, { useRef } from 'react';
import { Code2, Sparkles } from 'lucide-react';
import type { LanguageMeta } from './languages';

interface EditorPaneProps {
  currentLang: LanguageMeta;
  currentCode: string;
  savedNotice: boolean;
  onChangeCode: (code: string) => void;
  onApplyTemplate: (code: string) => void;
  onRun: () => void;
}

export const EditorPane: React.FC<EditorPaneProps> = ({
  currentLang,
  currentCode,
  savedNotice,
  onChangeCode,
  onApplyTemplate,
  onRun,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const lineCount = Math.max(1, currentCode.split('\n').length);
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const spaces = '    ';
      const newCode = currentCode.substring(0, start) + spaces + currentCode.substring(end);
      onChangeCode(newCode);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + spaces.length;
      }, 0);
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun();
    }
  };

  return (
    <div
      className="min-h-0 min-w-0 flex flex-col bg-[#080C14] overflow-hidden"
      style={{ flex: '1 1 0%' }}
      dir="ltr"
    >
      <div className="bg-[#0B0F19] px-3 py-2 border-b border-slate-800/60 flex items-center justify-between gap-2 flex-wrap text-xs text-slate-400 font-mono select-none">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-slate-800 text-emerald-400 border border-slate-700 shadow-xs">
            <Code2 className="w-3.5 h-3.5" />
            <span>{currentLang.fileName}</span>
          </span>
          {currentLang.templates.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap" dir="rtl">
              <span className="text-[11px] text-slate-500 flex items-center gap-1 font-body">
                <Sparkles className="w-3 h-3 text-amber-400" />
                أمثلة جاهزة:
              </span>
              {currentLang.templates.map((tpl) => (
                <button
                  key={tpl.title}
                  type="button"
                  onClick={() => onApplyTemplate(tpl.code)}
                  className="px-2 py-0.5 rounded-md bg-slate-800/70 hover:bg-slate-700 text-[11px] font-body text-slate-300 border border-slate-700/70 transition-colors cursor-pointer"
                >
                  {tpl.title}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          {savedNotice && currentCode.length > 0 && (
            <span className="text-xs font-body text-emerald-400/90" dir="rtl">
              محفوظ تلقائياً
            </span>
          )}
          <span className="text-[11px] text-slate-500">{lineCount} lines</span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-11 sm:w-12 shrink-0 bg-[#0B0F19]/80 text-slate-500 font-mono text-xs py-3 select-none text-right pr-2 pl-1 border-r border-slate-800/50 overflow-hidden leading-6"
        >
          {lineNumbers.map((n) => (
            <div key={n} className="leading-6">
              {n}
            </div>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          value={currentCode}
          onChange={(e) => onChangeCode(e.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          dir="ltr"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="flex-1 w-full bg-transparent text-emerald-200 placeholder:text-slate-600 font-mono text-xs sm:text-sm p-3 leading-6 resize-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]/50 border-none selection:bg-emerald-500/30 overflow-y-auto ide-dark-scroll"
          placeholder={`Write ${currentLang.nameEn} code here...`}
        />
      </div>
    </div>
  );
};
