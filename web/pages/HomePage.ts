import { Page, expect } from '@playwright/test';

export class HomePage {
  constructor(private page: Page) {}

  async navigate() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.dismissWelcomeMessage();
    // Wait until the catalogue has actually loaded from the API before a test searches or clicks.
    await expect(this.page.locator('article').first()).toBeVisible({ timeout: 15000 });
  }

  async dismissWelcomeMessage() {
    const dismissButton = this.page.locator('button').filter({
      has: this.page.locator('span.hide-lt-sm', {
        hasText: 'Dismiss',
      }),
    });

    if (await dismissButton.isVisible().catch(() => false)) {
      await dismissButton.click();
    }
  }

  async verifyPageTitle() {
    await expect(this.page).toHaveTitle(/OWASP Juice Shop/i);
  }

  async verifyProductCatalogue() {
    await expect(this.page.getByText('All Products')).toBeVisible();
  }

  async verifyAppleJuiceIsVisible() {
    await expect(
      this.page.getByText('Apple Juice (1000ml)')
    ).toBeVisible();
  }
}