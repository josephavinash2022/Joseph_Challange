import { test, expect, DEMO_CREDENTIALS } from '../fixtures/testFixtures';

test.describe('Critical Path Smoke Suite @smoke', () => {
  test('renders authenticated banking balances on landing @smoke', async ({ portalPage }) => {
    await portalPage.goto();

    await expect(portalPage.page.getByTestId('balance-chk-101')).toHaveText('$5000.00');
    await expect(portalPage.page.getByTestId('balance-sav-202')).toHaveText('$12500.00');
  });

  test('executes fund transfer and updates ledger @smoke', async ({ portalPage }) => {
    await portalPage.goto();

    await portalPage.submitTransfer({
      fromAccountId: 'chk-101',
      toAccountId: 'sav-202',
      amount: '250.00',
      memo: 'Automated smoke transfer',
    });

    await expect(portalPage.statusBanner).toContainText('Transfer of $250.00 completed.');
    await expect(portalPage.page.getByTestId('balance-chk-101')).toHaveText('$4750.00');
    await expect(portalPage.page.getByTestId('balance-sav-202')).toHaveText('$12750.00');

    await portalPage.openLedger();
    await expect(portalPage.page.getByTestId('ledger-body')).toContainText('Automated smoke transfer');
  });

  test('rejects invalid login credentials in fresh context @smoke', async ({ browser }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();
    await page.goto('/');

    await page.getByTestId('email-input').fill(DEMO_CREDENTIALS.email);
    await page.getByTestId('password-input').fill('WrongPassword!');
    await page.getByTestId('login-submit').click();

    await expect(page.getByTestId('error-banner')).toContainText('Invalid email or password');
    await context.close();
  });
});
