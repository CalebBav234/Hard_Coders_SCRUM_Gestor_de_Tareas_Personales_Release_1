import { type Page, type Locator, expect } from '@playwright/test';
import { ProcessData } from '../data/process/process-data';

export class ProjectListPage {
  readonly page: Page;

  readonly url = '/projects';
  readonly heading: Locator;
  readonly newProjectButton: Locator;

  // Dialog "Nuevo proyecto"
  readonly dialog: Locator;
  readonly dialogTitle: Locator;
  readonly projectNameInput: Locator;
  readonly projectDescriptionInput: Locator;
  readonly managerSearchInput: Locator;
  readonly managerSelect: Locator;
  readonly projectBudgetInput: Locator;
  readonly projectDurationInput: Locator;
  readonly projectReasonInput: Locator;
  readonly createProjectButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: /Proyectos/ });
    this.newProjectButton = page.getByRole('button', { name: /\+ Nuevo proyecto|Nuevo proyecto/ });

    // Modal "Nuevo proyecto" (aria-labelledby="project-dialog-title")
    this.dialog = page.locator('dialog[aria-labelledby="project-dialog-title"]');
    this.dialogTitle = this.dialog.getByRole('heading', { name: /Nuevo proyecto/ });
    this.projectNameInput = this.dialog.getByLabel('Nombre');
    this.projectDescriptionInput = this.dialog.getByLabel('Descripción');
    this.managerSearchInput = this.dialog.getByRole('searchbox', { name: /Buscar encargado/ });
    this.managerSelect = this.dialog.locator('#project-manager');
    this.projectBudgetInput = this.dialog.getByLabel('Presupuesto (Bs)');
    this.projectDurationInput = this.dialog.getByLabel('Duración estimada (días)');
    this.projectReasonInput = this.dialog.getByLabel('Motivo del plan inicial (opcional)');
    this.createProjectButton = this.dialog.getByRole('button', { name: /Crear proyecto/ });
    this.cancelButton = this.dialog.getByRole('button', { name: /Cancelar/ });
  }

  async goto(): Promise<void> {
    await this.page.goto(this.url);
  }

  async waitForLoaded(): Promise<void> {
    await expect(this.heading).toBeVisible();
  }

  async openCreateProjectDialog(): Promise<void> {
    await this.newProjectButton.click();
    await expect(this.dialogTitle).toBeVisible();
  }

  async fillProjectForm(data: ProcessData): Promise<void> {
    await this.projectNameInput.fill(data.projectName);
    await this.projectDescriptionInput.fill(`Plan de trabajo para ${data.projectName}.`);
    await this.projectBudgetInput.fill(data.budget);
    await this.projectDurationInput.fill(data.durationDays);
    await this.projectReasonInput.fill(`Motivo inicial para ${data.projectName}.`);
  }

  async selectFirstManager(): Promise<void> {
    const options = this.managerSelect.locator('option');
    const count = await options.count();
    if (count <= 1) {
      throw new Error('No hay encargados disponibles para asignar al proyecto.');
    }
    // Selecciona la primera opción válida (valor >= 1, índice 1 salta el placeholder deshabilitado)
    await this.managerSelect.click();
    await this.managerSelect.selectOption({ index: 1 });
  }

  async submitCreateProject(): Promise<void> {
    await this.createProjectButton.click();
  }

  projectCard(projectName: string): Locator {
    return this.page.getByRole('article').filter({ hasText: projectName });
  }

  async clickViewTasks(projectName: string): Promise<void> {
    await this.projectCard(projectName).getByRole('button', { name: /Ver tareas/ }).click();
  }

  async expectProjectInList(projectName: string): Promise<void> {
    await expect(this.projectCard(projectName)).toBeVisible();
  }
}
