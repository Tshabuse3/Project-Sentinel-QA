import { APIRequestContext, expect } from '@playwright/test';

// A logged-in Juice Shop user created through the API (never through the UI).
export type Session = { email: string; password: string; token: string; bid: number };

export type BasketLine = { name: string; price: number; quantity: number; itemId: number };

// Thin client for the REST calls the UI tests need for setup and for checking server state.
export class JuiceShopApi {
  constructor(private request: APIRequestContext) {}

  private auth(s: Session) {
    return { Authorization: `Bearer ${s.token}` };
  }

  async registerAndLogin(): Promise<Session> {
    const unique = `${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
    const email = `ui_${unique}@urg-test.example`;
    const password = `Ui!${unique}`;

    const reg = await this.request.post('/api/Users', {
      data: { email, password, passwordRepeat: password, securityQuestion: { id: 1 }, securityAnswer: 'automation' },
    });
    expect(reg.status(), 'API setup: register test user').toBe(201);

    const login = await this.request.post('/rest/user/login', { data: { email, password } });
    expect(login.status(), 'API setup: log in test user').toBe(200);
    const { authentication } = await login.json();
    return { email, password, token: authentication.token, bid: authentication.bid };
  }

  async productId(name: string): Promise<number> {
    const res = await this.request.get(`/rest/products/search?q=${encodeURIComponent(name)}`);
    expect(res.ok(), `API setup: search for "${name}"`).toBeTruthy();
    const product = (await res.json()).data.find((p: { name: string }) => p.name === name);
    expect(product, `API setup: product "${name}" exists`).toBeTruthy();
    return product.id;
  }

  async addToBasket(s: Session, name: string, quantity: number): Promise<number> {
    const ProductId = await this.productId(name);
    const res = await this.request.post('/api/BasketItems', {
      headers: this.auth(s),
      data: { ProductId, BasketId: s.bid, quantity },
    });
    expect(res.status(), `API setup: add ${quantity} x "${name}" to basket`).toBe(200);
    return (await res.json()).data.id;
  }

  // Saves a delivery address for the user and returns its id.
  async addAddress(s: Session, fullName = 'Thandi Test'): Promise<number> {
    const res = await this.request.post('/api/Addresss', {
      headers: this.auth(s),
      data: {
        fullName, mobileNum: 821234567, zipCode: '2196', streetAddress: '1 Test Street',
        city: 'Johannesburg', state: 'Gauteng', country: 'South Africa',
      },
    });
    expect(res.status(), `API setup: add address. ${(await res.text()).slice(0, 200)}`).toBe(201);
    return (await res.json()).data.id;
  }

  // Saves a test payment card (local test shop only, never a real card) and returns its id.
  async addCard(s: Session, fullName = 'Thandi Test'): Promise<number> {
    const res = await this.request.post('/api/Cards', {
      headers: this.auth(s),
      data: { fullName, cardNum: 4111111111111111, expMonth: 12, expYear: 2090 },
    });
    expect(res.status(), `API setup: add card. ${(await res.text()).slice(0, 200)}`).toBe(201);
    return (await res.json()).data.id;
  }

  async basket(s: Session): Promise<BasketLine[]> {
    const res = await this.request.get(`/rest/basket/${s.bid}`, { headers: this.auth(s) });
    expect(res.ok(), 'API check: read basket').toBeTruthy();
    return (await res.json()).data.Products.map((p: any) => ({
      name: p.name,
      price: p.price,
      quantity: p.BasketItem.quantity,
      itemId: p.BasketItem.id,
    }));
  }
}
