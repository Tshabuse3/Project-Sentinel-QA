import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  email = () => this.page.locator('#email');
  password = () => this.page.locator('#password');
  submit = () => this.page.locator('#loginButton');
  error = () => this.page.locator('.error');
  registerLink = () => this.page.locator('a[href*="register"]');

  async open() {
    await this.page.goto('/#/login');
    await expect(this.email()).toBeVisible();
  }

  async login(email: string, password: string) {
    await this.email().fill(email);
    await this.password().fill(password);
    await this.submit().click();
  }
}
