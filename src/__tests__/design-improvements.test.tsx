import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { isValidPdfUrl } from '@/shared/lib/media';
import { LockedNotice } from '@/shared/ui/feedback/LockedNotice';
import { Footer } from '@/shell/layouts/Footer';
import { RootProviders } from '@/shell/providers';
import { CheckoutModal } from '@/features/billing/components/checkout/CheckoutModal';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('next/image', () => ({
  default: (props: Record<string, unknown>) =>
    React.createElement('img', { src: String(props.src ?? ''), alt: String(props.alt ?? '') }),
}));

import { ProgressRing } from '@/shared/ui/display/ProgressRing';

describe('ProgressRing (Wave 1)', () => {
  it('renders the clamped value and exposes progressbar semantics', () => {
    const html = renderToStaticMarkup(<ProgressRing value={75} label="الإنجاز الإجمالي" />);
    expect(html).toContain('75%');
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-valuenow="75"');
    expect(html).toContain('aria-label="الإنجاز الإجمالي"');
  });

  it('clamps out-of-range values to 0..100', () => {
    expect(renderToStaticMarkup(<ProgressRing value={150} />)).toContain('100%');
    expect(renderToStaticMarkup(<ProgressRing value={-20} />)).toContain('0%');
  });

  it('renders a purple ring with the accent token', () => {
    const html = renderToStaticMarkup(<ProgressRing value={40} color="purple" />);
    expect(html).toContain('stroke="var(--accent)"');
  });
});

describe('Design & UX improvements', () => {
  it('accepts external HTTP(S) URLs and /materials/ paths in isValidPdfUrl', () => {
    expect(isValidPdfUrl('https://cdn.example.com/guide.pdf')).toBe(true);
    expect(isValidPdfUrl('http://localhost:3000/file.pdf')).toBe(true);
    expect(isValidPdfUrl('/materials/u1-l1.pdf')).toBe(true);
    expect(isValidPdfUrl('/materials/')).toBe(false);
    expect(isValidPdfUrl('')).toBe(false);
    expect(isValidPdfUrl(null)).toBe(false);
    expect(isValidPdfUrl('javascript:alert(1)')).toBe(false);
  });

  it('renders subscription and sequence LockedNotice variants with primary and secondary actions', () => {
    const html = renderToStaticMarkup(
      <LockedNotice
        variant="subscription"
        title="درس مقفل بالاشتراك"
        reason="فعّل باقة الوحدة للوصول"
        recommendedAction="عرض باقات الاشتراك"
        onAction={vi.fn()}
        secondaryActionLabel="العودة للمنهج النظري"
        onSecondaryAction={vi.fn()}
      />,
    );

    expect(html).toContain('عرض باقات الاشتراك');
    expect(html).toContain('العودة للمنهج النظري');
    expect(html).toContain('<h2');
    expect(html).not.toContain('<h4');
  });

  it('uses h2 headings inside Footer instead of skipped h4 levels', () => {
    const html = renderToStaticMarkup(<Footer onNavigate={vi.fn()} />);

    expect(html).toContain('<h2');
    expect(html).not.toContain('<h4');
    expect(html).toContain('مسارات التعلم');
    expect(html).toContain('الدعم والخدمات');
  });

  it('renders CheckoutModal inside RootProviders without CurriculumProvider', () => {
    const html = renderToStaticMarkup(
      <RootProviders>
        <CheckoutModal isOpen={true} onClose={vi.fn()} initialPlan="unit" gradeId="grade-2" />
      </RootProviders>,
    );

    expect(html).toContain('إتمام الاشتراك وتأكيد الدفع');
    expect(html).toContain('قريباً');
  });
});
