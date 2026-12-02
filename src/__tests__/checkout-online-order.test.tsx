// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CheckoutModal } from '@/features/billing/components/checkout/CheckoutModal';
import { RootProviders } from '@/shell/providers';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

describe('CheckoutModal online order flow', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method || 'GET';

      if (url === '/api/auth/session') {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            user: {
              id: 'stu-1',
              email: 'student@example.test',
              role: 'student',
              name: 'طالب تجريبي',
              gradeId: 'grade-2',
              avatar: '',
              subscriptionType: 'none',
              subscribedUnitIds: [],
            },
          }),
        } as Response;
      }

      if (url === '/api/pricing') {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            pricing: {},
            activeSemester: 'sem-1',
            accessPolicy: { units: {}, tracks: {}, exams: {} },
          }),
        } as Response;
      }

      if (url === '/api/payments/orders' && method === 'GET') {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            paymobEnabled: true,
            fawryEnabled: true,
            anyOnlineGatewayEnabled: true,
          }),
        } as Response;
      }

      if (url === '/api/payments/orders' && method === 'POST') {
        const body = JSON.parse(String(init?.body || '{}'));
        expect(body.merchant_order_id).toBeUndefined();
        expect(body.orderId).toBeUndefined();
        expect(body.userId).toBeUndefined();
        expect(body.amountPiasters).toBeUndefined();
        expect(body).toEqual({ provider: 'fawry', plan: 'term', unitIds: [] });
        return {
          ok: true,
          status: 201,
          json: async () => ({
            success: true,
            order: {
              id: 'ord_test_123',
              provider: 'fawry',
              plan: 'term',
              amountPiasters: 24000,
              status: 'pending',
            },
          }),
        } as Response;
      }

      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
  });

  it('loads gateway readiness and submits a server-priced order to POST /api/payments/orders', async () => {
    render(
      <RootProviders>
        <CheckoutModal isOpen={true} onClose={vi.fn()} initialPlan="term" gradeId="grade-2" />
      </RootProviders>,
    );

    await waitFor(() => expect(screen.queryByText('قريباً')).toBeNull());

    fireEvent.click(screen.getByRole('button', { name: /فوري \/ فيزا/ }));
    const fawryBtn = await screen.findByRole('button', { name: 'فوري (Fawry)' });
    fireEvent.click(fawryBtn);

    fireEvent.click(screen.getByRole('button', { name: /إنشاء طلب الدفع/ }));

    expect(await screen.findByText('ord_test_123')).toBeTruthy();
    expect(screen.getAllByText('240 ج.م').length).toBeGreaterThanOrEqual(2);
  });
});
