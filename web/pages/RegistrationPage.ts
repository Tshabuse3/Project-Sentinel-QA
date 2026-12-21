import { Page, expect } from '@playwright/test';

export class RegistrationPage {
  constructor(private page: Page) {}

  email = () => this.page.locator('#emailControl');
  password = () => this.page.locator('#passwordControl');
  repeatPassword = () => this.page.locator('#repeatPasswordControl');
  submit = () => this.page.locator('#registerButton');

  async open() {
    await this.page.goto('/#/register');
    await expect(this.email()).toBeVisible();
  }

  async enterPassword(value: string) {
    await this.password().fill(value);
    await this.password().blur();
  }
}
