import { type Page, type Locator, expect } from '@playwright/test';

/**
 * Componente compartido: cuadro de diálogo de confirmación (desactivar usuario).
 * Aparece tanto en UserListPage como en UserDetailPage.
 */
export class ConfirmationDialogComponent {
  readonly page: Page;
  readonly dialog: Locator;
  readonly title: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.dialog = page.locator('dialog[open]');
    this.title = this.dialog.getByRole('heading', { name: /¿Desactivar a/ });
    this.confirmButton = this.dialog.getByTestId('user-deactivate-confirm');
    this.cancelButton = this.dialog.getByRole('button', { name: /Cancelar/ });
  }

  async isOpen(): Promise<boolean> {
    return await this.dialog.isVisible();
  }

  async expectOpen(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await expect(this.title).toBeVisible();
  }

  async expectTargetName(fullName: string): Promise<void> {
    await expect(this.title).toContainText(fullName);
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
