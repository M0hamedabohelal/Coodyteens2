'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  type RunResult,
  runJavaScriptInWorker,
  runPythonInWorker,
} from '@/features/programming/lib/codeRunner';

const codeStorageKey = (storageKey: string, language: string) =>
  `codyteens_code_${storageKey}_${language}`;

export function useCodePlayground(initialCode: string, language: string, storageKey?: string) {
  const [code, setCode] = useState<string>(() => {
    if (storageKey && typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(codeStorageKey(storageKey, language));
        if (saved !== null) return saved;
      } catch {
        // ignore
      }
    }
    return initialCode;
  });
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState<boolean | null>(null);
  const [execTimeMs, setExecTimeMs] = useState<number | null>(null);
  const [consolePosition, setConsolePosition] = useState<'bottom' | 'right'>('bottom');
  const [consoleSize, setConsoleSize] = useState(33);
  const [dragging, setDragging] = useState(false);

  const bodyRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const runToken = useRef(0);

  const handleEditorScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
  };

  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') return;
    const timer = setTimeout(() => {
      try {
        // Never persist oversized code: it would exceed the 50KB runner cap
        // and risks blowing the localStorage quota.
        if (new TextEncoder().encode(code).length <= 50 * 1024) {
          localStorage.setItem(codeStorageKey(storageKey, language), code);
        }
      } catch {
        // ignore quota errors
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [code, language, storageKey]);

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
    } catch {
      /* synthetic events have no valid pointerId */
    }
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
    } catch {
      /* noop */
    }
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    setDragging(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setCode(initialCode);
    setOutput(null);
    setIsSuccess(null);
    setExecTimeMs(null);
    if (storageKey && typeof window !== 'undefined') {
      try {
        localStorage.removeItem(codeStorageKey(storageKey, language));
      } catch {
        // ignore
      }
    }
  };

  const handleRun = async () => {
    const token = ++runToken.current;
    setIsRunning(true);
    setIsSuccess(null);

    let result: RunResult;
    if (language === 'python') {
      try {
        result = await runPythonInWorker(code);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        result = {
          lines: [`خطأ في تنفيذ كود Python: ${errorMsg || 'تعذر تحميل أو تشغيل مفسر Python'}`],
          ok: false,
          ms: 0,
        };
      }
    } else {
      result = await runJavaScriptInWorker(code);
    }

    if (token !== runToken.current) return;
    const body =
      result.lines.length > 0 ? result.lines.join('\n') : '(تم تشغيل الكود بنجاح دون مخرجات)';
    setOutput(body);
    setIsSuccess(result.ok);
    setExecTimeMs(result.ms);
    setIsRunning(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const spaces = '    ';
      setCode(code.substring(0, start) + spaces + code.substring(end));
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + spaces.length;
      }, 0);
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleRun();
    }
  };

  return {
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
  };
}
