import { test } from '../fixtures/test-fixtures';
import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { buildProcessData, uniqueSuffix } from '../data/process/process-data';

const { Given, When, Then } = createBdd(test);

type ProcessContext = {
  suffix?: string;
  projectName?: string;
  stageName?: string;
  activityName?: string;
  taskName?: string;
  subtaskName?: string;
};

const getProcessContext = (scenarioContext: unknown): ProcessContext =>
  scenarioContext as unknown as ProcessContext;

Given('que he iniciado sesión como Jefe', async ({ loginPage, chiefEmail, chiefPassword, scenarioContext }) => {
  const context = getProcessContext(scenarioContext);
  context.suffix = uniqueSuffix();
  await loginPage.goto();
  await loginPage.login(chiefEmail, chiefPassword);
});

When('creo un proyecto con los datos de {string}', async ({ projectListPage, scenarioContext }, proyectoBase: string) => {
  const context = getProcessContext(scenarioContext);
  const data = buildProcessData(context.suffix!);
  context.projectName = data.projectName;
  context.stageName = data.stageName;
  context.activityName = data.activityName;
  context.taskName = data.taskName;
  context.subtaskName = data.subtaskName;

  await projectListPage.goto();
  await projectListPage.waitForLoaded();
  await projectListPage.openCreateProjectDialog();
  await projectListPage.fillProjectForm(data);
  await projectListPage.selectFirstManager();
  await projectListPage.submitCreateProject();
  await projectListPage.expectProjectInList(data.projectName);
});

When('creo la etapa {string} dentro del proyecto', async ({ projectListPage, projectWorkspacePage, wbsComponent, scenarioContext }, etapaName: string) => {
  const context = getProcessContext(scenarioContext);
  await projectListPage.clickViewTasks(context.projectName!);
  await projectWorkspacePage.waitForLoaded();
  await projectWorkspacePage.expectProjectSelected(context.projectName!);
  await projectWorkspacePage.openWbsPanel();
  await wbsComponent.openNewStageForm();
  await wbsComponent.createStage(context.stageName!);
  await wbsComponent.expectStageVisible(context.stageName!);
});

When('creo la actividad {string} dentro de la etapa', async ({ wbsComponent, projectWorkspacePage, scenarioContext }, activityName: string) => {
  const context = getProcessContext(scenarioContext);
  await wbsComponent.expandStage(context.stageName!);
  await projectWorkspacePage.selectStage(context.stageName!);
  await wbsComponent.createActivity(context.activityName!);
  // Crear actividad en WBS no siempre refresca el selector de actividad del workspace.
  await projectWorkspacePage.selectStage(context.stageName!);
  await projectWorkspacePage.selectActivity(context.activityName!);
  await wbsComponent.expectActivityVisible(context.activityName!);
});

When('creo la tarea {string} en la actividad', async ({ projectWorkspacePage, taskFormComponent, scenarioContext }, taskName: string) => {
  const context = getProcessContext(scenarioContext);
  await projectWorkspacePage.clickNewTask();
  await taskFormComponent.fillTaskForm(context.taskName!, '2.0', '1000.00', 'Media');
  await taskFormComponent.submitTask();
  await taskFormComponent.expectTaskInList(context.taskName!);
});

When('creo la subtarea {string} de la tarea', async ({ taskFormComponent, scenarioContext }, subtaskName: string) => {
  const context = getProcessContext(scenarioContext);
  await taskFormComponent.openSubtaskDialog(context.taskName!);
  await taskFormComponent.fillSubtaskForm(context.subtaskName!);
  await taskFormComponent.submitSubtask();
  await taskFormComponent.expectSubtaskVisible(context.subtaskName!);
});

Then('la jerarquía completa debe mostrarse en la UI', async ({ projectWorkspacePage, wbsComponent, taskFormComponent, scenarioContext }) => {
  const context = getProcessContext(scenarioContext);
  await projectWorkspacePage.expectProjectSelected(context.projectName!);
  await projectWorkspacePage.openWbsPanel();
  await wbsComponent.expectStageVisible(context.stageName!);
  await wbsComponent.expandStage(context.stageName!);
  await wbsComponent.expectActivityVisible(context.activityName!);
  await taskFormComponent.expectTaskInList(context.taskName!);
  await taskFormComponent.expectSubtaskVisible(context.subtaskName!);
});

Then('al recargar la página la jerarquía debe persistir', async ({ projectWorkspacePage, wbsComponent, taskFormComponent, scenarioContext }) => {
  const context = getProcessContext(scenarioContext);
  await projectWorkspacePage.reload();
  await projectWorkspacePage.waitForLoaded();
  await projectWorkspacePage.expectProjectSelected(context.projectName!);
  await projectWorkspacePage.openWbsPanel();
  await wbsComponent.expectStageVisible(context.stageName!);
  await wbsComponent.expandStage(context.stageName!);
  await wbsComponent.expectActivityVisible(context.activityName!);
  // Recargar tareas del proyecto tras recarga de página
  await projectWorkspacePage.clickRefreshTasks();
  await taskFormComponent.expectTaskInList(context.taskName!);
  await taskFormComponent.expectSubtaskVisible(context.subtaskName!);
});
