'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { User, UserRole } from '@/shared/types';
import { logger } from '@/shared/lib/logger';
import { apiFetch } from '@/lib/client/api';
import { gradeKey, readStoredUserData } from './authGradeStorage';

/**
 * Identity comes from the server, not from localStorage.
 *
 * The session cookie is httpOnly and HMAC-signed by /api/auth/session, so the
 * client can neither read nor forge it. Every field below mirrors what
 * GET /api/auth/session reports — including the phone numbers, which are
 * never written to localStorage. localStorage keeps only cosmetic
 * preferences (the selected grade), never identity, role, or personal data.
 */

export interface SignUpData {
  name: string;
  email: string;
  studentPhone: string;
  parentPhone: string;
  gradeId: string;
  password?: string;
}

interface AuthContextType {
  user: User | null;
  isReady: boolean;
  login: (
    email: string,
    password?: string,
    role?: UserRole,
    gradeId?: string,
  ) => Promise<User | null>;
  signup: (data: SignUpData) => Promise<User | null>;
  logout: () => Promise<void>;
  setGrade: (gradeId: string) => Promise<boolean>;
  updateUser: (updates: Partial<User>) => void;
  refreshSession: () => Promise<User | null>;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Hydrate once from the signed server session.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await apiFetch('/api/auth/session', {
          cache: 'no-store',
        });
        if (!res.ok) {
          // A transient server failure (DB busy during a rebuild, cold start, 5xx) must not
          // surface as a dev-overlay error: fall back to "no session" and let route guards
          // decide where the visitor goes.
          logger.warn(`session GET failed: ${res.status}`);
          if (!cancelled) setUser(null);
          return;
        }
        const data = (await res.json()) as { user: User | null };
        if (cancelled) return;
        if (data.user) {
          const stored = readStoredUserData(data.user.email);
          setUser({
            ...data.user,
            gradeId: stored.gradeId || data.user.gradeId,
          });
        } else {
          setUser(null);
        }
      } catch (e) {
        logger.error('Failed to load session', e);
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setIsReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (
      email: string,
      password?: string,
      _role: UserRole = 'student',
      gradeId?: string,
    ): Promise<User | null> => {
      // The role argument is intentionally ignored - the server decides it based on ADMIN_EMAILS & password.
      try {
        const res = await apiFetch('/api/auth/session', {
          method: 'POST',
          body: { action: 'login', email, password, gradeId },
        });
        if (!res.ok) {
          logger.error('Login failed', res.status);
          return null;
        }
        const data = (await res.json()) as { user: User | null };
        if (!data.user) return null;

        const stored = readStoredUserData(data.user.email);
        const resolved: User = {
          ...data.user,
          gradeId: stored.gradeId || data.user.gradeId,
        };
        setUser(resolved);
        return resolved;
      } catch (e) {
        logger.error('Login request failed', e);
        return null;
      }
    },
    [],
  );

  const signup = useCallback(async (data: SignUpData): Promise<User | null> => {
    let res: Response;
    try {
      res = await apiFetch('/api/auth/session', {
        method: 'POST',
        body: {
          action: 'signup',
          name: data.name,
          email: data.email,
          password: data.password,
          gradeId: data.gradeId,
          studentPhone: data.studentPhone,
          parentPhone: data.parentPhone,
        },
      });
    } catch (e) {
      logger.error('Signup request failed', e);
      return null;
    }
    if (!res.ok) {
      // Surface the server's specific message (duplicate email, rate
      // limit, ...) instead of collapsing every failure into one generic
      // string: the caller shows this message to the student.
      let serverMessage: string | null = null;
      try {
        const errData = (await res.json()) as { message?: unknown };
        if (typeof errData.message === 'string' && errData.message.trim()) {
          serverMessage = errData.message;
        }
      } catch {
        // Non-JSON error body: fall back to the generic message below.
      }
      logger.error('Signup failed', res.status);
      throw new Error(
        serverMessage || 'تعذر إنشاء الحساب. يرجى المحاولة مرة أخرى أو التحقق من البيانات.',
      );
    }
    const resData = (await res.json()) as { user: User | null };
    if (!resData.user) return null;

    const emailLower = resData.user.email.toLowerCase().trim();
    try {
      localStorage.setItem(gradeKey(resData.user.email), data.gradeId);
      localStorage.setItem(`egypt_edu_grade_selected_${emailLower}`, 'true');
      localStorage.setItem('egypt_edu_grade_selected', 'true');
    } catch {
      // localStorage unavailable
    }

    const resolved: User = {
      ...resData.user,
      gradeId: data.gradeId,
      studentPhone: data.studentPhone,
      parentPhone: data.parentPhone,
    };
    setUser(resolved);
    return resolved;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/session', { method: 'DELETE' });
    } catch (e) {
      logger.error('Logout request failed', e);
    }
    setUser(null);
  }, []);

  /**
   * Grade change goes through PATCH /api/auth/grade, which updates
   * users.grade_id and progress.selected_grade_id together. The local
   * user state and localStorage grade are updated only after the server
   * accepts the change; a rejection (e.g. an active subscription blocks
   * it) leaves the local grade untouched and returns false.
   */
  const setGrade = useCallback(async (gradeId: string): Promise<boolean> => {
    if (gradeId !== 'grade-1' && gradeId !== 'grade-2') return false;
    try {
      const res = await apiFetch('/api/auth/grade', {
        method: 'PATCH',
        body: { gradeId },
      });
      if (!res.ok) {
        logger.warn(`grade change rejected: ${res.status}`);
        return false;
      }
      setUser((prev) => {
        if (!prev) return prev;
        try {
          const emailLower = prev.email.toLowerCase().trim();
          localStorage.setItem(gradeKey(prev.email), gradeId);
          localStorage.setItem(`egypt_edu_grade_selected_${emailLower}`, 'true');
          localStorage.setItem('egypt_edu_grade_selected', 'true');
        } catch {
          /* storage unavailable - keep the in-memory value */
        }
        return { ...prev, gradeId };
      });
      return true;
    } catch (e) {
      logger.error('Grade change request failed', e);
      return false;
    }
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  const refreshSession = useCallback(async (): Promise<User | null> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await apiFetch('/api/auth/session', {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`session GET failed: ${res.status}`);
      const data = (await res.json()) as { user: User | null };
      if (data.user) {
        const stored = readStoredUserData(data.user.email);
        const resolved: User = {
          ...data.user,
          gradeId: stored.gradeId || data.user.gradeId,
        };
        setUser(resolved);
        return resolved;
      } else {
        setUser(null);
        return null;
      }
    } catch (e) {
      logger.error('Failed to refresh session', e);
      return null;
    } finally {
      clearTimeout(timeoutId);
    }
  }, []);

  // Memoized like ProgressContext: without this, every provider render handed
  // every consumer a new value object and re-rendered the whole app.
  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isReady,
      login,
      signup,
      logout,
      setGrade,
      updateUser,
      refreshSession,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin',
    }),
    [user, isReady, login, signup, logout, setGrade, updateUser, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthProvider;
