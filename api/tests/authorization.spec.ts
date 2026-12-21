import { test, expect } from '../src/api';

// Authorization checks: one customer must never see or change another customer's data.
test.describe('Authorization', { tag: ['@R-WEB-AUTHZ-01', '@security'] }, () => {
  test('user A cannot read user B\'s basket', async ({ api }) => {
    const a = await api.newUser();
    const b = await api.newUser();
    const res = await api.getBasket(a, b.bid);
    expect([401, 403], `got ${res.status()}: ${(await res.text()).slice(0, 200)}`).toContain(res.status());
  });

  test('user A cannot add items to user B\'s basket', async ({ api }) => {
    const a = await api.newUser();
    const b = await api.newUser();
    const id = await api.productId('Apple Juice (1000ml)');
    const res = await api.addItem(a, id, 1, b.bid);
    expect([400, 401, 403], `got ${res.status()}: ${(await res.text()).slice(0, 200)}`).toContain(res.status());
  });

  test('the user list is not available without a token', async ({ api }) => {
    const res = await api.request.get('/api/Users');
    expect(res.status()).toBe(401);
  });

  test('a customer cannot list all users', async ({ api }) => {
    const a = await api.newUser();
    const res = await api.request.get('/api/Users', { headers: { Authorization: `Bearer ${a.token}` } });
    expect([401, 403], `got ${res.status()}`).toContain(res.status());
  });
});
