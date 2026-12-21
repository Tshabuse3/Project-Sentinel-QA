import { test, expect, check } from '../src/api';

test.describe('Registration and login', { tag: '@R-WEB-LOGIN-01' }, () => {
  test('registering a new customer returns 201 and the user', async ({ api }) => {
    const { email, password } = api.newCredentials();
    const json = await check(await api.register(email, password), 201, 'registeredUser');
    expect(json.data.email).toBe(email);
    expect(json.data.role).toBe('customer');
  });

  test('registration response does not expose the password', async ({ api }) => {
    const { email, password } = api.newCredentials();
    const json = await check(await api.register(email, password), 201, 'registeredUser');
    expect(JSON.stringify(json)).not.toContain(password);
    expect(json.data, 'password hash must not be returned').not.toHaveProperty('password');
  });

  test('registering the same email twice is rejected', async ({ api }) => {
    const { email, password } = api.newCredentials();
    await check(await api.register(email, password), 201, 'registeredUser');
    const res = await api.register(email, password);
    expect(res.status()).toBe(400);
  });

  test('login with valid credentials returns a token and basket id', async ({ api }) => {
    const { email, password } = api.newCredentials();
    await check(await api.register(email, password), 201, 'registeredUser');
    const json = await check(await api.login(email, password), 200, 'login');
    expect(json.authentication.umail).toBe(email);
  });

  test('login with a wrong password returns 401', async ({ api }) => {
    const user = await api.newUser();
    const res = await api.login(user.email, user.password + 'x');
    expect(res.status()).toBe(401);
    expect(await res.text()).toMatch(/Invalid email or password/i);
  });

  test('login with an unknown email returns 401', async ({ api }) => {
    const res = await api.login('nobody-here@urg-test.example', 'Whatever-1!');
    expect(res.status()).toBe(401);
  });

  // whoami reads the session from the "token" cookie (as the browser sends it), not the Authorization header.
  test('whoami returns the logged-in user for a valid session cookie', async ({ api }) => {
    const user = await api.newUser();
    const res = await api.request.get('/rest/user/whoami', { headers: { Cookie: `token=${user.token}` } });
    const json = await check(res, 200, 'whoami');
    expect(json.user.email).toBe(user.email);
  });

  test('whoami returns no user without a token', async ({ api }) => {
    const json = await check(await api.request.get('/rest/user/whoami'), 200, 'whoami');
    expect(json.user.email).toBeUndefined();
  });
});
