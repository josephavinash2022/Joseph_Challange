import { test, expect } from '@playwright/test';
import {
  AccountsResponseSchema,
  CheckoutResponseSchema,
  TransferResponseSchema,
} from './schemas';

test.describe('REST Banking & Checkout API Suite @api', () => {
  let authToken = '';

  test.beforeEach(async ({ request }) => {
    const resetRes = await request.post('/api/test/reset');
    expect(resetRes.ok()).toBeTruthy();

    const loginRes = await request.post('/api/auth/login', {
      data: { email: 'avinash@finpay.io', password: 'FinPay2026!' },
    });
    expect(loginRes.status()).toBe(200);
    const loginBody = await loginRes.json();
    authToken = loginBody.token;
  });

  test('rejects unauthenticated requests with 401 @api', async ({ playwright, baseURL }) => {
    const unauthContext = await playwright.request.newContext({ baseURL });
    const res = await unauthContext.get('/api/accounts');
    expect(res.status()).toBe(401);
    await unauthContext.dispose();
  });

  test('validates /api/accounts response contract with Zod @api', async ({ request }) => {
    const res = await request.get('/api/accounts', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    const parsed = AccountsResponseSchema.parse(body);
    expect(parsed.accounts.find((a) => a.id === 'chk-101')?.balance).toBe(5000);
  });

  test('executes REST fund transfer and validates double-entry balance conservation @api', async ({ request }) => {
    const res = await request.post('/api/transfers', {
      headers: { Authorization: `Bearer ${authToken}` },
      data: {
        fromAccountId: 'chk-101',
        toAccountId: 'sav-202',
        amount: 1250.5,
        memo: 'API contract transfer',
      },
    });
    expect(res.status()).toBe(201);
    const body = TransferResponseSchema.parse(await res.json());

    const checking = body.accounts.find((a) => a.id === 'chk-101')!;
    const savings = body.accounts.find((a) => a.id === 'sav-202')!;
    expect(checking.balance).toBe(3749.5);
    expect(savings.balance).toBe(13750.5);
    expect(checking.balance + savings.balance).toBe(17500);
  });

  test('applies VIP25 promo only when subtotal >= $100 @api', async ({ request }) => {
    const failRes = await request.post('/api/checkout', {
      headers: { Authorization: `Bearer ${authToken}` },
      data: {
        items: [{ productId: 'prod-3', quantity: 1 }], // $65
        promoCode: 'VIP25',
      },
    });
    expect(failRes.status()).toBe(400);

    const passRes = await request.post('/api/checkout', {
      headers: { Authorization: `Bearer ${authToken}` },
      data: {
        items: [{ productId: 'prod-1', quantity: 1 }], // $240 - $25 = $215
        promoCode: 'VIP25',
      },
    });
    expect(passRes.status()).toBe(201);
    const parsed = CheckoutResponseSchema.parse(await passRes.json());
    expect(parsed.order.discount).toBe(25);
    expect(parsed.order.total).toBe(215);
  });
});
