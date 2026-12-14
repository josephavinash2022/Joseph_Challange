import { test, expect } from '@playwright/test';

test.describe('GraphQL Ledger Validation @api', () => {
  let authToken = '';

  test.beforeEach(async ({ request }) => {
    await request.post('/api/test/reset');
    const loginRes = await request.post('/api/auth/login', {
      data: { email: 'avinash@finpay.io', password: 'FinPay2026!' },
    });
    authToken = (await loginRes.json()).token;
  });

  test('queries accounts and transactions via GraphQL after REST mutation @api', async ({ request }) => {
    await request.post('/api/transfers', {
      headers: { Authorization: `Bearer ${authToken}` },
      data: {
        fromAccountId: 'chk-101',
        toAccountId: 'sav-202',
        amount: 300,
        memo: 'GraphQL verification transfer',
      },
    });

    const gqlRes = await request.post('/graphql', {
      headers: { Authorization: `Bearer ${authToken}` },
      data: {
        query: `{
          account(id: "chk-101") { id name balance }
          transactions { id type amount description }
        }`,
      },
    });

    expect(gqlRes.status()).toBe(200);
    const { data } = await gqlRes.json();
    expect(data.account.balance).toBe(4700);
    expect(data.transactions[0].type).toBe('TRANSFER');
    expect(data.transactions[0].description).toBe('GraphQL verification transfer');
  });

  test('returns GraphQL error payload on unsupported field @api', async ({ request }) => {
    const gqlRes = await request.post('/graphql', {
      headers: { Authorization: `Bearer ${authToken}` },
      data: { query: '{ nonExistentField { id } }' },
    });
    expect(gqlRes.status()).toBe(400);
    const body = await gqlRes.json();
    expect(body.errors[0].message).toContain('Unsupported GraphQL field');
  });
});
