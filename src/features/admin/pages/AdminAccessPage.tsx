'use client';

import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
} from 'lucide-react';
import { mockGrades } from '@/features/curriculum/data/grades';
import { Button } from '@/shared/ui/forms/Button';
import { useAdminAccess } from '@/features/admin/model/useAdminAccess';
import { AccessSemesterCard } from '@/features/admin/components/access/AccessSemesterCard';
import { AccessUnitsSection } from '@/features/admin/components/access/AccessUnitsSection';
import { AccessTracksExamsSection } from '@/features/admin/components/access/AccessTracksExamsSection';

export const AdminAccessPage: React.FC = () => {
  const {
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
  } = useAdminAccess();

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-xs">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--primary)]">
            <ShieldCheck className="w-4 h-4" />
            <span>صلاحيات المحتوى والتحكم المباشر</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
            التحكم في القفل والفتح والإتاحة المجانية
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            تحكم فورياً في قفل أو فتح أي وحدة دراسية، مسار برمجي، أو اختبار تراكمي. حالة «قفل يدوي»
            تغلق المحتوى عن جميع الطلاب فوراً، وحالة «فتح مجاناً» تفتحه للجميع دون الحاجة لاشتراك.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
            onClick={loadFromServer}
            disabled={loading || saving}
          >
            تحديث الحالة
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<RotateCcw className="w-4 h-4" />}
            onClick={handleResetAll}
            disabled={saving || overrideCounts.total === 0}
          >
            إرجاع الكل للافتراضي
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={
              saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />
            }
            onClick={handleSavePolicy}
            disabled={saving || !isDirty}
          >
            {saving ? 'جاري الحفظ...' : isDirty ? 'حفظ وتطبيق التغييرات' : 'محفوظ ومطبق'}
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 p-3.5 rounded-xl border text-xs sm:text-sm font-bold ${
            feedback.type === 'success'
              ? 'bg-success/10 border-success/30 text-[var(--success)]'
              : 'bg-red-500/10 border-red-500/30 text-[var(--danger)]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">
              التخصيصات النشطة
            </span>
            <span className="text-2xl font-bold text-[var(--ink)]">{overrideCounts.total}</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">
              مقفول يدوياً من الإدارة
            </span>
            <span className="text-2xl font-bold text-[var(--gold-ink)]">
              {overrideCounts.locked}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[var(--gold)]/10 text-[var(--gold-ink)] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-[var(--ink-muted)] block">
              مفتوح مجاناً للجميع
            </span>
            <span className="text-2xl font-bold text-[var(--success)]">
              {overrideCounts.freePreview}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-success/10 text-[var(--success)] flex items-center justify-center">
            <Unlock className="w-5 h-5" />
          </div>
        </div>
      </div>

      <AccessSemesterCard
        activeSemester={activeSemester}
        termSaving={termSaving}
        onSwitchSemester={handleSwitchSemester}
        onApplyPreset={applyQuickPreset}
      />

      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--line)] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'grade-1', 'grade-2'] as const).map((g) => {
            const label =
              g === 'all' ? 'جميع الصفوف' : mockGrades.find((x) => x.id === g)?.name || g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGradeFilter(g)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  gradeFilter === g
                    ? 'bg-[var(--primary)] text-white dark:text-[var(--bg)] border-transparent'
                    : 'bg-[var(--bg-alt)] text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            );
          })}

          <div className="h-5 w-px bg-[var(--line)] mx-1 hidden sm:block" />

          {(
            [
              { id: 'all', label: 'كل الحالات' },
              { id: 'overridden', label: 'المعدّلة فقط' },
              { id: 'locked', label: 'مقفولة' },
              { id: 'free_preview', label: 'مجانية للجميع' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                statusFilter === st.id
                  ? 'bg-[var(--ink)] text-[var(--surface)] border-transparent'
                  : 'bg-transparent text-[var(--ink-muted)] border-[var(--line)] hover:text-[var(--ink)]'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search
            className="w-4 h-4 text-[var(--ink-muted)] absolute start-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث باسم الوحدة أو المسار..."
            className="w-full ps-9 pe-3 py-2 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)] text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--primary)] focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          />
        </div>
      </div>

      <AccessUnitsSection
        units={filteredUnits}
        policy={policy}
        activeSemester={activeSemester}
        onChangeMode={setSectionEntry}
        onChangeReason={setSectionReason}
      />

      <AccessTracksExamsSection
        tracks={filteredTracks}
        exams={filteredExams}
        policy={policy}
        activeSemester={activeSemester}
        trackPriceMap={trackPriceMap}
        onChangeMode={setSectionEntry}
        onChangeReason={setSectionReason}
      />

      {isDirty && (
        <div className="fixed bottom-4 inset-x-4 md:start-72 md:end-4 z-30 max-w-3xl mx-auto p-3.5 rounded-2xl bg-[var(--surface)]/95 backdrop-blur-md border-2 border-[var(--primary)] shadow-nile-2 flex items-center justify-between gap-3">
          <div className="text-xs sm:text-sm font-bold text-[var(--ink)]">
            يوجد تعديلات غير محفوظة على صلاحيات الوحدات والمسارات.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPolicy(savedPolicy)}
              disabled={saving}
            >
              تراجع
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={
                saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />
              }
              onClick={handleSavePolicy}
              disabled={saving}
            >
              {saving ? 'جاري الحفظ...' : 'حفظ الآن'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
