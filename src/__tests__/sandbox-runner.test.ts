// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { RunResult } from '@/features/programming/lib/sandboxRunner';

/**
 * Real behaviour tests for the sandboxed code runner
 * (`src/features/programming/lib/sandboxRunner.ts` + `public/sandbox/runner.html`).
 *
 * The iframe is a real jsdom iframe whose `contentWindow.postMessage` is
 * captured and whose `message` events are driven by hand — no Pyodide, no
 * network, and no import of the worker fallback (which is being removed).
 * Each test imports a fresh copy of the module so the module-level iframe /
 * ready-state does not leak between tests.
 *
 * The 50KB code-size guard lives in codeRunner and the 200-line / 100KiB
 * output cap lives in sandboxRunner + runner.html; both are covered by
 * live tests below (no skipped guard tests remain).
 */

const flush = (ms = 0) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function loadRunner() {
  return import('@/features/programming/lib/sandboxRunner');
}

interface StartedRun {
  promise: Promise<RunResult>;
  iframe: HTMLIFrameElement;
  contentWindow: Window;
  posted: Array<Record<string, unknown>>;
  /** The targetOrigin argument of each postMessage into the iframe. */
  postedTargets: Array<unknown>;
}

/** Starts a run and captures what the runner posts into the iframe. */
async function startRun(
  lang: 'python' | 'javascript',
  code: string,
  timeoutMs: number,
): Promise<StartedRun> {
  const { runInSandboxedIframe } = await loadRunner();
  const promise = runInSandboxedIframe(lang, code, timeoutMs);
  await flush(10);

  const iframe = document.querySelector('iframe');
  expect(iframe).not.toBeNull();
  const contentWindow = iframe!.contentWindow;
  expect(contentWindow).not.toBeNull();

  const posted: Array<Record<string, unknown>> = [];
  const postedTargets: Array<unknown> = [];
  // (E6) The stub must capture BOTH postMessage arguments: a 1-arg stub
  // could never catch a wrong targetOrigin, which is exactly the
  // sandboxed-iframe origin contract under test.
  const capturePostMessage = (message: unknown, targetOrigin: unknown) => {
    posted.push(message as Record<string, unknown>);
    postedTargets.push(targetOrigin);
  };
  (
    contentWindow! as unknown as {
      postMessage: (message: unknown, targetOrigin: unknown) => void;
    }
  ).postMessage = capturePostMessage;

  return { promise, iframe: iframe!, contentWindow: contentWindow!, posted, postedTargets };
}

/** Delivers the iframe's `ready` handshake so the runner posts the `run` message. */
async function deliverReady(run: StartedRun): Promise<Record<string, unknown>> {
  // A sandboxed iframe (sandbox="allow-scripts", no allow-same-origin) has
  // the opaque origin, so its 'ready' message arrives with origin 'null' —
  // and the runner must reply targeting exactly that origin.
  window.dispatchEvent(
    new MessageEvent('message', {
      data: { type: 'ready' },
      source: run.contentWindow,
      origin: 'null',
    }),
  );
  await flush(10);
  expect(run.posted).toHaveLength(1);
  const runMessage = run.posted[0];
  expect(runMessage.type).toBe('run');
  // The run message must target the sandbox's opaque origin, never '*':
  // '*' would let any window intercept the run, and any other origin
  // would never be delivered to the sandboxed iframe.
  expect(run.postedTargets[0]).toBe('null');
  return runMessage;
}

function dispatchResult(
  _run: StartedRun,
  data: Record<string, unknown>,
  source: Window,
): void {
  window.dispatchEvent(new MessageEvent('message', { data, source }));
}

describe('sandboxRunner / runner.html behaviour', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.resetModules();
  });

  it('creates the iframe with sandbox="allow-scripts" and nothing else', async () => {
    const run = await startRun('javascript', 'console.log("hi")', 5000);

    expect(run.iframe.getAttribute('sandbox')).toBe('allow-scripts');
    expect(run.iframe.getAttribute('sandbox')).not.toContain('allow-same-origin');
    expect(run.iframe.getAttribute('sandbox')).not.toContain('allow-top-navigation');
    expect(run.iframe.getAttribute('src')).toBe('/sandbox/runner.html');
    expect(run.iframe.isConnected).toBe(true);

    const runMessage = await deliverReady(run);
    expect(runMessage.lang).toBe('javascript');
    expect(runMessage.code).toBe('console.log("hi")');

    dispatchResult(
      run,
      { id: runMessage.id, type: 'result', logs: ['hi'], ok: true },
      run.contentWindow,
    );
    await expect(run.promise).resolves.toMatchObject({ lines: ['hi'], ok: true });
  });

  it('ignores foreign postMessage events (wrong source, or a result for another run id)', async () => {
    const run = await startRun('javascript', 'console.log("hi")', 5000);
    const runMessage = await deliverReady(run);
    const runId = runMessage.id as number;

    let settled = false;
    void run.promise.then(() => {
      settled = true;
    });

    // A result forged from the parent window itself — not the iframe — must
    // be ignored. (The runner checks `e.source`, not `e.origin`; a message
    // with the right source but a foreign origin is NOT filtered by the
    // current code, so only the source check is asserted here.)
    dispatchResult(
      run,
      { id: runId, type: 'result', logs: ['forged'], ok: true },
      window,
    );
    // A result for a different run id must be ignored as well.
    dispatchResult(
      run,
      { id: runId + 999, type: 'result', logs: ['other-run'], ok: true },
      run.contentWindow,
    );
    await flush(30);
    expect(settled).toBe(false);

    // The genuine result from the iframe resolves with its own logs only.
    dispatchResult(
      run,
      { id: runId, type: 'result', logs: ['hi'], ok: true },
      run.contentWindow,
    );
    await expect(run.promise).resolves.toMatchObject({ lines: ['hi'], ok: true });
  });

  it('on timeout destroys the iframe and resolves ok:false', async () => {
    const { runInSandboxedIframe } = await loadRunner();
    const promise = runInSandboxedIframe('javascript', 'while (true) {}', 40);
    // The iframe is appended synchronously by the call; assert it before
    // any await, because jsdom timer ordering makes an intermediate
    // flush(10) check race the 40ms timeout itself.
    expect(document.querySelector('iframe')).not.toBeNull();

    // No `ready` handshake is ever delivered, so the run must time out.
    const result = await promise;
    expect(result.ok).toBe(false);
    expect(result.lines[0]).toContain('تجاوز');
    // The timed-out iframe is removed from the DOM.
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('runner.html only accepts run messages from its parent and announces ready', () => {
    const html = fs.readFileSync(
      path.resolve(process.cwd(), 'public/sandbox/runner.html'),
      'utf8',
    );
    // run messages from any other window are dropped at the door.
    expect(html).toContain('e.source !== window.parent');
    expect(html).toContain("postMessage({ type: 'ready' }");
    expect(html).toContain("msg.type === 'run'");
    // Replies target the parent origin captured from the first `run`
    // message — never '*' — so results cannot leak to another window.
    expect(html).toContain('parentOrigin = e.origin');
    expect(html).toContain('parentOrigin || ');
  });

  it('rejects code over 50KB before postMessage', async () => {
    // Guard lives in codeRunner (the single choke point): oversized code
    // is rejected with ok:false and no iframe is ever created.
    const { runJavaScriptInWorker } = await import('@/features/programming/lib/codeRunner');
    const result = await runJavaScriptInWorker(`// ${'x'.repeat(60 * 1024)}`);
    expect(result.ok).toBe(false);
    expect(document.querySelector('iframe')).toBeNull();
  });

  it('caps log output from a runaway print loop', async () => {
    const run = await startRun('javascript', 'console.log("spam")', 5000);
    const runMessage = await deliverReady(run);
    dispatchResult(
      run,
      {
        id: runMessage.id,
        type: 'result',
        logs: Array.from({ length: 500 }, (_, i) => `line ${i}`),
        ok: true,
      },
      run.contentWindow,
    );
    const result = await run.promise;
    expect(result.ok).toBe(true);
    expect(result.lines.length).toBeLessThanOrEqual(200);
    expect(result.lines[result.lines.length - 1]).toContain('truncated');
  });
});
