'use client';

import { useEffect, useRef, useState } from 'react';
import { useNotifications } from '@/shared/context';
import { useAuth } from '@/features/auth';
import { useOptionalProgress } from '@/features/progress';
import {
  ALL_PRICING_ITEMS,
  PricingItem,
} from '@/features/billing/data/pricingPlans';
import { usePricing } from '@/features/billing/model/PricingContext';
import {
  DEFAULT_ACCESS_CONTROL_POLICY,
  getUnitAccessOverride,
  isUnitEffectiveTermLocked,
} from '@/lib/accessControlPolicy';
import { PaymentTab } from '@/features/billing/components/checkout/PaymentMethodTabs';
import { useOnlineOrder } from '@/features/billing/model/useOnlineOrder';
import { useVoucherRedeem } from '@/features/billing/model/useVoucherRedeem';

interface UseCheckoutModalArgs {
  isOpen: boolean;
  initialPlan?: 'unit' | 'term' | 'bundle' | 'term-1' | 'term-2';
  initialUnitId?: string;
  initialUnitIds?: string[];
  gradeId?: string;
  customTitle?: string;
  customPrice?: number;
  onSuccess?: (planTitle: string) => void;
}

export function useCheckoutModal({
  isOpen,
  initialPlan = 'term',
  initialUnitId = 'unit-1',
  initialUnitIds,
  gradeId,
  // customTitle/customPrice describe the unit-side item the modal was
  // opened for; they intentionally play no part in the term price (C2/F2)
  // and are not destructured here.
  onSuccess,
}: UseCheckoutModalArgs) {
  const { user, refreshSession } = useAuth();
  const { addNotification } = useNotifications();
  const progressCtx = useOptionalProgress();
  const refreshProgress = progressCtx?.refreshProgress;
  const {
    gradePricingFor,
    itemById,
    programming,
    programmingItems,
    activeSemester,
    isTerm2Locked,
    accessPolicy = DEFAULT_ACCESS_CONTROL_POLICY,
  } = usePricing();

  const activeGradeId = gradeId || user?.gradeId || 'grade-2';
  const gradePricing = gradePricingFor(activeGradeId);

  const isCheckoutItemDisabled = (item: { id: string; semesterId?: string }) => {
    const unitOverride = getUnitAccessOverride(accessPolicy, item.id);
    if (unitOverride.mode === 'locked') return true;
    return isUnitEffectiveTermLocked(
      { id: item.id, gradeId: activeGradeId, semesterId: item.semesterId },
      activeSemester,
      accessPolicy,
    );
  };

  const resolveInitialIds = (): string[] => {
    const wanted = initialUnitIds && initialUnitIds.length > 0 ? initialUnitIds : [initialUnitId];
    const valid = wanted.filter((id): id is string => {
      if (!id) return false;
      const gradeItem = gradePricing.individualItems.find((i) => i.id === id);
      if (gradeItem) {
        return !isCheckoutItemDisabled(gradeItem);
      }
      return ALL_PRICING_ITEMS.some((i) => i.id === id);
    });
    const fallbackItem = gradePricing.individualItems.find((i) => !isCheckoutItemDisabled(i));
    return valid.length > 0
      ? Array.from(new Set(valid))
      : [fallbackItem?.id || initialUnitId || 'unit-1'];
  };

  const isTermLike =
    initialPlan === 'term' ||
    initialPlan === 'bundle' ||
    initialPlan === 'term-1' ||
    initialPlan === 'term-2';

  // The exact term plan the checkout bills. 'term-2' falls back to 'term-1'
  // while semester 2 is locked (the term-2 card is disabled then, and the
  // server rejects term-2 orders in that window anyway).
  const effectiveInitialTermPlan: 'term' | 'term-1' | 'term-2' | 'bundle' =
    initialPlan === 'term-2' && isTerm2Locked
      ? 'term-1'
      : initialPlan === 'term-1' || initialPlan === 'term-2' || initialPlan === 'bundle'
        ? initialPlan
        : 'term';

  const [selectedPlan, setSelectedPlan] = useState<'unit' | 'term'>(isTermLike ? 'term' : 'unit');
  const [selectedTermPlan, setSelectedTermPlan] =
    useState<'term' | 'term-1' | 'term-2' | 'bundle'>(effectiveInitialTermPlan);
  const [selectedUnits, setSelectedUnits] = useState<string[]>(resolveInitialIds);
  const [activeTab, setActiveTab] = useState<PaymentTab>('wallets');
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const onlineOrder = useOnlineOrder(isOpen);

  const selectedItems: PricingItem[] = (() => {
    const picks = selectedUnits
      .map((id) => itemById(id, activeGradeId) || ALL_PRICING_ITEMS.find((i) => i.id === id))
      .filter((i): i is PricingItem => !!i);
    return picks.length > 0
      ? picks
      : ([
          itemById(gradePricing.individualItems[0]?.id, activeGradeId) ||
            gradePricing.individualItems[0],
        ].filter(Boolean) as PricingItem[]);
  })();
  const unitTotal = selectedItems.reduce((sum, i) => sum + i.price, 0);

  const getPlanInfo = () => {
    // (C2/F2) This is the TERM option's price/title — it is what the
    // PlanSelector's term button displays and what currentPrice bills in
    // term mode, so it must always be the term plan's own price. A custom
    // price belongs to the specific unit/track the modal was opened for
    // and must never leak into the term option: a track modal opened with
    // customPrice 120 used to show "120 ج.م / العام كاملاً" while the
    // server billed the 200 EGP full-term plan. Term pricing follows the
    // currently selected term plan, not the plan the modal opened with.
    // (customPrice/customTitle still describe the unit-side item; the
    // server bills unit mode from the selected unit ids, so they play no
    // part in the displayed term price.)
    if (selectedTermPlan === 'term-1' && gradePricing.term1Plan) {
      return { price: gradePricing.term1Plan.price, title: gradePricing.term1Plan.name };
    }
    if (selectedTermPlan === 'term-2' && gradePricing.term2Plan && !isTerm2Locked) {
      return { price: gradePricing.term2Plan.price, title: gradePricing.term2Plan.name };
    }
    if (selectedTermPlan === 'term-2' && isTerm2Locked && gradePricing.term1Plan) {
      return { price: gradePricing.term1Plan.price, title: gradePricing.term1Plan.name };
    }
    if (selectedTermPlan === 'bundle') {
      return {
        price: programming.bundlePlan.price,
        title: programming.bundlePlan.name,
      };
    }
    return { price: gradePricing.fullTermPlan.price, title: gradePricing.fullTermPlan.name };
  };

  const planInfo = getPlanInfo();
  const currentPrice = selectedPlan === 'term' ? planInfo.price : unitTotal;
  const currentPlanTitle =
    selectedPlan === 'term'
      ? planInfo.title
      : `${selectedItems.map((i) => i.shortName).join(' + ')} (${unitTotal} ج.م)`;

  const {
    voucherCode,
    setVoucherCode,
    voucherLoading,
    voucherError,
    isSuccess,
    successMessage,
    resetVoucherState,
    handleVoucherRedeem,
  } = useVoucherRedeem({
    selectedPlan,
    selectedItems,
    selectedUnits,
    currentPlanTitle,
    onSuccess,
  });

  const initialUnitIdsKey = (initialUnitIds || []).join('|');
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }
    if (wasOpenRef.current) return;
    wasOpenRef.current = true;
    setSelectedPlan(isTermLike ? 'term' : 'unit');
    setSelectedTermPlan(effectiveInitialTermPlan);
    setSelectedUnits(resolveInitialIds());
    resetVoucherState();
    setCopiedType(null);
  }, [isOpen, initialPlan, initialUnitId, initialUnitIdsKey, activeGradeId, effectiveInitialTermPlan]);

  const toggleUnit = (id: string) => {
    setSelectedUnits((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id],
    );
  };

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  const handleWhatsAppConfirm = () => {
    addNotification({
      title: '⏳ تم تسجيل طلب التحويل',
      message:
        'تم إرسال بيانات التحويل بنجاح. سيتم مراجعة الإيصال وتفعيل الحساب بعد التحقق من المشرف.',
      type: 'system',
    });

    const studentName = user?.name || 'طالب';
    const message = encodeURIComponent(
      `السلام عليكم، أنا ${studentName}، قمت بتحويل مبلغ ${currentPrice} ج.م للاشتراك في "${currentPlanTitle}" عبر منصة CodyTeens التعليمية، وأرفق لكم إيصال التحويل لتفعيل حسابي.`,
    );
    window.open(`https://wa.me/201023456789?text=${message}`, '_blank');
  };

  const handleCreateOnlineOrder = async () => {
    const order = await onlineOrder.createOrder({
      // Send the exact plan so the server bills the semester/bundle price,
      // not the full-term price.
      plan: selectedPlan === 'term' ? selectedTermPlan : 'unit',
      unitIds: selectedUnits,
    });
    if (order) {
      addNotification({
        title: 'تم إنشاء طلب الدفع الإلكتروني',
        message: `مرجع الطلب ${order.id} بمبلغ ${order.amountPiasters / 100} ج.م بانتظار تأكيد البوابة.`,
        type: 'system',
      });
    }
  };

  const handleRefreshAfterOrder = () => {
    void refreshSession()
      .then(() => refreshProgress?.())
      .catch(() => {});
  };

  return {
    activeGradeId,
    gradePricing,
    programming,
    programmingItems,
    activeSemester,
    accessPolicy,
    selectedPlan,
    setSelectedPlan,
    selectedUnits,
    toggleUnit,
    selectedItems,
    unitTotal,
    planInfo,
    currentPrice,
    activeTab,
    setActiveTab,
    copiedType,
    copyToClipboard,
    voucherCode,
    setVoucherCode,
    voucherLoading,
    voucherError,
    isSuccess,
    successMessage,
    handleVoucherRedeem,
    handleWhatsAppConfirm,
    onlineOrder,
    handleCreateOnlineOrder,
    handleRefreshAfterOrder,
  };
}
