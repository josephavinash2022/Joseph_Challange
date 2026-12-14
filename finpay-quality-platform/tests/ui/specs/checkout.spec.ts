import { test, expect } from '../fixtures/testFixtures';

test.describe('Retail E-Commerce Checkout Regression @regression', () => {
  test('completes multi-item checkout with SAVE10 promo and debits checking @regression', async ({ portalPage }) => {
    await portalPage.goto();

    // Blazer ($240) + Security Key ($65) = $305 -> 10% off = $274.50
    await portalPage.addProductToCart('prod-1');
    await portalPage.addProductToCart('prod-3');

    await expect(portalPage.cartCount).toHaveText('2');
    await expect(portalPage.cartSubtotal).toHaveText('$305.00');

    await portalPage.completeCheckout('SAVE10');

    await expect(portalPage.statusBanner).toContainText('Paid $274.50.');
    await expect(portalPage.cartCount).toHaveText('0');

    await portalPage.bankingTab.click();
    await expect(portalPage.page.getByTestId('balance-chk-101')).toHaveText('$4725.50');
  });

  test('shows validation error for invalid promo code without debiting balance @regression', async ({ portalPage }) => {
    await portalPage.goto();
    await portalPage.addProductToCart('prod-2');

    await portalPage.completeCheckout('EXPIRED99');

    await expect(portalPage.errorBanner).toContainText('Invalid promo code');
    await expect(portalPage.cartCount).toHaveText('1');

    await portalPage.bankingTab.click();
    await expect(portalPage.page.getByTestId('balance-chk-101')).toHaveText('$5000.00');
  });

  test('prevents checkout when shopping cart is empty @regression', async ({ portalPage }) => {
    await portalPage.goto();
    await portalPage.completeCheckout();

    await expect(portalPage.errorBanner).toContainText('Cart cannot be empty');
  });
});
