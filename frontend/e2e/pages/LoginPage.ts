import { type Page, type Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly url: string;
  readonly emailField: Locator;
  readonly passwordField: Locator;
  readonly signInButton: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    this.page = page;
    this.url = '/login';
    this.emailField = page.getByLabel('Correo');
    this.passwordField = page.getByLabel('Contraseña');
    this.signInButton = page.getByRole('button', { name: /Ingresar/i });
    this.errorAlert = page.getByRole('alert');
  }

  async goto(): Promise<void> {
    await this.page.goto(this.url);
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailField.fill(email);
    await this.passwordField.fill(password);
    await this.signInButton.click();
    await expect(this.page).not.toHaveURL(/\/login/);
  }

  async logout(): Promise<void> {
    await this.page.getByRole('button', { name: /Salir/i }).click();
    await expect(this.page).toHaveURL(/\/login/);
  }

  async attemptLogin(email: string, password: string): Promise<void> {
    await this.emailField.fill(email);
    await this.passwordField.fill(password);
    await this.signInButton.click();
  }

  async expectRemainsOnLogin(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/);
  }

  async expectError(messageRegExp: RegExp): Promise<void> {
    await expect(this.errorAlert).toContainText(messageRegExp);
  }
}
