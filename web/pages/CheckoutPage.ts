import { Page, expect } from '@playwright/test';

// The four checkout steps after the basket: address -> delivery -> payment -> order summary.
export class CheckoutPage {
  constructor(private page: Page) {}

  // Each step lists its options as table rows with a radio button.
  // Role-based locators work whether the table is built from <tr> or <mat-row> elements.
  private async selectRow(text: string | RegExp) {
    const radio = this.page.getByRole('row').filter({ hasText: text }).getByRole('radio');
    await radio.check();
    await expect(radio).toBeChecked();
  }

  async chooseAddress(fullName: string) {
    await expect(this.page).toHaveURL(/#\/address\/select/);
    await this.selectRow(fullName);
    await this.page.getByRole('button', { name: /proceed to payment selection|continue/i }).click();
  }

  async chooseDelivery(method: string | RegExp) {
    await expect(this.page).toHaveURL(/#\/delivery-method/);
    await this.selectRow(method);
    await this.page.getByRole('button', { name: /proceed to delivery method selection|continue/i }).click();
  }

  async chooseCard(lastFourDigits: string) {
    await expect(this.page).toHaveURL(/#\/payment/);
    await this.selectRow(lastFourDigits);
    await this.page.getByRole('button', { name: /proceed to review|continue/i }).click();
  }

  async placeOrder() {
    await expect(this.page).toHaveURL(/#\/order-summary/);
    await this.page.locator('#checkoutButton').click();
  }

  async expectOrderConfirmed() {
    await expect(this.page).toHaveURL(/#\/order-completion\//);
    await expect(this.page.getByText(/thank you for your purchase/i)).toBeVisible();
  }
}
