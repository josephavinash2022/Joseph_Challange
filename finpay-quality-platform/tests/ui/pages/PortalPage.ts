import { Page, Locator, expect } from '@playwright/test';

export class PortalPage {
  readonly page: Page;
  readonly welcomeUser: Locator;
  readonly logoutButton: Locator;
  readonly statusBanner: Locator;
  readonly errorBanner: Locator;

  readonly bankingTab: Locator;
  readonly retailTab: Locator;
  readonly ledgerTab: Locator;

  readonly fromAccountSelect: Locator;
  readonly toAccountSelect: Locator;
  readonly transferAmountInput: Locator;
  readonly transferMemoInput: Locator;
  readonly transferSubmitButton: Locator;

  readonly cartCount: Locator;
  readonly cartSubtotal: Locator;
  readonly promoInput: Locator;
  readonly checkoutSubmitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.welcomeUser = page.getByTestId('welcome-user');
    this.logoutButton = page.getByTestId('logout-btn');
    this.statusBanner = page.getByTestId('status-banner');
    this.errorBanner = page.getByTestId('error-banner');

    this.bankingTab = page.getByTestId('tab-banking');
    this.retailTab = page.getByTestId('tab-retail');
    this.ledgerTab = page.getByTestId('tab-ledger');

    this.fromAccountSelect = page.getByTestId('from-account');
    this.toAccountSelect = page.getByTestId('to-account');
    this.transferAmountInput = page.getByTestId('transfer-amount');
    this.transferMemoInput = page.getByTestId('transfer-memo');
    this.transferSubmitButton = page.getByTestId('transfer-submit');

    this.cartCount = page.getByTestId('cart-count');
    this.cartSubtotal = page.getByTestId('cart-subtotal');
    this.promoInput = page.getByTestId('promo-input');
    this.checkoutSubmitButton = page.getByTestId('checkout-submit');
  }

  async goto() {
    await this.page.goto('/');
    await expect(this.welcomeUser).toBeVisible();
  }

  async getAccountBalanceText(accountId: string): Promise<string> {
    return (await this.page.getByTestId(`balance-${accountId}`).textContent()) ?? '';
  }

  async submitTransfer(options: {
    fromAccountId: string;
    toAccountId: string;
    amount: string;
    memo?: string;
  }) {
    await this.bankingTab.click();
    await this.fromAccountSelect.selectOption(options.fromAccountId);
    await this.toAccountSelect.selectOption(options.toAccountId);
    await this.transferAmountInput.fill(options.amount);
    if (options.memo !== undefined) {
      await this.transferMemoInput.fill(options.memo);
    }
    await this.transferSubmitButton.click();
  }

  async addProductToCart(productId: string) {
    await this.retailTab.click();
    await this.page.getByTestId(`add-to-cart-${productId}`).click();
  }

  async completeCheckout(promoCode?: string) {
    await this.retailTab.click();
    if (promoCode) {
      await this.promoInput.fill(promoCode);
    }
    await this.checkoutSubmitButton.click();
  }

  async openLedger() {
    await this.ledgerTab.click();
    await expect(this.page.getByTestId('ledger-table')).toBeVisible();
  }
}
