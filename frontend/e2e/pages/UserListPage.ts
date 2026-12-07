import { type Page, type Locator, expect } from '@playwright/test';

/**
 * Page Object: listado de usuarios (/users).
 * Centraliza los locators y acciones de la lista, la desactivación lógica y los
 * mensajes de estado. Sin locators en los pasos.
 */
export class UserListPage {
  readonly page: Page;

  readonly url = '/users';

  readonly heading: Locator;
  readonly newUserButton: Locator;
  readonly table: Locator;
  readonly successToast: Locator;
  readonly errorToast: Locator;

  // Dialog de confirmación de desactivación (incrustado en esta página)
  readonly dialog: Locator;
  readonly dialogTitle: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /Usuarios/ });
    this.newUserButton = page.getByRole('button', { name: /\+ Nuevo usuario|Nuevo usuario/ });
    this.table = page.locator('table[aria-label="Listado de usuarios"]');
    this.successToast = page.getByTestId('user-list-success');
    this.errorToast = page.getByTestId('user-list-error');

    this.dialog = page.locator('dialog[open]');
    this.dialogTitle = this.dialog.getByRole('heading', { name: /¿Desactivar a/ });
    this.confirmButton = this.dialog.getByTestId('user-deactivate-confirm');
    this.cancelButton = this.dialog.getByRole('button', { name: /Cancelar/ });
  }

  async goto(): Promise<void> {
    await this.page.goto(this.url);
  }

  async waitForLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
    await expect(this.table).toBeVisible();
  }

  async openCreate(): Promise<void> {
    await this.newUserButton.click();
  }

  rowByEmail(email: string): Locator {
    return this.page.locator('tr').filter({ hasText: email }).first();
  }

  async clickView(email: string): Promise<void> {
    await this.rowByEmail(email).getByRole('button', { name: 'Ver' }).click();
  }

  async clickEdit(email: string): Promise<void> {
    await this.rowByEmail(email).getByRole('button', { name: /Editar/ }).click();
  }

  async clickDeactivate(email: string): Promise<void> {
    await this.rowByEmail(email).getByRole('button', { name: 'Desactivar' }).click();
  }

  async expectSuccess(messageRegExp: RegExp): Promise<void> {
    await expect(this.successToast).toContainText(messageRegExp);
  }

  async expectError(messageRegExp: RegExp): Promise<void> {
    await expect(this.errorToast).toContainText(messageRegExp);
  }

  async expectStatus(email: string, active: boolean): Promise<void> {
    const row = this.rowByEmail(email);
    await expect(row.locator(active ? '.user-status-active' : '.user-status-inactive')).toBeVisible();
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
}
