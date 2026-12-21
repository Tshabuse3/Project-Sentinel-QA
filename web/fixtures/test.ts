import { expect } from '@playwright/test';
// playwright-bdd's test is Playwright's test plus BDD support, so the same fixtures
// serve both the .spec.ts tests and the Gherkin scenarios.
import { test as base } from 'playwright-bdd';
import { JuiceShopApi, Session } from './api-client';
import { dismissBanners } from '../utils/banners';

type Fixtures = {
  api: JuiceShopApi;
  // A fresh user, created and logged in through the API, with the browser already signed in.
  session: Session;
};

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    await use(new JuiceShopApi(request));
  },

  session: async ({ api, page, context, baseURL }, use) => {
    const session = await api.registerAndLogin();
    await dismissBanners(context, baseURL!);
    // The Angular app reads the login from these three places, so no UI login is needed.
    await context.addCookies([{ name: 'token', value: session.token, url: baseURL! }]);
    await page.addInitScript(({ token, bid }) => {
      localStorage.setItem('token', token);
      sessionStorage.setItem('bid', String(bid));
    }, { token: session.token, bid: session.bid });
    await use(session);
  },
});

export { expect };
