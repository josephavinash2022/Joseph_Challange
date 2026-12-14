import { test as setup, expect } from '@playwright/test';
import path from 'path';
import { LoginPage } from '../pages/LoginPage';
import { DEMO_CREDENTIALS } from '../fixtures/testFixtures';

const AUTH_FILE = path.join(__dirname, '../../../playwright/.auth/user.json');

setup('authenticate member session', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(DEMO_CREDENTIALS.email, DEMO_CREDENTIALS.password);

  await expect(page.getByTestId('welcome-user')).toContainText('Joseph Avinash');
  await page.context().storageState({ path: AUTH_FILE });
});
