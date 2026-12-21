import { test, expect } from '../fixtures/test';
import { BasketPage } from '../pages/BasketPage';

// Setup through the API, test through the UI, confirm server state through the API.
// TODO: replace @risk-basket with the basket/checkout risk IDs from the risk register in Jira.

const APPLE = 'Apple Juice (1000ml)';
const BANANA = 'Banana Juice (1000ml)';

test.describe('Basket', { tag: '@risk-basket' }, () => {
  test('items added through the API are shown with their quantities', async ({ page, api, session }) => {
    await api.addToBasket(session, APPLE, 2);
    await api.addToBasket(session, BANANA, 1);

    const basket = new BasketPage(page);
    await basket.open();

    await expect(basket.rows()).toHaveCount(2);
    await basket.expectQuantity(APPLE, 2);
    await basket.expectQuantity(BANANA, 1);
  });

  test('total price equals the sum of price x quantity', async ({ page, api, session }) => {
    await api.addToBasket(session, APPLE, 3);
    await api.addToBasket(session, BANANA, 2);
    const lines = await api.basket(session);
    const expected = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);

    const basket = new BasketPage(page);
    await basket.open();

    await expect(basket.totalPrice()).toContainText(expected.toFixed(2));
  });

  test('increasing quantity within the limit updates the basket', async ({ page, api, session }) => {
    await api.addToBasket(session, APPLE, 1);

    const basket = new BasketPage(page);
    await basket.open();
    await basket.increaseButton(APPLE).click();

    await basket.expectQuantity(APPLE, 2);
    await expect.poll(async () => (await api.basket(session))[0].quantity).toBe(2);
  });

  // BVA on the per-product limit of 5 (found in WS1 probing): 5 is valid, 6 must be refused.
  test('increasing past the per-product limit is refused', async ({ page, api, session }) => {
    await api.addToBasket(session, APPLE, 5);

    const basket = new BasketPage(page);
    await basket.open();
    await basket.increaseButton(APPLE).click();

    await expect(basket.limitMessage()).toBeVisible();
    await expect(basket.limitMessage()).toContainText('only up to 5 items');
    await basket.expectQuantity(APPLE, 5);
    await expect.poll(async () => (await api.basket(session))[0].quantity).toBe(5);
  });

  test('removing an item removes it from the basket', async ({ page, api, session }) => {
    await api.addToBasket(session, APPLE, 1);
    await api.addToBasket(session, BANANA, 1);

    const basket = new BasketPage(page);
    await basket.open();
    await basket.removeButton(APPLE).click();

    await expect(basket.row(APPLE)).toHaveCount(0);
    await expect(basket.rows()).toHaveCount(1);
    await expect.poll(async () => (await api.basket(session)).map((l) => l.name)).toEqual([BANANA]);
  });

  test('checkout from a filled basket goes to address selection', async ({ page, api, session }) => {
    await api.addToBasket(session, APPLE, 1);

    const basket = new BasketPage(page);
    await basket.open();
    await basket.checkoutButton().click();

    await expect(page).toHaveURL(/#\/address\/select/);
  });
});
