import React from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  Loader2,
  PanelBottom,
  PanelRight,
} from 'lucide-react';
import { LANGUAGES, type SupportedLanguage } from './languages';

interface EditorToolbarProps {
  selectedLang: SupportedLanguage;
  showLanguageSelector: boolean;
  consolePosition: 'bottom' | 'right';
  copied: boolean;
  isFullscreen: boolean;
  isRunning: boolean;
  onSelectLanguage: (lang: SupportedLanguage) => void;
  onChangeConsolePosition: (pos: 'bottom' | 'right') => void;
  onCopy: () => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
  onRun: () => void;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  selectedLang,
  showLanguageSelector,
  consolePosition,
  copied,
  isFullscreen,
  isRunning,
  onSelectLanguage,
  onChangeConsolePosition,
  onCopy,
  onReset,
  onToggleFullscreen,
  onRun,
}) => {
  const currentLang = LANGUAGES[selectedLang];

  return (
    <div className="bg-[#101625] px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between gap-3 flex-wrap select-none">
      <div className="flex items-center gap-3 overflow-x-auto py-0.5 ide-dark-scroll">
        <div className="hidden sm:flex items-center gap-1.5 shrink-0 pe-1">
          <div className="w-3 h-3 rounded-full bg-rose-500/80 border border-rose-600" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80 border border-amber-600" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80 border border-emerald-600" />
        </div>

        {showLanguageSelector ? (
          <div className="flex items-center gap-1 bg-[#0B0F19] p-1 rounded-xl border border-slate-800">
            {(Object.keys(LANGUAGES) as SupportedLanguage[]).map((key) => {
              const lang = LANGUAGES[key];
              const isSelected = selectedLang === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectLanguage(key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-heading font-bold transition-all cursor-pointer select-none whitespace-nowrap ${
                    isSelected
                      ? 'bg-slate-800 text-emerald-300 shadow-xs border border-emerald-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <span dir="ltr" className="inline-block">
                    {lang.nameAr}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/50 rounded-lg border border-slate-700">
            <span className="font-heading text-xs font-bold text-white" dir="ltr">
              {currentLang.nameAr}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-0.5 bg-slate-800/60 rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => onChangeConsolePosition('bottom')}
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
            onClick={() => onChangeConsolePosition('right')}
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
          onClick={onCopy}
          title="نسخ الكود"
          aria-label="نسخ الكود"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onReset}
          title="استعادة الكود الأصلي"
          aria-label="استعادة الكود الأصلي"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'تصغير الشاشة' : 'ملء الشاشة'}
          aria-label={isFullscreen ? 'تصغير الشاشة' : 'ملء الشاشة'}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onRun}
          disabled={isRunning}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-heading font-bold text-xs shadow-md shadow-emerald-950/40 transition-all cursor-pointer disabled:opacity-50"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>جاري التشغيل...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>تشغيل</span>
              <span className="hidden md:inline font-mono text-xs bg-emerald-700/60 px-1.5 py-0.5 rounded text-emerald-100">
                Ctrl+↵
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
