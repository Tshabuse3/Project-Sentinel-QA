import { test, expect } from '@playwright/test';
import { RegistrationPage } from '../pages/RegistrationPage';
import { dismissBanners } from '../utils/banners';

test.beforeEach(async ({ context, baseURL }) => {
  await dismissBanners(context, baseURL!);
});

test('Register button is disabled when the form is empty', { tag: ['@R-WEB-LOGIN-01', '@R-WEB-INPUT-01'] }, async ({ page }) => {
  const reg = new RegistrationPage(page);
  await reg.open();
  await expect(reg.submit()).toBeDisabled();
});

test('mismatching password confirmation shows an error', { tag: ['@R-WEB-LOGIN-01', '@R-WEB-INPUT-01'] }, async ({ page }) => {
  const reg = new RegistrationPage(page);
  await reg.open();
  await reg.password().fill('Abcde1!');
  await reg.repeatPassword().fill('Different1!');
  await reg.repeatPassword().blur();
  await expect(page.getByText(/Passwords do not match/i)).toBeVisible();
});

// BVA-05 / BVA-06: lower boundary of the password length rule (5 to 40 characters)
test('password length boundary: 4 characters rejected, 5 accepted', { tag: ['@R-WEB-LOGIN-01', '@R-WEB-INPUT-01'] }, async ({ page }) => {
  const reg = new RegistrationPage(page);
  await reg.open();
  await reg.enterPassword('Ab1!');
  await expect(reg.password()).toHaveAttribute('aria-invalid', 'true');
  await reg.enterPassword('Ab1!x');
  await expect(reg.password()).toHaveAttribute('aria-invalid', 'false');
});
