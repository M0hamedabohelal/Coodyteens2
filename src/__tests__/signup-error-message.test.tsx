// @vitest-environment jsdom
import { render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '@/features/auth/model/AuthContext';

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

describe('Signup surfaces the server error message (0.3)', () => {
  let capturedError: Error | null = null;
  let signupDone = false;

  function Probe() {
    const { signup } = useAuth();
    return (
      <button
        type="button"
        onClick={() => {
          signup({
            name: 'طالب تجريبي',
            email: 'dup@example.test',
            studentPhone: '01012345678',
            parentPhone: '01187654321',
            gradeId: 'grade-1',
            password: 'StrongPass123',
          })
            .then(() => {
              signupDone = true;
            })
            .catch((e: unknown) => {
              capturedError = e instanceof Error ? e : new Error(String(e));
              signupDone = true;
            });
        }}
      >
        signup
      </button>
    );
  }

  beforeEach(() => {
    capturedError = null;
    signupDone = false;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (init?.method === 'POST' && url === '/api/auth/session') {
          return jsonResponse(409, {
            error: 'email_exists',
            message: 'هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.',
          });
        }
        return jsonResponse(200, { user: null });
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('throws the server duplicate-email message instead of returning null', async () => {
    const { getByText } = render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    getByText('signup').click();
    await waitFor(() => expect(signupDone).toBe(true));
    expect(capturedError).not.toBeNull();
    expect(capturedError?.message).toBe('هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول.');
  });
});
