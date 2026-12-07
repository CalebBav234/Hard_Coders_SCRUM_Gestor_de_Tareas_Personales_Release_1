import { test } from '../fixtures/test-fixtures';
import { createBdd } from 'playwright-bdd';
import { expect, type APIRequestContext } from '@playwright/test';
import { API_URL } from '../fixtures/helpers';
import { ENV } from '../support/environment';
import { ScenarioContextImpl } from '../support/scenario-context';
import { UserListPage } from '../pages/UserListPage';
import { UserFormPage } from '../pages/UserFormPage';
import { UserDetailPage } from '../pages/UserDetailPage';
import { UserEditPage } from '../pages/UserEditPage';
import { ConfirmationDialogComponent } from '../components/ConfirmationDialogComponent';

const { Given, When, Then } = createBdd(test);

type Ctx = ScenarioContextImpl & {
  /** Correo que el escenario intentó registrar (EP/BVA de INSERT). */
  attemptedEmail?: string;
  /** Total de usuarios en la API justo antes del intento de creación. */
  userCountBefore?: number;
};

const getCtx = (scenarioContext: unknown): Ctx => scenarioContext as unknown as Ctx;

function uniqueEmail(prefix: string): string {
  return `${prefix}-${seqToken().toLowerCase()}@test.local`;
}

// Angular valida el email con parte local <= 64 y etiquetas de dominio <= 63.
// El backend permite email hasta 254 caracteres. Para probar el máximo vía UI se
// construye un email de 254 con parte local = 64 y el resto en el dominio.
function buildDomain(D: number): string {
  if (D < 3) return 'a.b';
  const labels: string[] = [];
  let budget = D;
  const first = Math.min(63, budget - 2);
  labels.push('b'.repeat(first));
  budget -= first;
  while (budget > 0) {
    budget--; // punto separador
    if (budget <= 0) break;
    const take = Math.min(63, budget);
    labels.push('b'.repeat(take));
    budget -= take;
  }
  return labels.join('.');
}

let seq = 0;
function seqToken(): string {
  return `${Date.now()}-${++seq}-${Math.random().toString(36).slice(2, 6)}`;
}

function maxEmail(len: number): string {
  const token = seqToken();
  const local = 'a'.repeat(64 - token.length) + token; // <= 64, pasa validador Angular
  const domain = buildDomain(len - 64 - 1);
  return local + '@' + domain;
}

function resolveEmail(level: string): string {
  switch (level) {
    case 'válido_único': return uniqueEmail('ins');
    case 'máximo_254': return maxEmail(254);
    case 'formato_invalido': return 'invalido';
    case 'vacío': return ' ';
    default: return level;
  }
}

function resolveNames(level: string): string {
  switch (level) {
    case 'válido': return 'Ana';
    case 'máximo_100': return 'A'.repeat(100);
    case 'vacíos': return '   ';
    default: return level;
  }
}

function resolvePassword(level: string): string {
  switch (level) {
    case 'nominal': return 'ClaveSegura123';
    case 'mínimo_8': return 'abcdefgh';
    case 'mínimo_menos_1': return 'abcdefg';
    case 'máximo_72_bytes': return 'A'.repeat(72);
    case 'máximo_mas_1_bytes': return 'A'.repeat(73);
    default: return level;
  }
}

async function chiefToken(request: APIRequestContext, ctx: Ctx): Promise<string> {
  if (!ctx.authToken) {
    const res = await request.post(`${API_URL}/auth/login`, {
      data: { email: ENV.chiefEmail, password: ENV.chiefPassword },
    });
    expect(res.ok(), `login jefe: ${res.status()} ${await res.text()}`).toBeTruthy();
    ctx.authToken = (await res.json()).token as string;
  }
  return ctx.authToken;
}

async function listUsersViaApi(request: APIRequestContext, ctx: Ctx): Promise<any[]> {
  const token = await chiefToken(request, ctx);
  const res = await request.get(`${API_URL}/users`, { headers: { Authorization: `Bearer ${token}` } });
  expect(res.ok(), `list users: ${res.status()}`).toBeTruthy();
  const body = await res.json() as any;
  return Array.isArray(body) ? body : (body?.content ?? body?.data ?? []);
}

/** Registra el correo intentado y el total de usuarios previo, para que el Then verifique que no se creó nada. */
async function recordCreationAttempt(request: APIRequestContext, ctx: Ctx, email: string): Promise<void> {
  ctx.attemptedEmail = email;
  ctx.userCountBefore = (await listUsersViaApi(request, ctx)).length;
}

async function createUserViaApi(request: APIRequestContext, token: string, data: {
  email: string; givenNames: string; familyNames: string; password: string; isChief?: boolean; isActive?: boolean;
}): Promise<any> {
  const res = await request.post(`${API_URL}/users`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      email: data.email,
      givenNames: data.givenNames,
      familyNames: data.familyNames,
      password: data.password,
      isChief: data.isChief ?? false,
      isActive: data.isActive ?? true,
    },
  });
  expect([200, 201]).toContain(res.status());
  return res.json();
}

async function getUserViaApi(request: APIRequestContext, token: string, userId: number): Promise<any> {
  const res = await request.get(`${API_URL}/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(res.ok()).toBeTruthy();
  return res.json();
}

/* ------------------------------------------------------------------ */
/* INSERT                                                             */
/* ------------------------------------------------------------------ */

When('creo un usuario con correo {string}, nombres {string}, apellidos {string} y contraseña {string}',
  async ({ page, request, userFormPage, scenarioContext }, emailLevel: string, namesLevel: string, surnamesLevel: string, passwordLevel: string) => {
    const ctx = getCtx(scenarioContext);
    const email = resolveEmail(emailLevel);
    const givenNames = resolveNames(namesLevel);
    const familyNames = resolveNames(surnamesLevel);
    const password = resolvePassword(passwordLevel);

    await userFormPage.goto();
    await userFormPage.waitForLoaded();
    await userFormPage.fill(email, givenNames, familyNames, password);

    // El cuerpo se lee en cuanto llega la respuesta: si se espera al Promise.all, la
    // navegación posterior al alta puede descartarlo ("No data found for resource").
    const [{ status, body }] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/api/users') && r.request().method() === 'POST')
        .then(async r => ({ status: r.status(), body: await r.json().catch(() => null) as any })),
      userFormPage.submit(),
    ]);
    expect(status).toBe(201);
    await userFormPage.expectSuccess(/creado correctamente/i);

    // Si el navegador aun así descartó el cuerpo, se consulta el usuario creado en la API.
    const created = body ?? (await listUsersViaApi(request, ctx)).find((u: any) => u.email === email);
    expect(created, `usuario ${email} creado`).toBeTruthy();
    expect(created.password).toBeUndefined();
    expect(created.passwordHash).toBeUndefined();
    expect(created.token).toBeUndefined();

    ctx.createdUserEmail = email;
    ctx.createdUserPassword = password;
    ctx.createdUserId = created.userId as number;
  });

Then('el usuario se crea correctamente', async ({ userFormPage }) => {
  await userFormPage.expectSuccess(/creado correctamente/i);
});

Then('el nuevo usuario puede iniciar sesión con sus credenciales', async ({ page, loginPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await loginPage.logout();
  await loginPage.login(ctx.createdUserEmail!, ctx.createdUserPassword!);
});

Then('no se expone la contraseña ni el hash en la respuesta', async ({ page }) => {
  await expect(page.getByText(/password_hash/i)).toHaveCount(0);
  await expect(page.getByText(/\$2[ab]\$[A-Za-z0-9\.\/]{20,}/)).toHaveCount(0);
});

When('intento crear un usuario con correo {string}',
  async ({ request, userFormPage, scenarioContext }, emailLevel: string) => {
    const email = resolveEmail(emailLevel);
    await recordCreationAttempt(request, getCtx(scenarioContext), email);
    await userFormPage.goto();
    await userFormPage.waitForLoaded();
    await userFormPage.fill(email, 'Usuario', 'Prueba', 'ClaveSegura123');
    await userFormPage.submit();
  });

When('intento crear un usuario con nombres {string}',
  async ({ request, userFormPage, scenarioContext }, namesLevel: string) => {
    const email = uniqueEmail('ins');
    await recordCreationAttempt(request, getCtx(scenarioContext), email);
    await userFormPage.goto();
    await userFormPage.waitForLoaded();
    await userFormPage.fill(email, resolveNames(namesLevel), 'Prueba', 'ClaveSegura123');
    await userFormPage.submit();
  });

When('intento crear un usuario con apellidos {string}',
  async ({ request, userFormPage, scenarioContext }, surnamesLevel: string) => {
    const email = uniqueEmail('ins');
    await recordCreationAttempt(request, getCtx(scenarioContext), email);
    await userFormPage.goto();
    await userFormPage.waitForLoaded();
    await userFormPage.fill(email, 'Usuario', resolveNames(surnamesLevel), 'ClaveSegura123');
    await userFormPage.submit();
  });

When('intento crear un usuario con contraseña {string}',
  async ({ request, userFormPage, scenarioContext }, passwordLevel: string) => {
    const email = uniqueEmail('ins');
    await recordCreationAttempt(request, getCtx(scenarioContext), email);
    await userFormPage.goto();
    await userFormPage.waitForLoaded();
    await userFormPage.fill(email, 'Usuario', 'Prueba', resolvePassword(passwordLevel));
    await userFormPage.submit();
  });

Then('el sistema rechaza el correo con error de formato', async ({ userFormPage }) => {
  await userFormPage.expectFieldError(/correo válido|formato válido/i);
});

Then('el sistema rechaza el correo vacío con error', async ({ userFormPage }) => {
  await userFormPage.expectFieldError(/correo es obligatorio|correo válido/i);
});

Then('el sistema rechaza el correo duplicado con error', async ({ userFormPage }) => {
  await userFormPage.expectError(/ya está registrado|duplicado/i);
});

Then('el sistema rechaza los nombres vacíos con error', async ({ userFormPage }) => {
  await userFormPage.expectFieldError(/nombres son obligatorios|obligatorios/i);
});

Then('el sistema rechaza los apellidos vacíos con error', async ({ userFormPage }) => {
  await userFormPage.expectFieldError(/apellidos son obligatorios|obligatorios/i);
});

Then('el sistema rechaza la contraseña corta con error', async ({ userFormPage }) => {
  await userFormPage.expectFieldError(/entre 8 y 200|al menos 8 caracteres|8 y 200/i);
});

Then('el sistema rechaza la contraseña demasiado larga con error', async ({ userFormPage }) => {
  await userFormPage.expectFieldError(/72 bytes|entre 8 y 200|no puede superar/i);
});

Then('no se crea ningún usuario adicional', async ({ request, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  expect(ctx.attemptedEmail, 'el When debe registrar el intento de creación').toBeDefined();
  expect(ctx.userCountBefore).toBeDefined();
  const list = await listUsersViaApi(request, ctx);
  // 1) El total de usuarios no cambió (la suite corre con workers: 1).
  expect(list.length).toBe(ctx.userCountBefore);
  // 2) El correo intentado solo existe si ya existía como precondición (correo duplicado).
  const attempted = ctx.attemptedEmail!.trim().toLowerCase();
  const expected = ctx.createdUserEmail?.toLowerCase() === attempted ? 1 : 0;
  expect(list.filter((u: any) => String(u.email).toLowerCase() === attempted).length).toBe(expected);
});

/* ------------------------------------------------------------------ */
/* Precondiciones de API                                              */
/* ------------------------------------------------------------------ */

Given('existe una cuenta de prueba con correo {string}',
  async ({ request, scenarioContext }, emailLabel: string) => {
    const ctx = getCtx(scenarioContext);
    const token = await chiefToken(request, ctx);
    const target = emailLabel === 'duplicado@test.local' ? 'duplicado@test.local' : uniqueEmail('pre');
    const res = await request.post(`${API_URL}/users`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { email: target, givenNames: 'Pre', familyNames: 'Cuenta', password: 'ClaveSegura123', isChief: false, isActive: true },
    });
    if ([200, 201, 400, 409].includes(res.status())) {
      // La cuenta se creó o ya existía (duplicado): la precondición queda cumplida.
      ctx.createdUserEmail = target;
      try {
        const body = await (await request.get(`${API_URL}/users`, { headers: { Authorization: `Bearer ${token}` } })).json() as any;
        const list = Array.isArray(body) ? body : (body?.content ?? body?.data ?? []);
        const found = list.find((u: any) => u.email === target);
        if (found) ctx.createdUserId = found.userId as number;
      } catch {}
      return;
    }
    expect([200, 201], `create duplicate precondition: ${await res.text()}`).toContain(res.status());
    const created = await res.json();
    ctx.createdUserId = created.userId as number;
    ctx.createdUserEmail = target;
  });

Given('existe un usuario de prueba para editar',
  async ({ request, scenarioContext }) => {
    const ctx = getCtx(scenarioContext);
    const token = await chiefToken(request, ctx);
    const email = uniqueEmail('edit');
    const created = await createUserViaApi(request, token, {
      email, givenNames: 'Editar', familyNames: 'Usuario', password: 'ClaveSegura123',
    });
    ctx.editUserId = created.userId as number;
    ctx.editUserEmail = email;
    ctx.editUserGivenNames = 'Editar';
    ctx.editUserFamilyNames = 'Usuario';
  });

Given('existe un usuario de prueba con correo {string} y nombres {string} apellidos {string}',
  async ({ request, scenarioContext }, emailLabel: string, names: string, surnames: string) => {
    const ctx = getCtx(scenarioContext);
    const token = await chiefToken(request, ctx);
    const email = uniqueEmail('orig');
    const created = await createUserViaApi(request, token, {
      email, givenNames: names, familyNames: surnames, password: 'ClaveSegura123',
    });
    ctx.editUserId = created.userId as number;
    ctx.editUserEmail = email;
    ctx.editUserGivenNames = names;
    ctx.editUserFamilyNames = surnames;
  });

Given('existe otra cuenta con correo {string}',
  async ({ request, scenarioContext }, emailLabel: string) => {
    const ctx = getCtx(scenarioContext);
    const token = await chiefToken(request, ctx);
    const email = uniqueEmail('conf');
    const created = await createUserViaApi(request, token, {
      email, givenNames: 'Otro', familyNames: 'Usuario', password: 'ClaveSegura123',
    });
    ctx.conflictEmail = email;
  });

Given('existe un usuario de prueba con correo {string}',
  async ({ request, scenarioContext }, emailLabel: string) => {
    const ctx = getCtx(scenarioContext);
    const token = await chiefToken(request, ctx);
    const email = uniqueEmail('orig');
    const created = await createUserViaApi(request, token, {
      email, givenNames: 'Original', familyNames: 'Usuario', password: 'ClaveSegura123',
    });
    ctx.editUserId = created.userId as number;
    ctx.editUserEmail = email;
    ctx.editUserGivenNames = 'Original';
    ctx.editUserFamilyNames = 'Usuario';
  });

Given('existe un usuario de prueba con nombres {string} apellidos {string}',
  async ({ request, scenarioContext }, names: string, surnames: string) => {
    const ctx = getCtx(scenarioContext);
    const token = await chiefToken(request, ctx);
    const email = uniqueEmail('orig');
    const created = await createUserViaApi(request, token, {
      email, givenNames: names, familyNames: surnames, password: 'ClaveSegura123',
    });
    ctx.editUserId = created.userId as number;
    ctx.editUserEmail = email;
    ctx.editUserGivenNames = names;
    ctx.editUserFamilyNames = surnames;
  });

Given('existe un usuario de prueba para consultar',
  async ({ request, scenarioContext }) => {
    const ctx = getCtx(scenarioContext);
    const token = await chiefToken(request, ctx);
    const created = await createUserViaApi(request, token, {
      email: uniqueEmail('sel'), givenNames: 'Consulta', familyNames: 'Usuario', password: 'ClaveSegura123',
    });
    ctx.editUserId = created.userId as number;
    ctx.editUserEmail = created.email as string;
    ctx.editUserGivenNames = 'Consulta';
    ctx.editUserFamilyNames = 'Usuario';
  });

/* ------------------------------------------------------------------ */
/* UPDATE                                                             */
/* ------------------------------------------------------------------ */

When('edito el usuario con correo {string}, nombres {string} y apellidos {string}',
  async ({ page, userListPage, userEditPage, userDetailPage, scenarioContext }, emailLevel: string, namesLevel: string, surnamesLevel: string) => {
    const ctx = getCtx(scenarioContext);
    const email = ctx.editUserEmail!;
    const newEmail = resolveEmail(emailLevel);
    const newNames = resolveNames(namesLevel);
    const newSurnames = resolveNames(surnamesLevel);

    await userListPage.goto();
    await userListPage.waitForLoaded();
    await userListPage.clickEdit(email);
    await userEditPage.waitForLoaded();
    await userEditPage.clearAndFill('email', newEmail);
    await userEditPage.clearAndFill('givenNames', newNames);
    await userEditPage.clearAndFill('familyNames', newSurnames);

    const [resp] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/api/users/') && r.request().method() === 'PUT'),
      userEditPage.submit(),
    ]);
    await resp.json();
    expect(resp.status()).toBe(200);
    await userEditPage.expectSuccess(/guardados correctamente/i);
    await userEditPage.expectFieldValue('email', newEmail);
    await userEditPage.expectFieldValue('givenNames', newNames);
    await userEditPage.expectFieldValue('familyNames', newSurnames);

    ctx.editUserEmail = newEmail;
    ctx.editUserGivenNames = newNames;
    ctx.editUserFamilyNames = newSurnames;
  });

Then('los cambios se guardan correctamente', async ({ userEditPage }) => {
  await userEditPage.expectSuccess(/guardados correctamente/i);
});

Then('el detalle muestra los valores actualizados', async ({ page, userEditPage, userDetailPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await userEditPage.goBackToDetail();
  await userDetailPage.waitForLoaded(`${ctx.editUserGivenNames} ${ctx.editUserFamilyNames}`);
  await userDetailPage.expectVisibleFields(
    ctx.editUserGivenNames!, ctx.editUserFamilyNames!, ctx.editUserEmail!, true);
});

Then('no se expone contraseña, hash ni token', async ({ page }) => {
  await expect(page.getByText(/password_hash/i)).toHaveCount(0);
  await expect(page.getByText(/\$2[ab]\$[A-Za-z0-9\.\/]{20,}/)).toHaveCount(0);
});

When('edito el correo a {string}',
  async ({ page, userListPage, userEditPage, scenarioContext }, value: string) => {
    const ctx = getCtx(scenarioContext);
    const target = value === 'otro@test.local' ? ctx.conflictEmail! : resolveEmail(value);
    await userListPage.goto();
    await userListPage.waitForLoaded();
    await userListPage.clickEdit(ctx.editUserEmail!);
    await userEditPage.waitForLoaded();
    await userEditPage.clearAndFill('email', target);
    await userEditPage.submit();
    if (await userEditPage.editResult() === 'success') {
      ctx.editUserEmail = target;
    }
  });

When('edito los nombres a {string}',
  async ({ page, userListPage, userEditPage, scenarioContext }, value: string) => {
    const ctx = getCtx(scenarioContext);
    await userListPage.goto();
    await userListPage.waitForLoaded();
    await userListPage.clickEdit(ctx.editUserEmail!);
    await userEditPage.waitForLoaded();
    await userEditPage.clearAndFill('givenNames', resolveNames(value));
    await userEditPage.submit();
  });

When('edito los apellidos a {string}',
  async ({ page, userListPage, userEditPage, scenarioContext }, value: string) => {
    const ctx = getCtx(scenarioContext);
    await userListPage.goto();
    await userListPage.waitForLoaded();
    await userListPage.clickEdit(ctx.editUserEmail!);
    await userEditPage.waitForLoaded();
    await userEditPage.clearAndFill('familyNames', resolveNames(value));
    await userEditPage.submit();
  });

Then('el sistema rechaza el correo inválido con error', async ({ userEditPage }) => {
  await userEditPage.expectFieldError(/correo válido|formato válido/i);
});

Then('el sistema rechaza el correo duplicado de otro con error', async ({ userEditPage }) => {
  await userEditPage.expectError(/ya está registrado|duplicado/i);
});

Then('el sistema rechaza los nombres vacíos al editar con error', async ({ userEditPage }) => {
  await userEditPage.expectFieldError(/nombres son obligatorios|obligatorios/i);
});

Then('el sistema rechaza los apellidos vacíos al editar con error', async ({ userEditPage }) => {
  await userEditPage.expectFieldError(/apellidos son obligatorios|obligatorios/i);
});

Then('el detalle sigue mostrando nombres {string} y apellidos {string}', async ({ request, scenarioContext }, names: string, surnames: string) => {
  const ctx = getCtx(scenarioContext);
  const token = await chiefToken(request, ctx);
  const u = await getUserViaApi(request, token, ctx.editUserId!);
  expect(u.givenNames).toBe(names);
  expect(u.familyNames).toBe(surnames);
});

Then('el detalle sigue mostrando el correo original', async ({ request, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  const token = await chiefToken(request, ctx);
  const u = await getUserViaApi(request, token, ctx.editUserId!);
  expect(u.email).toBe(ctx.editUserEmail);
});

/* ------------------------------------------------------------------ */
/* Seguridad / campos protegidos                                      */
/* ------------------------------------------------------------------ */

When('abro el formulario de edición del usuario',
  async ({ page, userListPage, userEditPage, scenarioContext }) => {
    const ctx = getCtx(scenarioContext);
    await userListPage.goto();
    await userListPage.waitForLoaded();
    await userListPage.clickEdit(ctx.editUserEmail!);
    await userEditPage.waitForLoaded();
  });

Then('el formulario no tiene campo de contraseña', async ({ userEditPage }) => {
  await expect(userEditPage.page.getByLabel('Contraseña')).toHaveCount(0);
});

Then('el formulario no tiene campo de rol Jefe', async ({ userEditPage }) => {
  await expect(userEditPage.page.getByLabel(/Jefe/i)).toHaveCount(0);
  await expect(userEditPage.page.getByLabel(/is_chief/i)).toHaveCount(0);
});

Then('el formulario no tiene campo de estado', async ({ userEditPage }) => {
  await expect(userEditPage.page.getByLabel(/estado/i)).toHaveCount(0);
});

/* ------------------------------------------------------------------ */
/* DELETE (desactivación lógica, happy path)                          */
/* ------------------------------------------------------------------ */

Given('existe un usuario activo de prueba para desactivar',
  async ({ request, scenarioContext }) => {
    const ctx = getCtx(scenarioContext);
    const token = await chiefToken(request, ctx);
    const email = uniqueEmail('del');
    const created = await createUserViaApi(request, token, {
      email, givenNames: 'Desactivar', familyNames: 'Usuario', password: 'ClaveSegura123', isActive: true,
    });
    ctx.editUserId = created.userId as number;
    ctx.editUserEmail = email;
    ctx.editUserGivenNames = 'Desactivar';
    ctx.editUserFamilyNames = 'Usuario';
  });

When('abro el listado de usuarios', async ({ userListPage }) => {
  await userListPage.goto();
  await userListPage.waitForLoaded();
});

When('solicito desactivar al usuario de prueba', async ({ userListPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await userListPage.clickDeactivate(ctx.editUserEmail!);
  await userListPage.expectDialogOpen();
});

When('confirmo la desactivación en el diálogo',
  async ({ userListPage, confirmationDialog, scenarioContext }) => {
    const ctx = getCtx(scenarioContext);
    await confirmationDialog.expectOpen();
    await confirmationDialog.expectTargetName(`${ctx.editUserGivenNames} ${ctx.editUserFamilyNames}`);
    await confirmationDialog.confirm();
    await userListPage.expectSuccess(/desactivado/i);
  });

Then('el sistema muestra confirmación de desactivación', async ({ userListPage }) => {
  await userListPage.expectSuccess(/desactivado/i);
});

Then('el estado del usuario pasa a Inactivo en la UI', async ({ userListPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await userListPage.expectStatus(ctx.editUserEmail!, false);
});

Then('la fila del usuario se conserva en el listado', async ({ userListPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await userListPage.goto();
  await userListPage.waitForLoaded();
  await expect(userListPage.rowByEmail(ctx.editUserEmail!)).toBeVisible();
});

Then('el usuario desactivado no puede iniciar sesión', async ({ page, loginPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await loginPage.logout();
  await loginPage.attemptLogin(ctx.editUserEmail!, 'ClaveSegura123');
  await loginPage.expectRemainsOnLogin();
});

/* ------------------------------------------------------------------ */
/* SELECT (listado y detalle, happy path)                             */
/* ------------------------------------------------------------------ */

Given('existen usuarios de prueba en el sistema', async ({ request, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  const token = await chiefToken(request, ctx);
  const created = await createUserViaApi(request, token, {
    email: uniqueEmail('sel'), givenNames: 'Sel', familyNames: 'Listado', password: 'ClaveSegura123',
  });
  ctx.editUserId = created.userId as number;
  ctx.editUserEmail = created.email as string;
  ctx.editUserGivenNames = 'Sel';
  ctx.editUserFamilyNames = 'Listado';
});

When('abro el detalle de un usuario existente', async ({ userListPage, userDetailPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await userListPage.goto();
  await userListPage.waitForLoaded();
  await userListPage.clickView(ctx.editUserEmail!);
  await userDetailPage.waitForLoaded(`${ctx.editUserGivenNames} ${ctx.editUserFamilyNames}`);
});

Then('el listado muestra los usuarios de prueba', async ({ userListPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await expect(userListPage.rowByEmail(ctx.editUserEmail!)).toBeVisible();
});

Then('cada fila muestra nombres, apellidos, correo y estado', async ({ userListPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  const row = userListPage.rowByEmail(ctx.editUserEmail!);
  await expect(row).toBeVisible();
  await expect(row.locator('td')).toHaveCount(5);
  await userListPage.expectStatus(ctx.editUserEmail!, true);
});

Then('el detalle muestra nombres, apellidos, correo, estado y rol', async ({ userDetailPage, scenarioContext }) => {
  const ctx = getCtx(scenarioContext);
  await userDetailPage.expectVisibleFields(
    ctx.editUserGivenNames ?? 'Sel', ctx.editUserFamilyNames ?? 'Listado',
    ctx.editUserEmail ?? '', true);
});
