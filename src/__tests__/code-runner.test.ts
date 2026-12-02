import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/features/programming/lib/sandboxRunner', () => ({
  runInSandboxedIframe: vi.fn(),
}));

describe('code runner routing', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
  });

  it('uses the sandboxed iframe by default for Python and JavaScript with their default timeouts', async () => {
    const sandbox = await import('@/features/programming/lib/sandboxRunner');
    const pythonResult = { lines: ['python'], ok: true, ms: 12 };
    const jsResult = { lines: ['javascript'], ok: true, ms: 8 };
    vi.mocked(sandbox.runInSandboxedIframe)
      .mockResolvedValueOnce(pythonResult)
      .mockResolvedValueOnce(jsResult);

    const runner = await import('@/features/programming/lib/codeRunner');
    await expect(runner.runPythonInWorker('print(1)')).resolves.toEqual(pythonResult);
    await expect(runner.runJavaScriptInWorker('console.log(1)')).resolves.toEqual(jsResult);

    expect(sandbox.runInSandboxedIframe).toHaveBeenNthCalledWith(1, 'python', 'print(1)', 6000);
    expect(sandbox.runInSandboxedIframe).toHaveBeenNthCalledWith(
      2,
      'javascript',
      'console.log(1)',
      5000,
    );
  });

  it('forwards an explicit timeout to the sandbox', async () => {
    const sandbox = await import('@/features/programming/lib/sandboxRunner');
    vi.mocked(sandbox.runInSandboxedIframe).mockResolvedValue({ lines: [], ok: true, ms: 1 });
    const runner = await import('@/features/programming/lib/codeRunner');

    await runner.runPythonInWorker('print(2)', 9000);
    expect(sandbox.runInSandboxedIframe).toHaveBeenCalledWith('python', 'print(2)', 9000);
  });

  it('ignores NEXT_PUBLIC_RUNNER=worker and still uses the sandboxed iframe', async () => {
    // The same-origin worker fallback was removed: it inherits the page
    // origin and defeats sandboxing. The env var must have no effect.
    process.env.NEXT_PUBLIC_RUNNER = 'worker';
    const sandbox = await import('@/features/programming/lib/sandboxRunner');
    vi.mocked(sandbox.runInSandboxedIframe).mockResolvedValue({ lines: [], ok: true, ms: 1 });
    const runner = await import('@/features/programming/lib/codeRunner');

    await runner.runJavaScriptInWorker('console.log(3)', 8000);
    expect(sandbox.runInSandboxedIframe).toHaveBeenCalledWith(
      'javascript',
      'console.log(3)',
      8000,
    );
    delete process.env.NEXT_PUBLIC_RUNNER;
  });

  it('rejects code over 50KB without posting it to the sandbox', async () => {
    const sandbox = await import('@/features/programming/lib/sandboxRunner');
    const runner = await import('@/features/programming/lib/codeRunner');

    const result = await runner.runPythonInWorker(`# ${'x'.repeat(60 * 1024)}`);
    expect(result.ok).toBe(false);
    expect(sandbox.runInSandboxedIframe).not.toHaveBeenCalled();
  });
});
