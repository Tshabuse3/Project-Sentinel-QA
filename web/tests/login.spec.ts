import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { dismissBanners } from '../utils/banners';

test.beforeEach(async ({ context, baseURL }) => {
  await dismissBanners(context, baseURL!);
});

test('login page shows email, password and a Log in button', { tag: '@R-WEB-LOGIN-01' }, async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await expect(login.email()).toBeVisible();
  await expect(login.password()).toBeVisible();
  await expect(login.submit()).toBeVisible();
});

test('Log in button is disabled when the form is empty', { tag: '@R-WEB-LOGIN-01' }, async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await expect(login.submit()).toBeDisabled();
});

test('unknown account is rejected with an error message', { tag: '@R-WEB-LOGIN-01' }, async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.login('nobody-here@urg-test.example', 'Wrong-pass-1!');
  await expect(login.error()).toContainText(/Invalid email or password/i);
});

test('registration link opens the registration page', { tag: '@R-WEB-LOGIN-01' }, async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.registerLink().click();
  await expect(page).toHaveURL(/register/);
});
