import { type Page, type Locator, expect } from '@playwright/test';

/**
 * Page Object: detalle de usuario (/users/:userId).
 * Muestra nombres, apellidos, correo, estado y rol. No expone credenciales.
 */
export class UserDetailPage {
  readonly page: Page;

  readonly heading: Locator;
  readonly emailText: Locator;
  readonly statusText: Locator;
    readonly roleText: Locator;
  readonly editButton: Locator;
  readonly deactivateButton: Locator;
  readonly noCredentialsHint: Locator;

  // Dialog de confirmación de desactivación (incrustado en esta página)
  readonly dialog: Locator;
  readonly dialogTitle: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 2 });
    this.emailText = page.locator('dd').nth(2);
    this.statusText = page.locator('.user-status');
    this.roleText = page.getByText(/Jefe|Personal/).first();
    this.editButton = page.getByRole('button', { name: /✎ Editar/ });
    this.deactivateButton = page.getByTestId('user-detail-deactivate');
    this.noCredentialsHint = page.getByText(/No se muestran credenciales/);

    this.dialog = page.locator('dialog[open]');
    this.dialogTitle = this.dialog.getByRole('heading', { name: /¿Desactivar a/ });
    this.confirmButton = this.dialog.getByTestId('user-deactivate-confirm');
    this.cancelButton = this.dialog.getByRole('button', { name: /Cancelar/ });
  }

  async waitForLoaded(fullName: string): Promise<void> {
    await expect(this.heading).toHaveText(fullName);
  }

  async expectVisibleFields(givenNames: string, familyNames: string, email: string, active: boolean): Promise<void> {
    const dds = this.page.locator('dd');
    await expect(dds.nth(0)).toHaveText(givenNames);
    await expect(dds.nth(1)).toHaveText(familyNames);
    await expect(dds.nth(2)).toHaveText(email);
    await expect(this.statusText).toContainText(active ? 'Activo' : 'Inactivo');
    // No debe exponer password_hash, valor de contraseña ni token
    await expect(this.page.getByText(/password_hash/i)).toHaveCount(0);
    await expect(this.page.getByText(/\$2[ab]\$/)).toHaveCount(0);
    await expect(this.page.getByLabel('Contraseña')).toHaveCount(0);
  }

  async clickEdit(): Promise<void> {
    await this.editButton.click();
  }

  async clickDeactivate(): Promise<void> {
    await this.deactivateButton.click();
  }

  async expectDialogOpen(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await expect(this.dialogTitle).toBeVisible();
  }

  async confirmDeactivation(): Promise<void> {
    await this.confirmButton.click();
  }

  async cancelDeactivation(): Promise<void> {
    await this.cancelButton.click();
  }

  async expectInactiveStatus(): Promise<void> {
    await expect(this.statusText).toContainText('Inactivo');
    await expect(this.page.locator('.user-status-inactive')).toBeVisible();
  }
}
