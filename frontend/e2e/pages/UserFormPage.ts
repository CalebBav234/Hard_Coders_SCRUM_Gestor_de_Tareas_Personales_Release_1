import { type Page, type Locator, expect } from '@playwright/test';

/**
 * Page Object: formulario de creación de usuario (/users/new).
 * Centraliza campos, botón de envío y mensajes de éxito/error.
 */
export class UserFormPage {
  readonly page: Page;

  readonly url = '/users/new';

  readonly heading: Locator;
  readonly emailField: Locator;
  readonly givenNamesField: Locator;
  readonly familyNamesField: Locator;
  readonly passwordField: Locator;
  readonly submitButton: Locator;
  readonly successToast: Locator;
  readonly errorToast: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Crear usuario' });
    this.emailField = page.getByLabel('Correo');
    this.givenNamesField = page.getByLabel('Nombres');
    this.familyNamesField = page.getByLabel('Apellidos');
    this.passwordField = page.getByLabel('Contraseña');
    this.submitButton = page.getByTestId('user-create-submit');
    this.successToast = page.getByTestId('user-create-success');
    this.errorToast = page.getByTestId('user-create-error');
  }

  async goto(): Promise<void> {
    await this.page.goto(this.url);
  }

  async waitForLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }

  async fill(email: string, givenNames: string, familyNames: string, password: string): Promise<void> {
    await this.emailField.fill(email);
    await this.givenNamesField.fill(givenNames);
    await this.familyNamesField.fill(familyNames);
    await this.passwordField.fill(password);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }

  async expectSuccess(messageRegExp: RegExp): Promise<void> {
    await expect(this.successToast).toContainText(messageRegExp);
  }

  async expectError(messageRegExp: RegExp): Promise<void> {
    await expect(this.errorToast).toContainText(messageRegExp);
  }

  async expectFieldError(messageRegExp: RegExp): Promise<void> {
    await expect(this.page.getByText(messageRegExp)).toBeVisible();
  }

  async expectNoBackendCallForUser(): Promise<void> {
    // Placeholder: los pasos controlan las peticiones mediante page.on('request') cuando sea necesario.
  }
}
