import { test, expect } from '../fixtures/test';
import { BasketPage } from '../pages/BasketPage';
import { CheckoutPage } from '../pages/CheckoutPage';

// Use case: a registered customer buys products end to end.
// Setup (user, basket, address, card) is done through the API; the journey is tested through the UI.
// TODO: replace @risk-checkout with the checkout risk ID, and add the manual test case ID (e.g. @TC-xx).

const APPLE = 'Apple Juice (1000ml)';
const BANANA = 'Banana Juice (1000ml)';

test.describe('Checkout', { tag: '@risk-checkout' }, () => {
  test('a customer can complete a purchase from basket to order confirmation', async ({ page, api, session }) => {
    await api.addToBasket(session, APPLE, 2);
    await api.addToBasket(session, BANANA, 1);
    await api.addAddress(session, 'Thandi Test');
    await api.addCard(session, 'Thandi Test');

    const basket = new BasketPage(page);
    const checkout = new CheckoutPage(page);

    await basket.open();
    await basket.checkoutButton().click();
    await checkout.chooseAddress('Thandi Test');
    await checkout.chooseDelivery(/standard delivery/i);
    await checkout.chooseCard('1111');
    await checkout.placeOrder();
    await checkout.expectOrderConfirmed();

    // After a successful order the basket must be empty on the server.
    await expect.poll(async () => (await api.basket(session)).length).toBe(0);
  });

  test('the payment step cannot be reached without choosing an address', async ({ page, api, session }) => {
    await api.addToBasket(session, APPLE, 1);
    await api.addAddress(session, 'Thandi Test');

    const basket = new BasketPage(page);
    await basket.open();
    await basket.checkoutButton().click();

    await expect(page).toHaveURL(/#\/address\/select/);
    await expect(page.getByRole('button', { name: /proceed to payment selection|continue/i })).toBeDisabled();
  });
});
