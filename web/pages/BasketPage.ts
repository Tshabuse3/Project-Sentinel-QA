import { Page, expect } from '@playwright/test';

export class BasketPage {
  constructor(private page: Page) {}

  rows = () => this.page.locator('mat-row');
  row = (product: string) => this.rows().filter({ hasText: product });
  quantityCell = (product: string) => this.row(product).locator('mat-cell.mat-column-quantity');
  increaseButton = (product: string) => this.quantityCell(product).locator('button').last();
  decreaseButton = (product: string) => this.quantityCell(product).locator('button').first();
  removeButton = (product: string) => this.row(product).locator('mat-cell.mat-column-remove button');
  totalPrice = () => this.page.locator('#price');
  checkoutButton = () => this.page.locator('#checkoutButton');
  // Shown inline under the basket (not as a snackbar) when the server refuses a quantity.
  limitMessage = () => this.page.getByText(/You can order only up to \d+ items of this product/i);

  async open() {
    await this.page.goto('/#/basket');
    await expect(this.checkoutButton()).toBeVisible();
  }

  // FLAKY-01 fix: the remove click can land while Angular re-renders the basket table and be lost
  // (CI run #20, Firefox: no DELETE request was sent). Wait for the server DELETE, and click again
  // only if it never went out.
  async removeItem(product: string) {
    await expect(async () => {
      const deleted = this.page.waitForResponse(
        (r) => r.url().includes('/api/BasketItems/') && r.request().method() === 'DELETE',
        { timeout: 3_000 },
      );
      await this.removeButton(product).click();
      await deleted;
    }).toPass({ timeout: 15_000 });
  }

  async expectQuantity(product: string, quantity: number) {
    await expect(this.quantityCell(product)).toContainText(new RegExp(`\\b${quantity}\\b`));
  }
}
