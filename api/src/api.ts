import { test as base, expect, APIRequestContext, APIResponse } from '@playwright/test';
import Ajv from 'ajv';
import { schemas, SchemaName } from './schemas';

const ajv = new Ajv({ allErrors: true, strict: false });
ajv.addFormat('email', /^[^\s@]+@[^\s@]+$/);
const validators = Object.fromEntries(
  Object.entries(schemas).map(([name, schema]) => [name, ajv.compile(schema)]),
) as Record<SchemaName, ReturnType<typeof ajv.compile>>;

export type User = { email: string; password: string; token: string; bid: number };

// Checks status, JSON content type and the JSON Schema on every response, then returns the body.
export async function check(res: APIResponse, status: number, schema: SchemaName) {
  const body = await res.text();
  expect(res.status(), `HTTP status. Body: ${body.slice(0, 300)}`).toBe(status);
  expect(res.headers()['content-type'], 'content type').toContain('application/json');
  const json = JSON.parse(body);
  const validate = validators[schema];
  expect(validate(json), `schema "${schema}": ${ajv.errorsText(validate.errors)}`).toBe(true);
  return json;
}

export const auth = (u: User) => ({ Authorization: `Bearer ${u.token}` });

export class Api {
  constructor(public request: APIRequestContext) {}

  newCredentials() {
    const unique = `${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
    return { email: `api_${unique}@urg-test.example`, password: `Api!${unique}` };
  }

  register(email: string, password: string) {
    return this.request.post('/api/Users', {
      data: { email, password, passwordRepeat: password, securityQuestion: { id: 1 }, securityAnswer: 'automation' },
    });
  }

  login(email: string, password: string) {
    return this.request.post('/rest/user/login', { data: { email, password } });
  }

  async newUser(): Promise<User> {
    const { email, password } = this.newCredentials();
    await check(await this.register(email, password), 201, 'registeredUser');
    const { authentication } = await check(await this.login(email, password), 200, 'login');
    return { email, password, token: authentication.token, bid: authentication.bid };
  }

  async productId(name: string) {
    const json = await check(
      await this.request.get(`/rest/products/search?q=${encodeURIComponent(name)}`), 200, 'productList');
    const p = json.data.find((x: { name: string }) => x.name === name);
    expect(p, `product "${name}" exists`).toBeTruthy();
    return p.id as number;
  }

  addItem(u: User, ProductId: number, quantity: number, BasketId = u.bid) {
    return this.request.post('/api/BasketItems', { headers: auth(u), data: { ProductId, BasketId, quantity } });
  }

  getBasket(u: User, bid = u.bid) {
    return this.request.get(`/rest/basket/${bid}`, { headers: auth(u) });
  }
}

export const test = base.extend<{ api: Api }>({
  api: async ({ request }, use) => use(new Api(request)),
});
export { expect };
