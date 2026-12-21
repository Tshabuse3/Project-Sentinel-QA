import { createBdd } from 'playwright-bdd';
import { test, expect } from '../../fixtures/test';
import { dismissBanners } from '../../utils/banners';
import { LoginPage } from '../../pages/LoginPage';

const { Given, When, Then } = createBdd(test);

// Asking for the "session" fixture creates a user through the API and signs the browser in.
Given('I am a logged-in customer', async ({ session }) => {
  expect(session.token).toBeTruthy();
});

Given('I am a guest', async ({ context, baseURL }) => {
  await dismissBanners(context, baseURL!);
});

When('I open {string}', async ({ page }, path: string) => {
  await page.goto(path);
});

When('I log in as {string} with password {string}', async ({ page }, email: string, password: string) => {
  const login = new LoginPage(page);
  await login.open();
  await login.login(email, password);
});

Then('I am told {string}', async ({ page }, message: string) => {
  await expect(page.getByText(message, { exact: false }).first()).toBeVisible();
});
