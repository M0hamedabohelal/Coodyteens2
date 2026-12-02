'use client';

import React from 'react';
import { CreditCard } from 'lucide-react';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';
import { useAdminVouchers } from '@/features/admin/model/useAdminVouchers';
import { VoucherGeneratorCard } from '@/features/admin/components/vouchers/VoucherGeneratorCard';
import { VouchersRegistryTable } from '@/features/admin/components/vouchers/VouchersRegistryTable';

export const AdminVouchersPage: React.FC = () => {
  const {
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
  } = useAdminVouchers();

  return (
    <div className="space-y-6 animate-fade-in">
      <Card padding="md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2">
                جاهزية بوابات الدفع الإلكتروني (Paymob &amp; Fawry Webhooks)
                <Badge variant={gateway?.anyOnlineGatewayEnabled ? 'success' : 'neutral'} size="sm">
                  {gateway?.anyOnlineGatewayEnabled ? 'متصل' : 'أكواد الشحن مفعّلة'}
                </Badge>
              </h2>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                نقاط التحقق المشفّرة (<code dir="ltr">/api/webhooks/payments/paymob</code> و
                <code dir="ltr">/api/webhooks/payments/fawry</code>) مفعّلة وتتحقق من HMAC-SHA512 /
                SHA-256 فور ضبط مفاتيح البيئة.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 text-xs font-bold">
            <Badge variant={gateway?.paymobEnabled ? 'success' : 'warning'} size="sm">
              Paymob: {gateway?.paymobEnabled ? 'جاهز' : 'ينتظر PAYMOB_HMAC_SECRET'}
            </Badge>
            <Badge variant={gateway?.fawryEnabled ? 'success' : 'warning'} size="sm">
              Fawry: {gateway?.fawryEnabled ? 'جاهز' : 'ينتظر FAWRY_SECURITY_KEY'}
            </Badge>
          </div>
        </div>
      </Card>

      <VoucherGeneratorCard
        count={count}
        onChangeCount={setCount}
        prefix={prefix}
        onChangePrefix={setPrefix}
        plan={plan}
        onChangePlan={setPlan}
        gradeId={gradeId}
        onChangeGradeId={(val) => {
          setGradeId(val);
          setSelectedUnits([]);
        }}
        maxUses={maxUses}
        onChangeMaxUses={setMaxUses}
        gradeItems={gradeItems}
        selectedUnits={selectedUnits}
        onToggleSelectedUnit={toggleSelectedUnit}
        submitting={submitting}
        error={error}
        notice={notice}
        recentCodes={recentCodes}
        onSubmit={handleCreateBatch}
        onCopy={handleCopy}
      />

      <VouchersRegistryTable
        vouchers={filteredVouchers}
        loading={loading}
        togglingCode={togglingCode}
        copiedCode={copiedCode}
        search={search}
        onChangeSearch={setSearch}
        statusFilter={statusFilter}
        onChangeStatusFilter={setStatusFilter}
        onRefresh={loadData}
        onCopy={handleCopy}
        onToggleActive={handleToggleActive}
      />
    </div>
  );
};
