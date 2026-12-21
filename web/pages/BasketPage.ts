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

  async expectQuantity(product: string, quantity: number) {
    await expect(this.quantityCell(product)).toContainText(new RegExp(`\\b${quantity}\\b`));
  }
}
