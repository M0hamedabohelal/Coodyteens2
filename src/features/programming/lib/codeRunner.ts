import { runInSandboxedIframe, type RunResult } from './sandboxRunner';

export type { RunResult };

const PYTHON_TIMEOUT_MS = 6000;
const JS_TIMEOUT_MS = 5000;
/** Maximum user code size accepted by the runner (50 KiB). */
export const MAX_CODE_BYTES = 50 * 1024;

function codeTooLarge(code: string): boolean {
  return new TextEncoder().encode(code).length > MAX_CODE_BYTES;
}

function tooLargeResult(): RunResult {
  return {
    lines: ['خطأ: حجم الكود أكبر من الحد الأقصى المسموح (50KB). قسّم الكود أو احذف الأجزاء غير الضرورية.'],
    ok: false,
    ms: 0,
  };
}

/**
 * The sandboxed iframe (`sandboxRunner`) is the ONLY runner. The former
 * same-origin Web Worker fallback was removed: a worker inherits the page
 * origin and can reach fetch/WebSocket/IndexedDB, which defeats sandboxing.
 */
export function runPythonInWorker(code: string, timeoutMs = PYTHON_TIMEOUT_MS): Promise<RunResult> {
  if (codeTooLarge(code)) return Promise.resolve(tooLargeResult());
  return runInSandboxedIframe('python', code, timeoutMs);
}

export function runJavaScriptInWorker(
  code: string,
  timeoutMs = JS_TIMEOUT_MS,
): Promise<RunResult> {
  if (codeTooLarge(code)) return Promise.resolve(tooLargeResult());
  return runInSandboxedIframe('javascript', code, timeoutMs);
}
