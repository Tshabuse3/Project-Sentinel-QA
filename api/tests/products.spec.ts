import { test, expect, check } from '../src/api';

test.describe('Product search and listing', { tag: '@R-WEB-SEARCH-01' }, () => {
  test('search for "apple" returns matching products', async ({ api }) => {
    const json = await check(await api.request.get('/rest/products/search?q=apple'), 200, 'productList');
    expect(json.data.length).toBeGreaterThan(0);
    for (const p of json.data) expect(`${p.name} ${p.description}`.toLowerCase()).toContain('apple');
  });

  test('empty search returns the whole catalogue', async ({ api }) => {
    const all = await check(await api.request.get('/rest/products/search?q='), 200, 'productList');
    const apple = await check(await api.request.get('/rest/products/search?q=apple'), 200, 'productList');
    expect(all.data.length).toBeGreaterThan(apple.data.length);
  });

  test('search with no match returns an empty list', async ({ api }) => {
    const json = await check(await api.request.get('/rest/products/search?q=zzNoSuchProduct123'), 200, 'productList');
    expect(json.data).toEqual([]);
  });

  test('search with a single quote does not cause a server error', { tag: '@R-WEB-INPUT-01' }, async ({ api }) => {
    const res = await api.request.get(`/rest/products/search?q=${encodeURIComponent("'")}`);
    expect(res.status(), await res.text()).toBeLessThan(500);
  });

  test('a product can be read by id', async ({ api }) => {
    const id = await api.productId('Apple Juice (1000ml)');
    const json = await check(await api.request.get(`/api/Products/${id}`), 200, 'singleProduct');
    expect(json.data.name).toBe('Apple Juice (1000ml)');
  });

  test('responses carry the X-Content-Type-Options security header', { tag: '@R-WEB-INPUT-01' }, async ({ api }) => {
    const res = await api.request.get('/rest/products/search?q=');
    expect(res.headers()['x-content-type-options']).toBe('nosniff');
  });
});
