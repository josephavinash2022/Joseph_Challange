import { test, expect } from '../fixtures/testFixtures';

test.describe('Banking Fund Transfer Regression @regression', () => {
  test('blocks transfer exceeding available balance', async ({ portalPage }) => {
    await portalPage.goto();

    await portalPage.submitTransfer({
      fromAccountId: 'chk-101',
      toAccountId: 'sav-202',
      amount: '9500',
      memo: 'Overdraft attempt',
    });

    await expect(portalPage.errorBanner).toContainText('Insufficient funds in source account');
    await expect(portalPage.page.getByTestId('balance-chk-101')).toHaveText('$5000.00');
  });

  test('blocks transfer between identical source and destination accounts', async ({ portalPage }) => {
    await portalPage.goto();

    await portalPage.submitTransfer({
      fromAccountId: 'chk-101',
      toAccountId: 'chk-101',
      amount: '100',
    });

    await expect(portalPage.errorBanner).toContainText('Source and destination accounts must be different');
  });

  test('enforces $10,000 regulatory single-transfer ceiling', async ({ portalPage }) => {
    await portalPage.goto();

    await portalPage.submitTransfer({
      fromAccountId: 'sav-202',
      toAccountId: 'chk-101',
      amount: '10500',
    });

    await expect(portalPage.errorBanner).toContainText('exceeds $10,000 daily regulatory limit');
  });

  test('verifies UI transfer persists across GraphQL backend ledger', async ({ portalPage, page }) => {
    await portalPage.goto();

    await portalPage.submitTransfer({
      fromAccountId: 'sav-202',
      toAccountId: 'chk-101',
      amount: '500',
      memo: 'Cross-layer GraphQL check',
    });

    await expect(portalPage.statusBanner).toContainText('Transfer of $500.00 completed.');

    const gqlResponse = await page.request.post('/graphql', {
      data: { query: '{ accounts { id balance } transactions { id description amount } }' },
    });
    expect(gqlResponse.ok()).toBeTruthy();
    const { data } = await gqlResponse.json();
    const checking = data.accounts.find((a: { id: string; balance: number }) => a.id === 'chk-101');
    expect(checking.balance).toBe(5500);
    expect(data.transactions[0].description).toBe('Cross-layer GraphQL check');
  });
});
