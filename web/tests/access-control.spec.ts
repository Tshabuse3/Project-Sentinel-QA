import { test, expect } from '@playwright/test';
import { dismissBanners } from '../utils/banners';

test.beforeEach(async ({ context, baseURL }) => {
  await dismissBanners(context, baseURL!);
});

test('guest cannot open the checkout address step', { tag: ['@R-WEB-CHECKOUT-01', '@R-WEB-AUTHZ-01'] }, async ({ page }) => {
  await page.goto('/#/address/select');
  await expect(page.getByText(/403/)).toBeVisible();
  await expect(page.getByText(/Please login to view this page/i)).toBeVisible();
});

test('guest cannot open the administration page', { tag: '@R-WEB-AUTHZ-01' }, async ({ page }) => {
  await page.goto('/#/administration');
  await expect(page.getByText(/403/)).toBeVisible();
  await expect(page.getByText(/not allowed to access this page/i)).toBeVisible();
});