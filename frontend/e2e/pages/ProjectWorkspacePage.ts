import { type Page, type Locator, expect } from '@playwright/test';

export class ProjectWorkspacePage {
  readonly page: Page;

  readonly url = '/';

  // Barra de trabajo (workspace-bar)
  readonly projectSelect: Locator;
  readonly stageSelect: Locator;
  readonly activitySelect: Locator;
  readonly wbsToggleButton: Locator;

  // Cabecera
  readonly pageTitle: Locator;
  readonly newTaskButton: Locator;
  readonly refreshTasksButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.projectSelect = page.locator('#workspace-project');
    this.stageSelect = page.locator('#workspace-stage');
    this.activitySelect = page.locator('#workspace-activity');
    this.wbsToggleButton = page.getByRole('button', { name: /Estructura/ });
    this.pageTitle = page.getByRole('heading', { name: /Tareas de / });
    this.newTaskButton = page.getByRole('button', { name: /Nueva tarea/ });
    this.refreshTasksButton = page.locator('button.btn-refresh');
  }

  async goto(projectId: number | string): Promise<void> {
    await this.page.goto(`/projects/${encodeURIComponent(String(projectId))}`);
  }

  async gotoFull(projectId: number | string, stageId: number | string, activityId: number | string): Promise<void> {
    await this.page.goto(`/projects/${encodeURIComponent(String(projectId))}/stages/${encodeURIComponent(String(stageId))}/activities/${encodeURIComponent(String(activityId))}`);
    await this.page.waitForLoadState('domcontentloaded');
  }

  /** Selección defensiva por UI (fallback cuando la restauración por ruta no se aplica a tiempo). */
  async ensureContextSelected(projectName: string, stageName: string, activityName: string): Promise<boolean> {
    const projectSelectVisible = await this.projectSelect.isVisible({ timeout: 15000 }).catch(() => false);
    if (!projectSelectVisible) {
      // Vista de Personal (sin selector de proyecto) u otra vista sin contexto de workspace.
      return false;
    }

    const projectOption = this.projectSelect.locator('option', { hasText: projectName }).first();
    const hasProject = await projectOption.count().then(c => c > 0).catch(() => false);
    if (!hasProject) {
      // Espera breve por carga asíncrona de proyectos; si no aparece, el actor no tiene acceso.
      const appeared = await projectOption.waitFor({ state: 'attached', timeout: 5000 }).then(() => true).catch(() => false);
      if (!appeared) {
        return false;
      }
    }

    const selectedProjectText = (await this.projectSelect.locator('option:checked').textContent())?.trim() ?? '';
    if (!selectedProjectText.includes(projectName)) {
      await this.projectSelect.selectOption({ label: projectName });
      await expect(this.stageSelect).toBeVisible({ timeout: 15000 });
    }

    const stageOption = this.stageSelect.locator('option', { hasText: stageName }).first();
    if (await stageOption.count()) {
      const selectedStageText = (await this.stageSelect.locator('option:checked').textContent())?.trim() ?? '';
      if (!selectedStageText.includes(stageName)) {
        await this.stageSelect.selectOption({ label: stageName });
        await expect(this.activitySelect).toBeVisible({ timeout: 15000 });
      }
    }

    const activityOption = this.activitySelect.locator('option', { hasText: activityName }).first();
    if (await activityOption.count()) {
      const selectedActivityText = (await this.activitySelect.locator('option:checked').textContent())?.trim() ?? '';
      if (!selectedActivityText.includes(activityName)) {
        await this.activitySelect.selectOption({ label: activityName });
      }
    }
    return true;
  }

  async waitForLoaded(): Promise<void> {
    await expect(this.pageTitle).toBeVisible();
  }

  async selectProject(projectName: string): Promise<void> {
    await expect(this.projectSelect).toBeVisible({ timeout: 15000 });
    const option = this.projectSelect.locator('option', { hasText: projectName }).first();
    await expect(option).toBeAttached({ timeout: 15000 });
    await this.projectSelect.selectOption({ label: projectName });
    // Esperar a que Angular procese la selección y cargue etapas.
    await expect(this.stageSelect).toBeVisible({ timeout: 15000 });
  }

  async selectStage(stageName: string): Promise<void> {
    await expect(this.stageSelect).toBeVisible({ timeout: 15000 });
    const option = this.stageSelect.locator('option', { hasText: stageName }).first();
    await expect(option).toBeAttached({ timeout: 15000 });
    await this.stageSelect.selectOption({ label: stageName });
    // La lista de actividades puede estar vacía o cargarse de forma asíncrona.
  }

  async selectActivity(activityName: string): Promise<void> {
    await expect(this.activitySelect).toBeVisible({ timeout: 15000 });
    const option = this.activitySelect.locator('option', { hasText: activityName }).first();
    await expect(option).toBeAttached({ timeout: 15000 });
    await this.activitySelect.selectOption({ label: activityName });
  }

  async openWbsPanel(): Promise<void> {
    const panel = this.page.locator('.wbs-panel');
    if (!(await panel.isVisible())) {
      await this.wbsToggleButton.click();
    }
  }

  async clickNewTask(): Promise<void> {
    await this.newTaskButton.click();
  }

  async clickRefreshTasks(): Promise<void> {
    await this.refreshTasksButton.click();
  }

  async expectProjectSelected(projectName: string): Promise<void> {
    await expect(this.page.locator('text="Selecciona un proyecto"')).toHaveCount(0);
  }

  async expectPageTitleContains(projectName: string): Promise<void> {
    await expect(this.pageTitle).toContainText(projectName);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  /** Localiza la tarjeta de la tarea por su título. */
  taskCard(taskTitle: string): Locator {
    return this.page
      .locator('article.task-card')
      .filter({ has: this.page.locator('.task-title', { hasText: taskTitle }) })
      .first();
  }

  /** Abre el diálogo de asignaciones de la tarea cuyo título se recibe. */
  async openTaskAssignments(taskTitle: string): Promise<void> {
    const card = this.taskCard(taskTitle);
    await expect(card).toBeVisible({ timeout: 15000 });
    await card.getByRole('button', { name: /Asignar/i }).click();
  }

  /** Verifica que el botón "Asignar" de la tarea esté visible (actor autorizado). */
  async expectAssignButtonVisible(taskTitle: string): Promise<void> {
    await expect(this.taskCard(taskTitle).getByRole('button', { name: /Asignar/i })).toBeVisible();
  }

  /** Verifica que el botón "Asignar" de la tarea NO esté visible (actor sin autorización). */
  async expectAssignButtonNotVisible(taskTitle: string): Promise<void> {
    await expect(this.taskCard(taskTitle).getByRole('button', { name: /Asignar/i })).toHaveCount(0);
  }
}
