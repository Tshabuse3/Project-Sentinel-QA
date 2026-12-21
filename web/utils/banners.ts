import { BrowserContext } from '@playwright/test';

// Dismisses the welcome banner and cookie notice by setting their cookies,
// so tests do not depend on clicking a banner that may appear late.
export async function dismissBanners(context: BrowserContext, baseURL: string) {
  await context.addCookies([
    { name: 'welcomebanner_status', value: 'dismiss', url: baseURL },
    { name: 'cookieconsent_status', value: 'dismiss', url: baseURL },
  ]);
}
