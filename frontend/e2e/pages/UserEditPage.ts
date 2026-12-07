import { type Page, type Locator, expect } from '@playwright/test';

/**
 * Page Object: formulario de edición de usuario (/users/:userId/edit).
 * Solo permite editar correo, nombres y apellidos. No hay campo de contraseña
 * ni de privilegios/estado (auditada: no actualizables por este CRUD).
 */
export class UserEditPage {
  readonly page: Page;

  readonly url = '/users/edit'; // base; la ruta real incluye :userId

  readonly heading: Locator;
  readonly emailField: Locator;
  readonly givenNamesField: Locator;
  readonly familyNamesField: Locator;
  readonly submitButton: Locator;
    readonly cancelButton: Locator;
  readonly successToast: Locator;
  readonly errorToast: Locator;
  readonly hintNoPrivileges: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /Editar/ });
    this.emailField = page.getByLabel('Correo');
    this.givenNamesField = page.getByLabel('Nombres');
    this.familyNamesField = page.getByLabel('Apellidos');
    this.submitButton = page.getByTestId('user-edit-submit');
    this.cancelButton = page.getByRole('button', { name: /Cancelar/ });
    this.successToast = page.getByTestId('user-edit-success');
    this.errorToast = page.getByTestId('user-edit-error');
    this.hintNoPrivileges = page.getByText(/Solo se actualizan nombres, apellidos y correo/);
  }

  async waitForLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }

  async fill(email?: string, givenNames?: string, familyNames?: string): Promise<void> {
    if (email !== undefined) {
      await this.emailField.fill(email);
    }
    if (givenNames !== undefined) {
      await this.givenNamesField.fill(givenNames);
    }
    if (familyNames !== undefined) {
      await this.familyNamesField.fill(familyNames);
    }
  }

  async clearAndFill(field: 'email' | 'givenNames' | 'familyNames', value: string): Promise<void> {
    const locator = this[field === 'email' ? 'emailField' : field === 'givenNames' ? 'givenNamesField' : 'familyNamesField'];
    await locator.click();
    await locator.press('Control+A');
    await locator.fill(value);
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

  async expectFieldValue(field: 'email' | 'givenNames' | 'familyNames', expected: string): Promise<void> {
    const locator = this[field === 'email' ? 'emailField' : field === 'givenNames' ? 'givenNamesField' : 'familyNamesField'];
    await expect(locator).toHaveValue(expected);
  }

  async goBackToDetail(): Promise<void> {
    await this.page.getByRole('button', { name: /← Volver/ }).click();
  }

  async editResult(): Promise<'success' | 'error' | 'none'> {
    await Promise.all([
      this.page.getByTestId('user-edit-success').waitFor({ state: 'visible', timeout: 3000 }).catch(() => {}),
      this.page.getByTestId('user-edit-error').waitFor({ state: 'visible', timeout: 3000 }).catch(() => {}),
    ]);
    if (await this.page.getByTestId('user-edit-success').isVisible()) return 'success';
    if (await this.page.getByTestId('user-edit-error').isVisible()) return 'error';
    return 'none';
  }
}
