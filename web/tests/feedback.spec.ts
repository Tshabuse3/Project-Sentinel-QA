import { test, expect } from '@playwright/test';
import { dismissBanners } from '../utils/banners';

test.beforeEach(async ({ context, baseURL }) => {
  await dismissBanners(context, baseURL!);
});

test('feedback form cannot be submitted when empty', { tag: '@R-WEB-INPUT-01' }, async ({ page }) => {
  await page.goto('/#/contact');
  await expect(page.locator('#submitButton')).toBeDisabled();
});
