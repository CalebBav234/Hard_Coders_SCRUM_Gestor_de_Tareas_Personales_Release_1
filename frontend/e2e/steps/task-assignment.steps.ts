import { test } from '../fixtures/test-fixtures';
import { createBdd } from 'playwright-bdd';
import { expect, type APIRequestContext } from '@playwright/test';
import { API_URL, DEV_PASSWORD, uniqueId } from '../fixtures/helpers';
import { ENV } from '../support/environment';
import { ScenarioContextImpl } from '../support/scenario-context';
import { AssignmentDialogPage } from '../pages/AssignmentDialogPage';
import { ProjectWorkspacePage } from '../pages/ProjectWorkspacePage';

const { Given, When, Then } = createBdd(test);

type Ctx = ScenarioContextImpl & {
  projectName?: string;
  stageName?: string;
  activityName?: string;
  taskTitle?: string;
  worker2UserId?: number;
  worker2Name?: string;
  previousTaskId?: number;
  previousWorkerUserId?: number;
  previousAssignedAt?: string;
  previousAssignedById?: number;
  actorEmail?: string;
  previousWorkerAssigned?: boolean;
};

type ProjectSetup = {
  /** Estado abierto del proyecto: Planificado, En ejecución o En pausa. */
  status?: string;
  /** Jefe (usuario semilla) o Encargado no-Jefe creado para el escenario. */
  actor?: string;
  /** Si la tarea ya tiene a "Trabajador Dos" asignado antes del escenario. */
  previousWorker?: boolean;
};

/** Transiciones (PUT /projects/{id}/status) para llevar un proyecto PLANIFICADO al estado pedido. */
const STATUS_PATH: Record<string, string[]> = {
  'Planificado': [],
  'En ejecución': ['EN_EJECUCION'],
  'En pausa': ['EN_EJECUCION', 'EN_PAUSA'],
};

const ENCARGADO_PASSWORD = 'UserPass123!';

const getCtx = (scenarioContext: unknown): Ctx => scenarioContext as unknown as Ctx;

let seq = 0;
function seqToken(): string {
  return `${Date.now()}-${++seq}-${Math.random().toString(36).slice(2, 6)}`;
}
function uniqueEmail(prefix: string): string {
  return `${prefix}-${seqToken()}@test.local`;
}

const env = (globalThis as typeof globalThis & {
  process?: { env?: Record<string, string | undefined> };
}).process?.env;

const E2E_CHIEF_EMAIL = env?.E2E_CHIEF_EMAIL || 'jefe@gestor.local';
const E2E_PERSONAL_EMAIL = env?.E2E_PERSONAL_EMAIL || 'personal@gestor.local';

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

async function chiefApiToken(request: APIRequestContext, ctx: Ctx): Promise<string> {
  if (!ctx.authToken) {
    const res = await request.post(`${API_URL}/auth/login`, {
      data: { email: E2E_CHIEF_EMAIL, password: DEV_PASSWORD },
    });
    expect(res.ok(), `login jefe API: ${res.status()} ${await res.text()}`).toBeTruthy();
    const body = await res.json();
    ctx.authToken = body.token as string;
    ctx.managerUserId = (body.user as any)?.userId as number;
  }
  return ctx.authToken;
}

async function createUserViaApi(request: APIRequestContext, token: string, email: string, givenNames: string, familyNames: string, password = 'UserPass123!'): Promise<any> {
  const res = await request.post(`${API_URL}/users`, {
    headers: authHeaders(token),
    data: { email, givenNames, familyNames, password, isChief: false, isActive: true },
  });
  expect([200, 201], `create worker: ${await res.text()}`).toContain(res.status());
  return res.json();
}

async function setupTaskHierarchy(request: APIRequestContext, ctx: Ctx, suffix: string, setup: ProjectSetup = {}): Promise<void> {
  const token = await chiefApiToken(request, ctx);
  const headers = authHeaders(token);

  // Actor del escenario: el Jefe semilla, o un Encargado no-Jefe que será el managerUserId del proyecto.
  let managerUserId = ctx.managerUserId;
  ctx.actorEmail = E2E_CHIEF_EMAIL;
  if (setup.actor === 'Encargado') {
    const encargado = await createUserViaApi(request, token, uniqueEmail('enc'), 'Encargado', `Proyecto ${suffix}`, ENCARGADO_PASSWORD);
    managerUserId = encargado.userId;
    ctx.actorEmail = encargado.email;
  } else if (setup.actor && setup.actor !== 'Jefe') {
    throw new Error(`Actor no soportado: ${setup.actor}`);
  }

  const projectName = `Proyecto Asignación ${suffix}`;
  const project = await request.post(`${API_URL}/projects`, {
    headers,
    data: { name: projectName, description: null, managerUserId, budgetBob: 5000, estimatedDurationMinutes: 4800, reason: null },
  });
  expect(project.status(), `create project: ${await project.text()}`).toBe(201);
  const projectBody = await project.json();

  const stageRes = await request.post(`${API_URL}/projects/${projectBody.projectId}/stages`, {
    headers,
    data: { name: `Etapa ${suffix}`, description: null },
  });
  expect(stageRes.status()).toBe(201);
  const stage = await stageRes.json();

  const activityRes = await request.post(`${API_URL}/stages/${stage.stageId}/activities`, {
    headers,
    data: { name: `Actividad ${suffix}`, description: null },
  });
  expect(activityRes.status()).toBe(201);
  const activity = await activityRes.json();

  const taskRes = await request.post(`${API_URL}/tasks`, {
    headers,
    data: {
      activityId: activity.activityId,
      title: `Tarea ${suffix}`,
      priority: 'MEDIA',
      allocatedBudgetBob: 1000,
      estimatedDurationMinutes: 60,
    },
  });
  expect(taskRes.status(), `create task: ${await taskRes.text()}`).toBe(201);
  const task = await taskRes.json();

  const w1 = await createUserViaApi(request, token, uniqueEmail('w1'), 'Trabajador', 'Uno');
  const w2 = await createUserViaApi(request, token, uniqueEmail('w2'), 'Trabajador', 'Dos');

  // Personal previo: la tarea ya tiene a "Trabajador Dos" (se asigna mientras el proyecto sigue Planificado).
  ctx.previousWorkerAssigned = setup.previousWorker === true;
  if (ctx.previousWorkerAssigned) {
    const prev = await request.post(`${API_URL}/tasks/${task.taskId}/assignments`, {
      headers,
      data: { workerUserId: w2.userId, reason: 'Personal previo' },
    });
    expect([200, 201], `create previous assignment: ${await prev.text()}`).toContain(prev.status());
  }

  // Estado del proyecto: se aplica al final, porque la jerarquía se crea con el proyecto Planificado.
  const status = setup.status ?? 'Planificado';
  const path = STATUS_PATH[status];
  if (!path) throw new Error(`Estado de proyecto no soportado: ${status}`);
  let version = projectBody.version as number;
  for (const target of path) {
    const res = await request.put(`${API_URL}/projects/${projectBody.projectId}/status`, {
      headers,
      data: { status: target, version },
    });
    expect(res.ok(), `change project status to ${target}: ${await res.text()}`).toBeTruthy();
    version = (await res.json()).version as number;
  }

  ctx.projectId = projectBody.projectId;
  ctx.projectName = projectName;
  ctx.stageId = stage.stageId;
  ctx.stageName = `Etapa ${suffix}`;
  ctx.activityId = activity.activityId;
  ctx.activityName = `Actividad ${suffix}`;
  ctx.taskId = task.taskId;
  ctx.taskTitle = `Tarea ${suffix}`;
  ctx.workerUserId = w1.userId;
  ctx.workerName = 'Trabajador Uno';
  ctx.workerEmail = w1.email;
  ctx.worker2UserId = w2.userId;
  ctx.worker2Name = 'Trabajador Dos';
}

async function createAssignmentViaApi(request: APIRequestContext, ctx: Ctx, workerUserId: number, reason: string | null): Promise<void> {
  const token = await chiefApiToken(request, ctx);
  const headers = authHeaders(token);
  const res = await request.post(`${API_URL}/tasks/${ctx.taskId}/assignments`, {
    headers,
    data: { workerUserId, reason },
  });
  expect([200, 201], `create assignment: ${await res.text()}`).toContain(res.status());
  const body = await res.json();
  ctx.assignmentReason = body.reason ?? 'Asignación de Personal';
  ctx.previousTaskId = body.taskId;
  ctx.previousWorkerUserId = body.workerUserId;
  ctx.previousAssignedById = body.assignedByUserId;
  // assignedAt se toma de lo persistido, no de la respuesta del POST: el backend responde con
  // Instant.now() (nanosegundos) y PostgreSQL lo guarda redondeado a microsegundos, así que el
  // valor del POST puede diferir en 1 ms del que devuelven las lecturas posteriores.
  const list = await request.get(`${API_URL}/tasks/${ctx.taskId}/assignments`, { headers });
  expect(list.ok(), `list assignments: ${list.status()}`).toBeTruthy();
  const listBody = await list.json() as any;
  const items = Array.isArray(listBody) ? listBody : (listBody?.content ?? listBody?.data ?? []);
  const persisted = items.find((a: any) => a.workerUserId === workerUserId);
  expect(persisted, `asignación persistida del trabajador ${workerUserId}`).toBeTruthy();
  ctx.previousAssignedAt = persisted.assignedAt;
}

function resolveReasonInput(level: string): string {
  switch (level) {
    case 'explícito':
    case 'explÃ­cito':
    case 'explÃƒÂ­cito':
      return '  Experiencia en cimentación  ';
    case 'vacío':
    case 'vacÃ­o':
    case 'vacÃƒÂ­o':
      return '';
    case 'espacios':
      return '   ';
    case '500': return 'a'.repeat(500);
    case '501': return 'a'.repeat(501);
    case 'válido':
    case 'vÃ¡lido':
    case 'vÃƒÂ¡lido':
      return 'Motivo válido';
    case '1': return 'a';
    case '499': return 'a'.repeat(499);
    default: return level;
  }
}


function resolveExpectedReason(level: string): string {
  switch (level) {
    case 'explícito':
    case 'explÃ­cito':
    case 'explÃƒÂ­cito':
      return 'Experiencia en cimentación';
    case 'vacío':
    case 'vacÃ­o':
    case 'vacÃƒÂ­o':
      return 'Asignación de Personal';
    case 'espacios':
      return 'Asignación de Personal';
    case '500': return 'a'.repeat(500);
    case '501': return 'a'.repeat(501);
    case 'válido':
    case 'vÃ¡lido':
    case 'vÃƒÂ¡lido':
      return 'Motivo válido';
    case '1': return 'a';
    case '499': return 'a'.repeat(499);
    default: return level;
  }
}


async function openAssignmentsDialog(
  page: any,
  projectWorkspacePage: ProjectWorkspacePage,
  assignmentDialogPage: AssignmentDialogPage,
  ctx: Ctx,
): Promise<void> {
  await projectWorkspacePage.gotoFull(ctx.projectId!, ctx.stageId!, ctx.activityId!);
  const selected = await projectWorkspacePage.ensureContextSelected(ctx.projectName!, ctx.stageName!, ctx.activityName!);
  if (!selected) {
    throw new Error('No se pudo seleccionar el contexto del proyecto/etapa/actividad para abrir asignaciones.');
  }
  await projectWorkspacePage.clickRefreshTasks();
  await projectWorkspacePage.waitForLoaded();
  await projectWorkspacePage.openTaskAssignments(ctx.taskTitle!);
  await assignmentDialogPage.waitForLoaded();
  await assignmentDialogPage.expectModalTitle(ctx.taskTitle!);
}

/* ------------------------------------------------------------------ */
/* Autenticación UI                                                   */
/* ------------------------------------------------------------------ */

Given('que inicio sesión como Jefe', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.login(E2E_CHIEF_EMAIL, DEV_PASSWORD);
});

Given('que inicio sesión como Personal', async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.login(E2E_PERSONAL_EMAIL, DEV_PASSWORD);
});

/* ------------------------------------------------------------------ */
/* Precondiciones de API                                              */
/* ------------------------------------------------------------------ */

Given('existe una tarea abierta del proyecto con Personal disponible', async ({ request, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await setupTaskHierarchy(request, ctx, uniqueId('tarea'));
});

Given('que existe una tarea en un proyecto {string} a cargo del {string} con Personal previo {string}',
  async ({ request, scenarioContext }, estado: string, actor: string, previo: string) => {
    const ctx = getCtx(scenarioContext);
    if (previo !== 'ninguno' && previo !== 'otro') throw new Error(`Personal previo no soportado: ${previo}`);
    await setupTaskHierarchy(request, ctx, uniqueId('pw'), { status: estado, actor, previousWorker: previo === 'otro' });
  });

Given('que inicio sesión como el {string} del proyecto', async ({ loginPage, scenarioContext }, actor: string) => {
  const ctx = getCtx(scenarioContext);
  const password = actor === 'Encargado' ? ENCARGADO_PASSWORD : DEV_PASSWORD;
  await loginPage.goto();
  await loginPage.login(ctx.actorEmail!, password);
});

Given('existe una asignación de prueba', async ({ request, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await setupTaskHierarchy(request, ctx, uniqueId('asg'));
  await createAssignmentViaApi(request, ctx, ctx.workerUserId!, 'Motivo vigente');
});

Given('existe una asignación de prueba con motivo {string}', async ({ request, scenarioContext }, motivo: string) => {
  const ctx = getCtx(scenarioContext);
  await setupTaskHierarchy(request, ctx, uniqueId('asg'));
  await createAssignmentViaApi(request, ctx, ctx.workerUserId!, resolveReasonInput(motivo));
});

/* ------------------------------------------------------------------ */
/* Navegación                                                         */
/* ------------------------------------------------------------------ */

When('abro las asignaciones de la tarea', async ({ page, projectWorkspacePage, assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await openAssignmentsDialog(page, projectWorkspacePage, assignmentDialogPage, ctx);
});

When('abro el área de trabajo del proyecto', async ({ projectWorkspacePage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await projectWorkspacePage.gotoFull(ctx.projectId!, ctx.stageId!, ctx.activityId!);
  const selected = await projectWorkspacePage.ensureContextSelected(ctx.projectName!, ctx.stageName!, ctx.activityName!);
  if (selected) {
    await projectWorkspacePage.expectPageTitleContains(ctx.activityName!);
    await projectWorkspacePage.clickRefreshTasks();
    await projectWorkspacePage.waitForLoaded();
  } else {
    // Actor sin acceso al contexto del proyecto (p. ej. Personal): la vista puede mostrar "Mis tareas" sin selector de proyecto.
    await projectWorkspacePage.page.waitForLoadState('domcontentloaded');
  }
});

/* ------------------------------------------------------------------ */
/* INSERT                                                             */
/* ------------------------------------------------------------------ */

When('asigno al trabajador disponible con motivo {string}', async ({ page, projectWorkspacePage, assignmentDialogPage, scenarioContext }, motivo: string) => {
  const ctx = getCtx(scenarioContext);
  await openAssignmentsDialog(page, projectWorkspacePage, assignmentDialogPage, ctx);
  await assignmentDialogPage.expectWorkerAvailable(ctx.workerName!);
  await assignmentDialogPage.selectWorkerById(ctx.workerUserId!);
  const reason = resolveReasonInput(motivo);
  await assignmentDialogPage.fillReason(reason);
  ctx.assignmentReason = resolveExpectedReason(motivo);

  const [resp] = await Promise.all([
    page.waitForResponse(r => r.url().includes(`/api/tasks/${ctx.taskId}/assignments`) && r.request().method() === 'POST'),
    assignmentDialogPage.confirmAssign(),
  ]);
  ctx.lastInsertStatus = resp.status();
  try { ctx.lastInsertBody = await resp.json(); } catch { ctx.lastInsertBody = null; }
});

Then('la asignación se crea correctamente', async ({ assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.expectSuccess(/Personal asignado/);
  await assignmentDialogPage.expectAssignedInList(ctx.workerName!, ctx.assignmentReason);
  expect(ctx.lastInsertStatus).toBe(200);
});

Then('el motivo se muestra {string}', async ({ assignmentDialogPage, scenarioContext }, motivo: string) => {
  const ctx = getCtx(scenarioContext);
  const expected = resolveExpectedReason(motivo);
  await assignmentDialogPage.expectAssignedInList(ctx.workerName!, expected);
});

Then('la tarea conserva el Personal previo {string} junto al nuevo asignado',
  async ({ request, assignmentDialogPage, scenarioContext }, previo: string) => {
    const ctx = getCtx(scenarioContext);
    const expected = previo === 'otro' ? 2 : 1;
    if (previo === 'otro') {
      await assignmentDialogPage.expectAssignedInList(ctx.worker2Name!, 'Personal previo');
    }
    await assignmentDialogPage.expectAssignmentCount(expected);
    // Persistencia: la API devuelve el mismo Personal que muestra la UI.
    const token = await chiefApiToken(request, ctx);
    const res = await request.get(`${API_URL}/tasks/${ctx.taskId}/assignments`, { headers: authHeaders(token) });
    expect(res.ok(), `list assignments: ${res.status()}`).toBeTruthy();
    const body = await res.json() as any;
    const list = Array.isArray(body) ? body : (body?.content ?? body?.data ?? []);
    expect(list.map((a: any) => a.workerUserId).sort()).toEqual(
      (previo === 'otro' ? [ctx.workerUserId, ctx.worker2UserId] : [ctx.workerUserId]).sort(),
    );
  });

Then('la asignación es rechazada con error de longitud máxima', async ({ assignmentDialogPage }) => {
  await assignmentDialogPage.expectError(/no puede superar|500|caracteres/i);
});

Then('no se crea ninguna asignación', async ({ assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.expectNotInList(ctx.workerName!);
});

Then('el botón de asignar no está visible', async ({ projectWorkspacePage, assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await projectWorkspacePage.expectAssignButtonNotVisible(ctx.taskTitle!);
  await expect(assignmentDialogPage.dialog).toHaveCount(0);
});

Then('no se puede abrir el diálogo de asignación', async ({ assignmentDialogPage }) => {
  await expect(assignmentDialogPage.dialog).toHaveCount(0);
});

/* ------------------------------------------------------------------ */
/* UPDATE                                                             */
/* ------------------------------------------------------------------ */

When('abro el detalle del trabajador {string}', async ({ assignmentDialogPage, scenarioContext }, workerName: string) => {
  await assignmentDialogPage.openDetail(workerName);
  await assignmentDialogPage.expectDetailVisible(workerName);
});

When('edito el motivo a {string}', async ({ page, assignmentDialogPage, scenarioContext }, motivo: string) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.editReason();
  await assignmentDialogPage.fillEditReason(resolveReasonInput(motivo));

  const [resp] = await Promise.all([
    page.waitForResponse(r => r.url().includes(`/api/tasks/${ctx.taskId}/assignments/${ctx.workerUserId}`) && r.request().method() === 'PUT'),
    assignmentDialogPage.saveReason(),
  ]);
  ctx.lastUpdateStatus = resp.status();
  ctx.lastUpdateBody = await resp.json();
});

Then('el motivo se actualiza con {string}', async ({ assignmentDialogPage, scenarioContext }, motivo: string) => {
  const ctx = getCtx(scenarioContext);
  const expected = resolveExpectedReason(motivo);
  await assignmentDialogPage.expectReasonUpdated(/Motivo actualizado/);
  await assignmentDialogPage.expectDetailVisible(ctx.workerName!, expected);
  expect(ctx.lastUpdateStatus).toBe(200);
});

Then('el motivo se muestra como {string}', async ({ assignmentDialogPage, scenarioContext }, motivo: string) => {
  const ctx = getCtx(scenarioContext);
  const expected = resolveExpectedReason(motivo);
  await assignmentDialogPage.expectDetailVisible(ctx.workerName!, expected);
});

Then('el detalle muestra trabajador, tarea, motivo y auditoría', async ({ assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.expectDetailVisible(ctx.workerName!, ctx.assignmentReason);
});

Then('la actualización es rechazada con error de longitud máxima', async ({ assignmentDialogPage }) => {
  await assignmentDialogPage.expectError(/no puede superar|500|caracteres/i);
});

Then('el motivo se conserva como {string}', async ({ assignmentDialogPage, scenarioContext }, motivo: string) => {
  const ctx = getCtx(scenarioContext);
  const expected = resolveExpectedReason(motivo);
  await assignmentDialogPage.expectDetailVisible(ctx.workerName!, expected);
});

Then('la identidad y auditoría de la asignación se conservan', async ({ request, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  const token = await chiefApiToken(request, ctx);
  const res = await request.get(`${API_URL}/tasks/${ctx.taskId}/assignments/${ctx.workerUserId}`, {
    headers: authHeaders(token),
  });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.taskId).toBe(ctx.previousTaskId);
  expect(body.workerUserId).toBe(ctx.previousWorkerUserId);
  expect(new Date(body.assignedAt).getTime()).toBe(new Date(ctx.previousAssignedAt!).getTime());
  expect(body.assignedByUserId).toBe(ctx.previousAssignedById);
});

/* ------------------------------------------------------------------ */
/* DELETE                                                             */
/* ------------------------------------------------------------------ */

When('revoco al trabajador {string}', async ({ assignmentDialogPage, scenarioContext }, workerName: string) => {
  await assignmentDialogPage.revoke(workerName);
});

When('confirmo la revocación', async ({ assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.expectRevokeConfirmOpen(ctx.workerName!);
  await assignmentDialogPage.confirmRevoke();
});

Then('la asignación desaparece del listado', async ({ assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.expectNotInList(ctx.workerName!);
  await assignmentDialogPage.expectRevokedSuccess(/retirada/);
});

Then('el sistema confirma la revocación', async ({ assignmentDialogPage }) => {
  await assignmentDialogPage.expectRevokedSuccess(/retirada/);
});

Then('la asignación no reaparece tras recargar el diálogo', async ({ projectWorkspacePage, assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.closeDialog();
  await assignmentDialogPage.expectDialogClosed();
  await projectWorkspacePage.openTaskAssignments(ctx.taskTitle!);
  await assignmentDialogPage.waitForLoaded();
  await assignmentDialogPage.expectNotInList(ctx.workerName!);
});

/* ------------------------------------------------------------------ */
/* SELECT                                                             */
/* ------------------------------------------------------------------ */

Then('el listado muestra el trabajador asignado', async ({ assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.expectAssignedInList(ctx.workerName!, ctx.assignmentReason);
});

Then('cada fila muestra trabajador, motivo y datos de auditoría', async ({ assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.expectAssignedInList(ctx.workerName!, ctx.assignmentReason);
});

Then('el motivo coincide con el asignado', async ({ assignmentDialogPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await assignmentDialogPage.expectDetailVisible(ctx.workerName!, ctx.assignmentReason);
});
