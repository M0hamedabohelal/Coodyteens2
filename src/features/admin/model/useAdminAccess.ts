'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { usePricing } from '@/features/billing';
import { PROGRAMMING_PRICING } from '@/features/billing/data/pricingPlans';
import { adminControlService } from '@/features/admin/lib/adminControlService';
import { type AcademicSemesterId } from '@/lib/academicTermPolicy';
import {
  type AccessControlEntry,
  type AccessControlPolicy,
  type AccessOverrideMode,
  sanitizeAccessControlPolicy,
} from '@/lib/accessControlPolicy';

export type CategoryFilter = 'all' | 'overridden' | 'locked' | 'free_preview';

function policySignature(policy: AccessControlPolicy): string {
  return JSON.stringify(
    sanitizeAccessControlPolicy({
      units: policy.units,
      tracks: policy.tracks,
      exams: policy.exams,
    }),
  );
}

export function useAdminAccess() {
  const { units, programmingLanguages, cumulativeExams } = useCurriculum();
  const {
    activeSemester: publicSemester,
    accessPolicy: publicPolicy,
    refresh: refreshPricing,
  } = usePricing();

  const [policy, setPolicy] = useState<AccessControlPolicy>(() =>
    sanitizeAccessControlPolicy(publicPolicy),
  );
  const [savedPolicy, setSavedPolicy] = useState<AccessControlPolicy>(() =>
    sanitizeAccessControlPolicy(publicPolicy),
  );
  const [activeSemester, setActiveSemester] = useState<AcademicSemesterId>(publicSemester);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [termSaving, setTermSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [gradeFilter, setGradeFilter] = useState<'all' | 'grade-1' | 'grade-2'>('all');
  const [statusFilter, setStatusFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadFromServer = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminControlService.getAccessControl();
      const sanitized = sanitizeAccessControlPolicy(data.policy);
      setPolicy(sanitized);
      setSavedPolicy(sanitized);
      setActiveSemester(data.activeSemester);
    } catch {
      setFeedback({
        type: 'error',
        text: 'تعذر تحميل إعدادات القفل والفتح الحالية من الخادم.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFromServer();
  }, [loadFromServer]);

  const isDirty = useMemo(
    () => policySignature(policy) !== policySignature(savedPolicy),
    [policy, savedPolicy],
  );

  const overrideCounts = useMemo(() => {
    const entries = [
      ...Object.values(policy.units),
      ...Object.values(policy.tracks),
      ...Object.values(policy.exams),
    ];
    return {
      total: entries.length,
      locked: entries.filter((e) => e.mode === 'locked').length,
      freePreview: entries.filter((e) => e.mode === 'free_preview').length,
    };
  }, [policy]);

  const setSectionEntry = (
    section: 'units' | 'tracks' | 'exams',
    id: string,
    mode: AccessOverrideMode,
    reason?: string,
  ) => {
    setFeedback(null);
    setPolicy((prev) => {
      const nextSection = { ...prev[section] };
      if (mode === 'default') {
        delete nextSection[id];
      } else {
        const cleanReason = reason !== undefined ? reason : nextSection[id]?.reason || '';
        nextSection[id] = cleanReason.trim() ? { mode, reason: cleanReason } : { mode };
      }
      return { ...prev, [section]: nextSection };
    });
  };

  const setSectionReason = (section: 'units' | 'tracks' | 'exams', id: string, reason: string) => {
    setFeedback(null);
    setPolicy((prev) => {
      const existing = prev[section][id];
      if (!existing || existing.mode === 'default') return prev;
      return {
        ...prev,
        [section]: {
          ...prev[section],
          [id]: reason ? { mode: existing.mode, reason } : { mode: existing.mode },
        },
      };
    });
  };

  const handleSavePolicy = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await adminControlService.saveAccessControl(policy);
      const next = sanitizeAccessControlPolicy(res.policy);
      setPolicy(next);
      setSavedPolicy(next);
      await refreshPricing();
      setFeedback({
        type: 'success',
        text: 'تم حفظ وتطبيق إعدادات القفل والفتح على جميع صفحات الطلاب بنجاح.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر حفظ إعدادات الوصول.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = () => {
    setFeedback(null);
    setPolicy({ units: {}, tracks: {}, exams: {} });
  };

  const handleSwitchSemester = async (nextSemester: AcademicSemesterId) => {
    if (termSaving || nextSemester === activeSemester) return;
    setTermSaving(true);
    setFeedback(null);
    try {
      const res = await adminControlService.setActiveSemester(nextSemester);
      setActiveSemester(res.activeSemester);
      await refreshPricing();
      setFeedback({
        type: 'success',
        text:
          res.activeSemester === 'sem-1'
            ? 'تم تفعيل وضع الفصل الدراسي الأول (الترم الثاني مقفول تلقائياً للصف الأول).'
            : 'تم تفعيل وضع الفصل الدراسي الثاني (وحدات الترم الثاني مفتوحة للمشتركين).',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'تعذر تحديث الفصل الدراسي.',
      });
    } finally {
      setTermSaving(false);
    }
  };

  const applyQuickPreset = (preset: 'lock_g1_sem2' | 'open_term1_free' | 'open_python_free') => {
    setFeedback(null);
    setPolicy((prev) => {
      const nextUnits = { ...prev.units };
      const nextTracks = { ...prev.tracks };

      if (preset === 'lock_g1_sem2') {
        for (const u of units.filter(
          (item) => item.gradeId === 'grade-1' && item.semesterId === 'sem-2',
        )) {
          nextUnits[u.id] = {
            mode: 'locked',
            reason: 'محتوى الترم الثاني مغلق حالياً من قِبل الإدارة حتى بداية الفصل الثاني.',
          };
        }
      } else if (preset === 'open_term1_free') {
        for (const u of units.filter(
          (item) => item.gradeId === 'grade-1' && item.semesterId === 'sem-1',
        )) {
          nextUnits[u.id] = { mode: 'free_preview' };
        }
      } else if (preset === 'open_python_free') {
        nextTracks.python = { mode: 'free_preview' };
      }

      return { ...prev, units: nextUnits, tracks: nextTracks };
    });
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesFilters = (
    itemGradeId: string,
    title: string,
    override: AccessControlEntry | undefined,
  ): boolean => {
    if (gradeFilter !== 'all' && itemGradeId !== gradeFilter) return false;
    if (normalizedQuery && !title.toLowerCase().includes(normalizedQuery)) return false;
    const mode = override?.mode || 'default';
    if (statusFilter === 'overridden') return mode !== 'default';
    if (statusFilter === 'locked') return mode === 'locked';
    if (statusFilter === 'free_preview') return mode === 'free_preview';
    return true;
  };

  const filteredUnits = units.filter((u) =>
    matchesFilters(u.gradeId, `${u.title} ${u.id}`, policy.units[u.id]),
  );
  const filteredTracks = programmingLanguages.filter((l) =>
    matchesFilters(l.gradeId, `${l.name} ${l.nameAr} ${l.id}`, policy.tracks[l.id]),
  );
  const filteredExams = cumulativeExams.filter((e) =>
    matchesFilters(e.gradeId, `${e.title} ${e.id}`, policy.exams[e.id]),
  );
  const trackPriceMap = Object.fromEntries(
    PROGRAMMING_PRICING.tracks.map((t) => [t.languageId, t.price]),
  );

  return {
    policy,
    setPolicy,
    savedPolicy,
    activeSemester,
    loading,
    saving,
    termSaving,
    feedback,
    gradeFilter,
    setGradeFilter,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    isDirty,
    overrideCounts,
    loadFromServer,
    setSectionEntry,
    setSectionReason,
    handleSavePolicy,
    handleResetAll,
    handleSwitchSemester,
    applyQuickPreset,
    filteredUnits,
    filteredTracks,
    filteredExams,
    trackPriceMap,
  };
}
