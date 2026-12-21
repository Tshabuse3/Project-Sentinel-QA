
import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchPage } from '../pages/SearchPage';
import { dismissBanners } from '../utils/banners';

test.beforeEach(async ({ context, baseURL }) => {
  await dismissBanners(context, baseURL!);
});

test('clicking a product opens its details', { tag: '@R-WEB-SEARCH-01' }, async ({ page }) => {
  const home = new HomePage(page);
  await home.navigate();
  await page.getByText('Apple Juice (1000ml)').click();
  await expect(page.locator('mat-dialog-container')).toContainText('Apple Juice');
});

test('clearing the search restores the full catalogue', { tag: '@R-WEB-SEARCH-01' }, async ({ page }) => {
  const home = new HomePage(page);
  const search = new SearchPage(page);
  const products = page.locator('article');

  await home.navigate();
  await expect(products.first()).toBeVisible();
  const fullCount = await products.count();

  await search.searchForProduct('apple');
  await search.verifySearchResult('Apple Juice (1000ml)');
  await expect.poll(() => products.count()).toBeLessThan(fullCount);

  await search.searchForProduct('');
  await expect.poll(() => products.count()).toBe(fullCount);
});

// A quote character is a classic input-validation probe. A 500 here would be a real finding.
test('search with a single quote does not cause a server error', { tag: ['@R-WEB-INPUT-01', '@R-WEB-SEARCH-01'] }, async ({ page }) => {
  const home = new HomePage(page);
  const search = new SearchPage(page);
  await home.navigate();
  const responsePromise = page.waitForResponse((r) => r.url().includes('/rest/products/search'));
  await search.searchForProduct("'");
  const response = await responsePromise;
  expect(response.status(), 'search with a quote must not return a server error').toBeLessThan(500);
});
