import { createBdd } from 'playwright-bdd';
import { test, expect } from '../../fixtures/test';
import { BasketPage } from '../../pages/BasketPage';
import { CheckoutPage } from '../../pages/CheckoutPage';

const { Given, When, Then } = createBdd(test);

Given('I have a saved delivery address for {string}', async ({ api, session }, name: string) => {
  await api.addAddress(session, name);
});

Given('I have a saved payment card for {string}', async ({ api, session }, name: string) => {
  await api.addCard(session, name);
});

When('I go to checkout from my basket', async ({ page }) => {
  const basket = new BasketPage(page);
  await basket.open();
  await basket.checkoutButton().click();
});

When('I choose the delivery address for {string}', async ({ page }, name: string) => {
  await new CheckoutPage(page).chooseAddress(name);
});

When('I choose {string}', async ({ page }, method: string) => {
  await new CheckoutPage(page).chooseDelivery(method);
});

When('I pay with the card ending in {string}', async ({ page }, lastFour: string) => {
  await new CheckoutPage(page).chooseCard(lastFour);
});

When('I place the order', async ({ page }) => {
  await new CheckoutPage(page).placeOrder();
});

Then('I see the order confirmation', async ({ page }) => {
  await new CheckoutPage(page).expectOrderConfirmed();
});

Then('my basket is empty', async ({ api, session }) => {
  await expect.poll(async () => (await api.basket(session)).length).toBe(0);
});

Then('I cannot continue to payment', async ({ page }) => {
  await expect(page).toHaveURL(/#\/address\/select/);
  await expect(page.getByRole('button', { name: /proceed to payment selection|continue/i })).toBeDisabled();
});
