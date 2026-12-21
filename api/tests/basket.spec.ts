import { test, expect, check } from '../src/api';

const APPLE = 'Apple Juice (1000ml)';

test.describe('Basket', { tag: '@R-WEB-BASKET-01' }, () => {
  test('a new user can read their own (empty) basket', async ({ api }) => {
    const user = await api.newUser();
    const json = await check(await api.getBasket(user), 200, 'basket');
    expect(json.data.Products).toEqual([]);
  });

  test('adding an item returns the basket item and it appears in the basket', async ({ api }) => {
    const user = await api.newUser();
    const id = await api.productId(APPLE);
    const item = await check(await api.addItem(user, id, 2), 200, 'basketItem');
    expect(item.data.quantity).toBe(2);
    const basket = await check(await api.getBasket(user), 200, 'basket');
    expect(basket.data.Products[0].BasketItem.quantity).toBe(2);
  });

  test('reading a basket without a token is refused', async ({ api }) => {
    const user = await api.newUser();
    const res = await api.request.get(`/rest/basket/${user.bid}`);
    expect(res.status()).toBe(401);
  });

  // BVA on quantity for a product limited to 5 (found in WS1 probing).
  for (const { quantity, accepted } of [
    { quantity: -1, accepted: false },
    { quantity: 0, accepted: false },
    { quantity: 1, accepted: true },
    { quantity: 5, accepted: true },
    { quantity: 6, accepted: false },
  ]) {
    test(`BVA quantity ${quantity} is ${accepted ? 'accepted' : 'refused'}`, async ({ api }) => {
      const user = await api.newUser();
      const id = await api.productId(APPLE);
      const res = await api.addItem(user, id, quantity);
      if (accepted) await check(res, 200, 'basketItem');
      else expect(res.status(), await res.text()).toBe(400);
    });
  }

  test('changing an existing line past the limit is refused with 400', async ({ api }) => {
    const user = await api.newUser();
    const id = await api.productId(APPLE);
    const item = await check(await api.addItem(user, id, 5), 200, 'basketItem');
    const res = await api.request.put(`/api/BasketItems/${item.data.id}`, {
      headers: { Authorization: `Bearer ${user.token}` },
      data: { quantity: 6 },
    });
    expect(res.status()).toBe(400);
    expect(await res.text()).toMatch(/only up to 5 items/i);
  });

  // Found in WS1 probing: this currently returns 500. Link the failure to the logged defect.
  test('adding a product already in the basket does not return a server error', async ({ api }) => {
    const user = await api.newUser();
    const id = await api.productId(APPLE);
    await check(await api.addItem(user, id, 1), 200, 'basketItem');
    const res = await api.addItem(user, id, 1);
    expect(res.status(), await res.text()).toBeLessThan(500);
  });
});
