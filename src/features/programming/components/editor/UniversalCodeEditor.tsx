'use client';

import React, { useState, useRef, useEffect } from 'react';
import { runPythonInWorker, runJavaScriptInWorker } from '@/features/programming/lib/codeRunner';
import { LANGUAGES, type SupportedLanguage } from './languages';
import { executePythonFallback } from './pythonRunner';
import { executeCpp, executeSql } from './cppSqlRunners';
import { EditorToolbar } from './EditorToolbar';
import { EditorPane } from './EditorPane';
import { ConsolePane } from './ConsolePane';

export type { SupportedLanguage };

export interface UniversalCodeEditorProps {
  initialLanguage?: SupportedLanguage;
  initialCode?: string;
  lessonContext?: string;
  className?: string;
  height?: string;
  showLanguageSelector?: boolean;
  storageKey?: string;
}

const editorStorageKey = (storageKey: string, lang: SupportedLanguage) =>
  `codyteens_editor_${storageKey}_${lang}`;

export const UniversalCodeEditor: React.FC<UniversalCodeEditorProps> = ({
  initialLanguage = 'python',
  initialCode,
  className = '',
  height = '580px',
  showLanguageSelector = true,
  storageKey = 'default',
}) => {
  const [selectedLang, setSelectedLang] = useState<SupportedLanguage>(initialLanguage);
  const [codes, setCodes] = useState<Record<SupportedLanguage, string>>(() => {
    const readSaved = (lang: SupportedLanguage, fallback: string) => {
      if (typeof window !== 'undefined') {
        try {
          const saved = localStorage.getItem(editorStorageKey(storageKey, lang));
          if (saved !== null) return saved;
        } catch {}
      }
      return fallback;
    };

    return {
      python: readSaved(
        'python',
        initialLanguage === 'python' && initialCode ? initialCode : LANGUAGES.python.defaultCode,
      ),
      javascript: readSaved(
        'javascript',
        initialLanguage === 'javascript' && initialCode
          ? initialCode
          : LANGUAGES.javascript.defaultCode,
      ),
      html: readSaved(
        'html',
        initialLanguage === 'html' && initialCode ? initialCode : LANGUAGES.html.defaultCode,
      ),
      cpp: readSaved(
        'cpp',
        initialLanguage === 'cpp' && initialCode ? initialCode : LANGUAGES.cpp.defaultCode,
      ),
      sql: readSaved(
        'sql',
        initialLanguage === 'sql' && initialCode ? initialCode : LANGUAGES.sql.defaultCode,
      ),
    };
  });

  const [savedNotice, setSavedNotice] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const [execTimeMs, setExecTimeMs] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'console' | 'preview'>('console');
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [consolePosition, setConsolePosition] = useState<'bottom' | 'right'>('bottom');
  const [consoleSize, setConsoleSize] = useState(38);
  const [dragging, setDragging] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const runTokenRef = useRef(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = setTimeout(() => {
      try {
        // Never persist oversized code: it would exceed the 50KB runner cap
        // and risks blowing the localStorage quota.
        if (new TextEncoder().encode(codes[selectedLang]).length <= 50 * 1024) {
          localStorage.setItem(editorStorageKey(storageKey, selectedLang), codes[selectedLang]);
        }
        setSavedNotice(true);
      } catch {}
    }, 350);
    return () => clearTimeout(timer);
  }, [codes, selectedLang, storageKey]);

  useEffect(
    () => () => {
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    },
    [],
  );

  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
    document.body.style.userSelect = 'none';
    document.body.style.cursor = consolePosition === 'bottom' ? 'row-resize' : 'col-resize';
    setDragging(true);
  };

  const onDrag = (e: React.PointerEvent) => {
    if (!dragging || !bodyRef.current) return;
    const rect = bodyRef.current.getBoundingClientRect();
    const raw =
      consolePosition === 'bottom'
        ? ((rect.bottom - e.clientY) / rect.height) * 100
        : ((rect.right - e.clientX) / rect.width) * 100;
    setConsoleSize(Math.min(75, Math.max(15, raw)));
  };

  const endDrag = (e: React.PointerEvent) => {
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    setDragging(false);
  };

  const currentLang = LANGUAGES[selectedLang];
  const currentCode = codes[selectedLang];

  const handleRun = async () => {
    const token = ++runTokenRef.current;
    setIsRunning(true);
    setIsSuccess(null);

    let res: { lines: string[]; ok: boolean; ms: number };
    if (selectedLang === 'python') {
      const canUseOnlinePyodide = typeof navigator === 'undefined' || navigator.onLine !== false;
      if (canUseOnlinePyodide) {
        const workerRes = await runPythonInWorker(currentCode);
        const offlineError =
          !workerRes.ok &&
          workerRes.lines.some((line) => line.includes('تعذر الاتصال ببيئة تشغيل Python'));
        res = offlineError ? await executePythonFallback(currentCode) : workerRes;
      } else {
        res = await executePythonFallback(currentCode);
      }
    } else if (selectedLang === 'javascript') {
      res = await runJavaScriptInWorker(currentCode);
    } else if (selectedLang === 'cpp') {
      res = await executeCpp(currentCode);
    } else if (selectedLang === 'sql') {
      res = executeSql(currentCode);
    } else {
      setActiveTab('preview');
      res = { lines: ['✓ تم تحديث المعاينة الحية لصفحة الويب بنجاح.'], ok: true, ms: 10 };
    }

    if (token !== runTokenRef.current) return;
    setOutput(res.lines.length > 0 ? res.lines.join('\n') : '(تم تشغيل الكود بنجاح دون مخرجات)');
    setIsSuccess(res.ok);
    setExecTimeMs(res.ms);
    setIsRunning(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleReset = () => {
    const fallback =
      selectedLang === initialLanguage && initialCode ? initialCode : currentLang.defaultCode;
    setCodes((prev) => ({ ...prev, [selectedLang]: fallback }));
    setOutput(null);
    setIsSuccess(null);
    setExecTimeMs(null);
    setSavedNotice(false);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(editorStorageKey(storageKey, selectedLang));
      } catch {}
    }
  };

  return (
    <div
      className={`rounded-2xl border border-slate-800 bg-[#0B0F19] text-slate-100 shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ${
        isFullscreen ? 'fixed inset-3 z-50 rounded-2xl shadow-2xl' : ''
      } ${className}`}
      style={{ height: isFullscreen ? 'calc(100vh - 24px)' : height }}
    >
      <EditorToolbar
        selectedLang={selectedLang}
        showLanguageSelector={showLanguageSelector}
        consolePosition={consolePosition}
        copied={copied}
        isFullscreen={isFullscreen}
        isRunning={isRunning}
        onSelectLanguage={(key) => {
          setSelectedLang(key);
          setOutput(null);
          setIsSuccess(null);
          setActiveTab(key === 'html' ? 'preview' : 'console');
        }}
        onChangeConsolePosition={setConsolePosition}
        onCopy={handleCopy}
        onReset={handleReset}
        onToggleFullscreen={() => setIsFullscreen((f) => !f)}
        onRun={handleRun}
      />

      <div
        ref={bodyRef}
        className={`flex-1 min-h-0 flex overflow-hidden ${consolePosition === 'bottom' ? 'flex-col' : 'flex-row-reverse'} ${dragging ? 'select-none' : ''}`}
      >
        <EditorPane
          currentLang={currentLang}
          currentCode={currentCode}
          savedNotice={savedNotice}
          onChangeCode={(next) => setCodes((prev) => ({ ...prev, [selectedLang]: next }))}
          onApplyTemplate={(tplCode) => {
            setCodes((prev) => ({ ...prev, [selectedLang]: tplCode }));
            setOutput(null);
            setIsSuccess(null);
          }}
          onRun={handleRun}
        />

        <div
          onPointerDown={startDrag}
          onPointerMove={onDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          title="اسحب لتغيير حجم الـ Console"
          className={`group shrink-0 touch-none select-none bg-[#0B0F19] transition-colors hover:bg-emerald-500/20 flex items-center justify-center ${
            consolePosition === 'bottom'
              ? 'h-1.5 cursor-row-resize border-y border-slate-800/80'
              : 'w-1.5 cursor-col-resize border-s border-slate-800/80'
          } ${dragging ? 'bg-emerald-500/30' : ''}`}
        >
          <span
            className={`rounded-full bg-slate-700 group-hover:bg-slate-500 ${
              consolePosition === 'bottom' ? 'w-10 h-0.5' : 'h-10 w-0.5'
            }`}
          />
        </div>

        <ConsolePane
          selectedLang={selectedLang}
          currentLang={currentLang}
          currentCode={currentCode}
          activeTab={activeTab}
          output={output}
          isSuccess={isSuccess}
          execTimeMs={execTimeMs}
          consoleSize={consoleSize}
          onChangeTab={setActiveTab}
          onClearOutput={() => {
            setOutput(null);
            setIsSuccess(null);
            setExecTimeMs(null);
          }}
        />
      </div>
    </div>
  );
};

export default UniversalCodeEditor;
