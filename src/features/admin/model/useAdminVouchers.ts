'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import { apiFetch } from '@/lib/client/api';

export interface VoucherItem {
  code: string;
  plan: 'unit' | 'term';
  gradeId: string | null;
  unitIds: string[];
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: number;
}

export interface GatewayStatus {
  paymobEnabled: boolean;
  fawryEnabled: boolean;
  anyOnlineGatewayEnabled: boolean;
}

export function useAdminVouchers() {
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [gateway, setGateway] = useState<GatewayStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [togglingCode, setTogglingCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const [count, setCount] = useState('5');
  const [prefix, setPrefix] = useState('CODY');
  const [plan, setPlan] = useState<'term' | 'unit'>('term');
  const [gradeId, setGradeId] = useState<'all' | 'grade-1' | 'grade-2'>('grade-2');
  const [selectedUnits, setSelectedUnits] = useState<string[]>([]);
  const [maxUses, setMaxUses] = useState('1');
  const [recentCodes, setRecentCodes] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'disabled' | 'exhausted'>(
    'all',
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [vRes, gRes] = await Promise.all([
        apiFetch('/api/admin/vouchers', { cache: 'no-store' }),
        apiFetch('/api/payments/orders', { cache: 'no-store' }),
      ]);
      if (!vRes.ok) throw new Error('failed_vouchers');
      const vData = await vRes.json();
      setVouchers(vData.vouchers || []);
      if (gRes.ok) {
        setGateway(await gRes.json());
      }
    } catch {
      setError('تعذر تحميل قائمة أكواد الشحن.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const gradeItems = useMemo(() => {
    if (gradeId === 'all') {
      return Object.values(GRADE_PRICING).flatMap((g) => g.individualItems);
    }
    return GRADE_PRICING[gradeId]?.individualItems || [];
  }, [gradeId]);

  const toggleSelectedUnit = (id: string) => {
    setSelectedUnits((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const res = await apiFetch('/api/admin/vouchers', {
        method: 'POST',
        body: {
          count: Number(count),
          prefix,
          plan,
          gradeId: gradeId === 'all' ? null : gradeId,
          unitIds: plan === 'unit' ? selectedUnits : [],
          maxUses: Number(maxUses),
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'تعذر إنشاء الأكواد.');
        return;
      }

      const created: VoucherItem[] = data.vouchers || [];
      setRecentCodes(created.map((v) => v.code));
      setVouchers((prev) => [...created, ...prev]);
      setNotice(`تم توليد ${created.length} كود شحن عشوائي بنجاح.`);
    } catch {
      setError('حدث خطأ أثناء الاتصال بالخادم لتوليد الأكواد.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (voucher: VoucherItem) => {
    setTogglingCode(voucher.code);
    setError(null);
    try {
      const res = await apiFetch('/api/admin/vouchers', {
        method: 'PATCH',
        body: { code: voucher.code, isActive: !voucher.isActive },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'تعذر تحديث حالة الكود.');
        return;
      }
      setVouchers((prev) => prev.map((v) => (v.code === voucher.code ? data.voucher : v)));
    } catch {
      setError('تعذر الاتصال بالخادم لتعديل حالة الكود.');
    } finally {
      setTogglingCode(null);
    }
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedCode(text);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const filteredVouchers = useMemo(() => {
    const q = search.trim().toUpperCase();
    return vouchers.filter((v) => {
      if (q && !v.code.includes(q)) return false;
      if (statusFilter === 'active') return v.isActive && v.usedCount < v.maxUses;
      if (statusFilter === 'disabled') return !v.isActive;
      if (statusFilter === 'exhausted') return v.usedCount >= v.maxUses;
      return true;
    });
  }, [vouchers, search, statusFilter]);

  return {
    gateway,
    loading,
    submitting,
    togglingCode,
    error,
    notice,
    copiedCode,
    count,
    setCount,
    prefix,
    setPrefix,
    plan,
    setPlan,
    gradeId,
    setGradeId,
    selectedUnits,
    setSelectedUnits,
    maxUses,
    setMaxUses,
    recentCodes,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    gradeItems,
    filteredVouchers,
    loadData,
    toggleSelectedUnit,
    handleCreateBatch,
    handleToggleActive,
    handleCopy,
  };
}
