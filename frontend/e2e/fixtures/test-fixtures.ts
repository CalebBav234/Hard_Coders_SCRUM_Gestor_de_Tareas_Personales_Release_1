import { test as base } from 'playwright-bdd';
import { LoginPage } from '../pages/LoginPage';
import { ProjectListPage } from '../pages/ProjectListPage';
import { ProjectWorkspacePage } from '../pages/ProjectWorkspacePage';
import { WbsComponent } from '../components/WbsComponent';
import { TaskFormComponent } from '../components/TaskFormComponent';
import { UserListPage } from '../pages/UserListPage';
import { UserFormPage } from '../pages/UserFormPage';
import { UserDetailPage } from '../pages/UserDetailPage';
import { UserEditPage } from '../pages/UserEditPage';
import { ConfirmationDialogComponent } from '../components/ConfirmationDialogComponent';
import { AssignmentDialogPage } from '../pages/AssignmentDialogPage';
import { ScenarioContextImpl } from '../support/scenario-context';
import { ENV } from '../support/environment';

type Fixtures = {
  scenarioContext: ScenarioContextImpl;
  loginPage: LoginPage;
  projectListPage: ProjectListPage;
  projectWorkspacePage: ProjectWorkspacePage;
  wbsComponent: WbsComponent;
  taskFormComponent: TaskFormComponent;
  assignmentDialogPage: AssignmentDialogPage;
  userListPage: UserListPage;
  userFormPage: UserFormPage;
  userDetailPage: UserDetailPage;
  userEditPage: UserEditPage;
  confirmationDialog: ConfirmationDialogComponent;
  chiefEmail: string;
  chiefPassword: string;
};

export const test = base.extend<Fixtures>({
  scenarioContext: async ({}, use) => {
    const ctx = new ScenarioContextImpl();
    await use(ctx);
    ctx.reset();
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  projectListPage: async ({ page }, use) => {
    await use(new ProjectListPage(page));
  },
  projectWorkspacePage: async ({ page }, use) => {
    await use(new ProjectWorkspacePage(page));
  },
  wbsComponent: async ({ page }, use) => {
    await use(new WbsComponent(page));
  },
  taskFormComponent: async ({ page }, use) => {
    await use(new TaskFormComponent(page));
  },
  assignmentDialogPage: async ({ page }, use) => {
    await use(new AssignmentDialogPage(page));
  },
  chiefEmail: async ({}, use) => {
    await use(ENV.chiefEmail);
  },
  chiefPassword: async ({}, use) => {
    await use(ENV.chiefPassword);
  },
  userListPage: async ({ page }, use) => {
    await use(new UserListPage(page));
  },
  userFormPage: async ({ page }, use) => {
    await use(new UserFormPage(page));
  },
  userDetailPage: async ({ page }, use) => {
    await use(new UserDetailPage(page));
  },
  userEditPage: async ({ page }, use) => {
    await use(new UserEditPage(page));
  },
  confirmationDialog: async ({ page }, use) => {
    await use(new ConfirmationDialogComponent(page));
  },
});

export { expect } from '@playwright/test';
