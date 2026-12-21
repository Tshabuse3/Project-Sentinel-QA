import { createBdd } from 'playwright-bdd';
import { test, expect } from '../../fixtures/test';
import { BasketPage } from '../../pages/BasketPage';

const { Given, When, Then } = createBdd(test);

Given('my basket contains {int} of {string}', async ({ api, session }, quantity: number, product: string) => {
  await api.addToBasket(session, product, quantity);
});

When('I open my basket', async ({ page }) => {
  await new BasketPage(page).open();
});

When('I increase the quantity of {string}', async ({ page }, product: string) => {
  await new BasketPage(page).increaseButton(product).click();
});

When('I remove {string} from my basket', async ({ page }, product: string) => {
  await new BasketPage(page).removeButton(product).click();
});

Then('my basket shows {int} of {string}', async ({ page }, quantity: number, product: string) => {
  await new BasketPage(page).expectQuantity(product, quantity);
});

Then('I am told I can order only up to {int} items of this product', async ({ page }, limit: number) => {
  const message = new BasketPage(page).limitMessage();
  await expect(message).toBeVisible();
  await expect(message).toContainText(`only up to ${limit} items`);
});

Then('{string} is no longer in my basket', async ({ page, api, session }, product: string) => {
  await expect(new BasketPage(page).row(product)).toHaveCount(0);
  await expect.poll(async () => (await api.basket(session)).map((l) => l.name)).not.toContain(product);
});
