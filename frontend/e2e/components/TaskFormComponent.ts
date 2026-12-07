import { type Page, type Locator, expect } from '@playwright/test';

export class TaskFormComponent {
  readonly page: Page;

  readonly titleInput: Locator;
  readonly estimatedHoursInput: Locator;
  readonly allocatedBudgetInput: Locator;
  readonly prioritySelect: Locator;
  readonly createTaskButton: Locator;
  readonly createSubtaskButton: Locator;

  // Dialog de subtarea (aria-labelledby="subtask-modal-title")
  readonly subtaskDialog: Locator;
  readonly subtaskDialogTitle: Locator;
  readonly subtaskTitleInput: Locator;

  constructor(page: Page) {
    this.page = page;

    // Formulario de tarea (inline en el workspace)
    this.titleInput = page.getByLabel('Título');
    this.estimatedHoursInput = page.getByLabel('Duración estimada (horas)');
    this.allocatedBudgetInput = page.getByLabel('Presupuesto asignado (Bs)');
    this.prioritySelect = page.getByLabel('Prioridad');
    this.createTaskButton = page.getByRole('button', { name: /Crear tarea/ });

    // Dialog de subtarea
    this.subtaskDialog = page.locator('dialog[aria-labelledby="subtask-modal-title"]');
    this.subtaskDialogTitle = this.subtaskDialog.getByRole('heading', { name: /Crear subtarea/ });
    this.subtaskTitleInput = this.subtaskDialog.locator('#title');
    this.createSubtaskButton = this.subtaskDialog.getByRole('button', { name: /Crear subtarea/ });
  }

  async fillTaskForm(taskName: string, estimatedHours: string, budget: string, priority: string = 'Media'): Promise<void> {
    await this.titleInput.fill(taskName);
    await this.estimatedHoursInput.fill(estimatedHours);
    await this.allocatedBudgetInput.fill(budget);
    await this.prioritySelect.selectOption({ label: priority });
  }

  async submitTask(): Promise<void> {
    await this.createTaskButton.click();
  }

  async openSubtaskDialog(taskCardTitle: string): Promise<void> {
    const taskCard = this.page.getByRole('article').filter({ hasText: taskCardTitle });
    await taskCard.getByRole('button', { name: /Subtarea/ }).click();
    await expect(this.subtaskDialogTitle).toBeVisible();
    await expect(this.subtaskTitleInput).toBeVisible();
  }

  async fillSubtaskForm(subtaskName: string): Promise<void> {
    await this.subtaskTitleInput.fill(subtaskName);
  }

  async submitSubtask(): Promise<void> {
    await this.createSubtaskButton.click();
  }

  async expectTaskInList(taskName: string): Promise<void> {
    await expect(this.page.getByRole('heading', { name: taskName }).first()).toBeVisible();
  }

  async expectSubtaskVisible(subtaskName: string): Promise<void> {
    await expect(this.page.getByText(subtaskName)).toBeVisible();
  }
}
