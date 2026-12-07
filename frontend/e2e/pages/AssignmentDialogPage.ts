import { type Page, type Locator, expect } from '@playwright/test';

/**
 * Page Object: diálogo de asignación de Personal a una tarea (componente
 * `app-assignment-dialog`, incrustado en el área de trabajo del proyecto).
 *
 * Centraliza los locators y acciones del diálogo: abrir, seleccionar trabajador,
 * ingresar motivo, confirmar asignación, abrir detalle, editar/guardar motivo,
 * volver al listado, revocar y confirmar revocación, y verificar mensajes y
 * estados. Los pasos no contienen locators.
 */
export class AssignmentDialogPage {
  readonly page: Page;

  // Diálogo principal
  readonly dialog: Locator;
  readonly modalTitle: Locator;

  // Formulario de nueva asignación
  readonly workerSelect: Locator;
  readonly workerSearch: Locator;
  readonly reasonInput: Locator;
  readonly assignButton: Locator;

  // Listado de asignaciones actuales
  readonly assignmentList: Locator;
  readonly assignmentItems: Locator;
  readonly emptyList: Locator;

  // Alertas
  readonly successAlert: Locator;
  readonly errorAlert: Locator;

  // Detalle de asignación
  readonly detailHeading: Locator;
  readonly detailWorker: Locator;
  readonly detailAssignedBy: Locator;
  readonly detailAssignedAt: Locator;
  readonly detailReason: Locator;

  // Edición de motivo
  readonly editHeading: Locator;
  readonly editReasonInput: Locator;
    readonly saveReasonButton: Locator;
  readonly cancelEditButton: Locator;

  // Acciones
  readonly closeDialogButton: Locator;

  // Confirmación de revocación (diálogo anidado)
  readonly revokeConfirmDialog: Locator;
  readonly revokeConfirmTitle: Locator;
  readonly confirmRevokeButton: Locator;
  readonly cancelRevokeButton: Locator;

  constructor(page: Page) {
    this.page = page;

    this.dialog = page.locator('dialog.assignment-modal[open]');
    this.modalTitle = this.dialog.locator('#assignment-modal-title');

    this.workerSelect = this.dialog.locator('#assignment-worker');
    this.workerSearch = this.dialog.locator('#assignment-search');
    this.reasonInput = this.dialog.locator('#assignment-reason');
    this.assignButton = this.dialog.getByRole('button', { name: /^Asignar$/ });

    this.assignmentList = this.dialog.locator('.assignment-list');
    this.assignmentItems = this.dialog.locator('.assignment-item');
    this.emptyList = this.dialog.locator('.assignment-empty');

    this.successAlert = this.dialog.locator('.alert-success');
    this.errorAlert = this.dialog.locator('.alert-error');

    this.detailHeading = this.dialog.getByRole('heading', { name: /Detalle de asignación/ });
    this.detailWorker = this.dialog.locator('.assignment-detail-field').filter({ hasText: /Trabajador/ }).locator('span');
    this.detailAssignedBy = this.dialog.locator('.assignment-detail-field').filter({ hasText: /Asignado por/ }).locator('span');
    this.detailAssignedAt = this.dialog.locator('.assignment-detail-field').filter({ hasText: /Fecha de asignación/ }).locator('span');
    this.detailReason = this.dialog.locator('.assignment-detail-field').filter({ hasText: /Motivo/ }).locator('span');

    this.editHeading = this.dialog.getByRole('heading', { name: /Editar motivo/ });
    this.editReasonInput = this.dialog.locator('#assignment-edit-reason');
    this.saveReasonButton = this.dialog.getByRole('button', { name: /^Guardar motivo$/ });
    this.cancelEditButton = this.dialog.getByRole('button', { name: /Cancelar/ });

    this.closeDialogButton = this.dialog.getByRole('button', { name: /Cerrar asignaciones/ });

    this.revokeConfirmDialog = page.locator('dialog.assignment-confirm-modal[open]');
    this.revokeConfirmTitle = this.revokeConfirmDialog.getByRole('heading', { name: /¿Retirar esta asignación\?/ });
    this.confirmRevokeButton = this.revokeConfirmDialog.getByRole('button', { name: /Confirmar retiro/ });
    this.cancelRevokeButton = this.revokeConfirmDialog.getByRole('button', { name: /Cancelar/ });
  }

  async waitForLoaded(): Promise<void> {
    await expect(this.dialog).toBeVisible();
    await expect(this.modalTitle).toBeVisible();
  }

  async expectOpen(): Promise<void> {
    await this.waitForLoaded();
  }

  async expectModalTitle(taskTitle: string): Promise<void> {
    await expect(this.modalTitle).toHaveText(taskTitle);
  }

  async optionNames(): Promise<string[]> {
    return await this.workerSelect.locator('option').allTextContents();
  }

  async selectWorker(workerName: string): Promise<void> {
    await this.workerSelect.selectOption({ label: workerName });
  }

  /**
   * Selecciona al trabajador por su userId (value de la opción). Varios usuarios de
   * prueba comparten el nombre "Trabajador Uno": elegir por etiqueta toma el primero.
   */
  async selectWorkerById(workerUserId: number): Promise<void> {
    await expect(this.workerSelect.locator(`option[value="${workerUserId}"]`)).toHaveCount(1, { timeout: 15000 });
    await this.workerSelect.selectOption({ value: String(workerUserId) });
  }

  async expectWorkerAvailable(workerName: string): Promise<void> {
    // Esperar a que la lista de trabajadores activos se haya cargado desde el backend
    await expect(this.workerSelect).toBeVisible({ timeout: 15000 });
    await expect(async () => {
      const option = this.workerSelect.locator('option', { hasText: workerName }).first();
      await expect(option).toHaveCount(1);
    }).toPass({ timeout: 15000 });
  }

  async expectWorkerNotAvailable(workerName: string): Promise<void> {
    await expect(this.workerSelect.locator('option', { hasText: workerName })).toHaveCount(0);
  }

  async fillReason(reason: string): Promise<void> {
    const max = await this.reasonInput.getAttribute('maxlength');
    const maxLen = max ? Number(max) : null;
    if (maxLen !== null && reason.length > maxLen) {
      // BVA: ingresar valor sobre el límite para validar rechazo del sistema.
      await this.reasonInput.evaluate((el: HTMLInputElement, value: string) => {
        el.removeAttribute('maxlength');
        el.maxLength = value.length;
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, reason);
      await expect(this.reasonInput).toHaveValue(reason);
      return;
    }
    await this.reasonInput.fill(reason);
  }

  async clearReason(): Promise<void> {
    await this.reasonInput.fill('');
  }

  async expectReasonValue(expected: string): Promise<void> {
    await expect(this.reasonInput).toHaveValue(expected);
  }

  async confirmAssign(): Promise<void> {
    await this.assignButton.click();
  }

  async expectAssignedInList(workerName: string, reason?: string): Promise<void> {
    const item = this.assignmentItemForWorker(workerName);
    await expect(item).toBeVisible({ timeout: 15000 });
    if (reason !== undefined) {
      await expect(item.locator('.assignment-reason')).toContainText(reason);
    }
  }

  private assignmentItemForWorker(workerName: string): Locator {
    return this.assignmentItems.filter({ hasText: workerName }).first();
  }

  async expectAssignmentCount(count: number): Promise<void> {
    await expect(this.assignmentItems).toHaveCount(count);
  }

  async expectListEmpty(): Promise<void> {
    await expect(this.emptyList).toBeVisible();
  }

  async expectNotInList(workerName: string): Promise<void> {
    await expect(this.assignmentItems.filter({ hasText: workerName })).toHaveCount(0);
  }

  async expectSuccess(messageRegExp: string | RegExp): Promise<void> {
    await expect(this.successAlert).toContainText(messageRegExp);
  }

  async expectError(messageRegExp: string | RegExp): Promise<void> {
    await expect(this.errorAlert).toContainText(messageRegExp);
  }

  async openDetail(workerName: string): Promise<void> {
    const item = this.assignmentItemForWorker(workerName);
    await expect(item).toBeVisible({ timeout: 15000 });
    await item.getByRole('button', { name: /Ver detalle/ }).click();
  }

  async expectDetailVisible(workerName: string, reason?: string): Promise<void> {
    await expect(this.detailHeading).toBeVisible();
    await expect(this.detailWorker).toHaveText(workerName);
    if (reason !== undefined) {
      await expect(this.detailReason).toContainText(reason);
    }
  }

  async editReason(): Promise<void> {
    await this.dialog.getByRole('button', { name: /Editar motivo/ }).click();
  }

  async fillEditReason(reason: string): Promise<void> {
    await this.editReasonInput.click();
    await this.editReasonInput.press('Control+A');
    const max = await this.editReasonInput.getAttribute('maxlength');
    const maxLen = max ? Number(max) : null;
    if (maxLen && reason.length > maxLen) {
      await this.editReasonInput.evaluate((el: HTMLInputElement, value: string) => {
        el.removeAttribute('maxlength');
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, reason);
      return;
    }
    await this.editReasonInput.fill(reason);
  }

  async saveReason(): Promise<void> {
    await this.saveReasonButton.click();
  }

  async cancelEdit(): Promise<void> {
    await this.cancelEditButton.click();
  }

  async expectReasonUpdated(messageRegExp: string | RegExp = 'Motivo actualizado.'): Promise<void> {
    await expect(this.successAlert).toContainText(messageRegExp);
  }

  async goBackToList(): Promise<void> {
    await this.dialog.getByRole('button', { name: /Volver al listado/ }).click();
  }

  async closeDialog(): Promise<void> {
    await this.closeDialogButton.click();
  }

  async expectDialogClosed(): Promise<void> {
    await expect(this.dialog).toHaveCount(0);
  }

  async revoke(workerName: string): Promise<void> {
    const item = this.assignmentItemForWorker(workerName);
    await expect(item).toBeVisible({ timeout: 15000 });
    await item.getByRole('button', { name: /Retirar/ }).click();
  }

  async expectRevokeConfirmOpen(workerName: string): Promise<void> {
    await expect(this.revokeConfirmDialog).toBeVisible();
    await expect(this.revokeConfirmTitle).toBeVisible();
    await expect(this.revokeConfirmDialog.locator('strong', { hasText: workerName })).toBeVisible();
  }

  async confirmRevoke(): Promise<void> {
    await this.confirmRevokeButton.click();
  }

  async cancelRevoke(): Promise<void> {
    await this.cancelRevokeButton.click();
  }

  async expectRevokedSuccess(messageRegExp: string | RegExp = /retirada/i): Promise<void> {
    await expect(this.successAlert).toContainText(messageRegExp);
  }
}
