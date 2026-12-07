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

  /**
   * Inicia sesión y espera a salir de /login.
   * Tras "Salir", las peticiones que seguían en vuelo vuelven con 401 y el interceptor
   * re-navega a /login?returnUrl=…, lo que recrea el formulario y borra lo ya tecleado.
   * Por eso se comprueban los valores antes de enviar y, si el formulario se recreó,
   * se reintenta el envío completo. Con credenciales erróneas falla igual al agotar el plazo.
   */
  async login(email: string, password: string): Promise<void> {
    await expect(async () => {
      await expect(this.signInButton).toBeEnabled();
      await this.emailField.fill(email);
      await this.passwordField.fill(password);
      await expect(this.emailField).toHaveValue(email, { timeout: 1000 });
      await expect(this.passwordField).toHaveValue(password, { timeout: 1000 });
      await this.signInButton.click();
      await expect(this.page).not.toHaveURL(/\/login/, { timeout: 5000 });
    }).toPass({ timeout: 30_000 });
  }

  /** Cierra sesión y espera a que el formulario de login quede estable (sin peticiones pendientes). */
  async logout(): Promise<void> {
    await this.page.getByRole('button', { name: /Salir/i }).click();
    await expect(this.page).toHaveURL(/\/login/);
    await this.page.waitForLoadState('networkidle');
    await expect(this.emailField).toBeVisible();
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
