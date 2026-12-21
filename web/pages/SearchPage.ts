import { Page, expect } from '@playwright/test';

export class SearchPage {
  constructor(private page: Page) {}

  async searchForProduct(product: string) {
    const openSearchButton = this.page.getByRole('button', {
      name: 'Open search',
    });

    const searchInput = this.page.locator('input[type="text"]');

    if (!(await searchInput.isVisible())) {
      await openSearchButton.click();
    }

    await searchInput.fill('');

   await searchInput.fill(product);

    // Confirm the search term was entered
    await expect(searchInput).toHaveValue(product);

    // Submit the search using Enter
    await searchInput.press('Enter');
  }

  async verifySearchResult(product: string) {
    await expect(
      this.page.getByText(product, { exact: true })
    ).toBeVisible({ timeout: 10000 });
  }
}