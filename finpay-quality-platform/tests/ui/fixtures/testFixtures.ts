import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { PortalPage } from '../pages/PortalPage';

export const DEMO_CREDENTIALS = {
  email: process.env.DEMO_EMAIL || 'avinash@finpay.io',
  password: process.env.DEMO_PASSWORD || 'FinPay2026!',
};

type FinPayFixtures = {
  loginPage: LoginPage;
  portalPage: PortalPage;
  resetState: void;
};

export const test = base.extend<FinPayFixtures>({
  resetState: [
    async ({ request }, use) => {
      const res = await request.post('/api/test/reset');
      expect(res.ok()).toBeTruthy();
      await use();
    },
    { auto: true },
  ],
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  portalPage: async ({ page }, use) => {
    await use(new PortalPage(page));
  },
});

export { expect };
