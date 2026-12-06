import { type Page, type Locator, expect } from '@playwright/test';

export class WbsComponent {
  readonly page: Page;

  readonly newStageButton: Locator;
  readonly newStageNameInput: Locator;
  readonly createStageButton: Locator;
  readonly newActivityNameInput: Locator;
  readonly createActivityButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newStageButton = page.getByRole('button', { name: /\+ Nueva etapa/ });
    this.newStageNameInput = page.getByLabel('Nombre de la etapa');
    this.createStageButton = page.getByRole('button', { name: /Crear etapa/ });
    this.newActivityNameInput = page.getByLabel('Nombre de la actividad');
    this.createActivityButton = page.getByRole('button', { name: /Crear actividad/ });
  }

  async openNewStageForm(): Promise<void> {
    await this.newStageButton.click();
    await expect(this.newStageNameInput).toBeVisible();
  }

  async createStage(stageName: string): Promise<void> {
    await this.newStageNameInput.fill(stageName);
    await this.createStageButton.click();
  }

  async expectStageVisible(stageName: string): Promise<void> {
    await expect(this.page.locator('.wbs-stage-toggle').filter({ hasText: stageName })).toBeVisible();
  }

  async expandStage(stageName: string): Promise<void> {
    const stageToggle = this.page.locator('.wbs-stage-toggle').filter({ hasText: stageName });
    const isExpanded = await stageToggle.getAttribute('aria-expanded') === 'true';
    if (!isExpanded) {
      await stageToggle.click();
    }
  }

  async createActivity(activityName: string): Promise<void> {
    await this.newActivityNameInput.fill(activityName);
    await this.createActivityButton.click();
  }

  async expectActivityVisible(activityName: string): Promise<void> {
    await expect(this.page.locator('.wbs-activity-name').filter({ hasText: activityName })).toBeVisible();
  }
}
