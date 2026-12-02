'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { StudentProgress } from '@/shared/types';
import { logger } from '@/shared/lib/logger';
import { apiFetch } from '@/lib/client/api';
import { emptyProgress, migrateProgress } from '../lib/progressRules';
import {
  readProgressCache,
  sanitizeCachedDisplayProgress,
  writeProgressCache,
} from './progressStorage';

interface AuthUserSummary {
  id?: string;
  email?: string;
  gradeId?: string;
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
}

export const isDevEnv = process.env.NODE_ENV === 'development';

export function useProgressSync(user: AuthUserSummary | null, isReady: boolean) {
  const userEmail = user?.email?.toLowerCase().trim();
  const storageKey = userEmail
    ? `egypt_edu_student_progress_${userEmail}`
    : 'egypt_edu_student_progress_guest';

  const loadedKeyRef = useRef<string>('');
  const [progress, setProgress] = useState<StudentProgress>(emptyProgress);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [demoUnlockAll, setDemoUnlockAll] = useState<boolean>(false);

  const refreshProgress = useCallback(async (): Promise<StudentProgress | null> => {
    if (!user) return null;
    try {
      const res = await apiFetch('/api/progress', { cache: 'no-store' });
      if (!res.ok) return null;
      const data = (await res.json()) as { progress?: StudentProgress };
      if (!data.progress) return null;

      const serverProgress = migrateProgress(data.progress);
      setProgress(serverProgress);
      writeProgressCache(storageKey, serverProgress);
      return serverProgress;
    } catch (e) {
      logger.error('Failed to load progress from server', e);
      return null;
    }
  }, [user, storageKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;

    if (isDevEnv) {
      setDemoUnlockAll(localStorage.getItem('egypt_edu_demo_unlock') === 'true');
    } else {
      setDemoUnlockAll(false);
    }

    const safeInitial = sanitizeCachedDisplayProgress(readProgressCache(storageKey), user);
    setProgress(safeInitial);
    writeProgressCache(storageKey, safeInitial);
    loadedKeyRef.current = storageKey;

    if (!isReady) return;
    if (!user) {
      setIsHydrated(true);
      return;
    }

    (async () => {
      try {
        const res = await apiFetch('/api/progress', { cache: 'no-store' });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as { progress?: StudentProgress };
        if (cancelled || !data.progress) return;
        const serverProgress = migrateProgress(data.progress);
        setProgress(serverProgress);
        writeProgressCache(storageKey, serverProgress);
      } catch (e) {
        logger.error('Failed to hydrate server progress', e);
      } finally {
        if (!cancelled) setIsHydrated(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [storageKey, user?.id, user?.gradeId, isReady]);

  useEffect(() => {
    if (user) {
      setProgress((prev) => ({
        ...prev,
        subscriptionType: user.subscriptionType || 'none',
        subscribedUnitIds: user.subscribedUnitIds || [],
      }));
    }
  }, [user?.subscriptionType, user?.subscribedUnitIds]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (loadedKeyRef.current === storageKey) {
      writeProgressCache(storageKey, progress);
    }
  }, [progress, storageKey]);

  const syncPreferencesToServer = useCallback(
    async (updates: {
      selectedGradeId?: 'grade-1' | 'grade-2';
      lastActiveItem?: StudentProgress['lastActiveItem'] | null;
    }) => {
      if (!user) return;
      try {
        const res = await apiFetch('/api/progress/sync', {
          method: 'POST',
          body: updates,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { progress?: StudentProgress };
        if (data.progress) {
          const serverProgress = migrateProgress(data.progress);
          setProgress(serverProgress);
          writeProgressCache(storageKey, serverProgress);
        }
      } catch (e) {
        logger.error('Failed to sync progress preferences', e);
      }
    },
    [user, storageKey],
  );

  const setSelectedGradeId = useCallback(
    (gradeId: string) => {
      if (gradeId !== 'grade-1' && gradeId !== 'grade-2') return;
      setProgress((prev) => ({ ...prev, selectedGradeId: gradeId }));
      void syncPreferencesToServer({ selectedGradeId: gradeId });
    },
    [syncPreferencesToServer],
  );

  const applyServerProgress = useCallback(
    (serverProgress?: StudentProgress | null) => {
      if (serverProgress) {
        const normalized = migrateProgress(serverProgress);
        setProgress(normalized);
        writeProgressCache(storageKey, normalized);
        return;
      }
      if (user) void refreshProgress();
    },
    [user, storageKey, refreshProgress],
  );

  const setLastActive = useCallback(
    (item: StudentProgress['lastActiveItem']) => {
      setProgress((prev) => {
        if (!item) return prev.lastActiveItem ? { ...prev, lastActiveItem: undefined } : prev;
        if (
          prev.lastActiveItem?.id === item.id &&
          prev.lastActiveItem?.type === item.type &&
          prev.lastActiveItem?.link === item.link
        ) {
          return prev;
        }
        return { ...prev, lastActiveItem: item };
      });
      if (item && user) void syncPreferencesToServer({ lastActiveItem: item });
    },
    [user, syncPreferencesToServer],
  );

  const resetProgress = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(storageKey);
      } catch (e) {
        logger.error('Failed to remove progress', e);
      }
    }
    setProgress(sanitizeCachedDisplayProgress(null, user));
  }, [storageKey, user]);

  const toggleDemoUnlockAll = useCallback(() => {
    if (!isDevEnv) return;
    setDemoUnlockAll((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('egypt_edu_demo_unlock', next ? 'true' : 'false');
        } catch (e) {
          logger.error('Failed to save demo unlock', e);
        }
      }
      return next;
    });
  }, []);

  return {
    progress,
    isHydrated,
    demoUnlockAll,
    refreshProgress,
    applyServerProgress,
    setSelectedGradeId,
    setLastActive,
    resetProgress,
    toggleDemoUnlockAll,
  };
}
