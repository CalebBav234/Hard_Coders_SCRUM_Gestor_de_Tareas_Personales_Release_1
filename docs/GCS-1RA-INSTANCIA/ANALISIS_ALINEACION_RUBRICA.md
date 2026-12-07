# Análisis de alineación del código con la rúbrica — GCS 1ra Instancia

**Proyecto:** Gestor de Tareas Personales — Release 1
**Rama / commit analizado:** `Refactor-E2` @ `8ceee4b47b5dcd43960a68e801c8725879d99193`
**Fecha del análisis:** 05/12/2026
**Fuente de la rúbrica:** `extras/GCS Trabajo 1ra Instancia.pdf`: requisitos (pág. 1), Anexo 1 (rúbrica, pág. 2) y Anexo 2 (informe, pág. 3).
**Ejecución de referencia vigente (07/12/2026):** corrida local sobre `db597f3`, 82/82 PASS (ver §9.2). Las secciones 1–8 conservan el análisis original, hecho sobre la siguiente corrida.
**Ejecución de referencia original:** corrida local del 05/12/2026, 22:56–22:59 (-04:00), con el código del commit `6859193` («Parte 6»), que añade a `8ceee4b` los `.feature` reestructurados en Esquemas del escenario (§4.3), sus specs regenerados y la eliminación de 4 Step Definitions sin uso. Las líneas `archivo:línea` de este análisis corresponden a `6859193`. Se conservan como históricas la corrida de 22:09, sobre `8ceee4b` sin cambios, y la intermedia de 22:42, antes de borrar los steps. Ver `REPORTE_INTEGRACION_REGRESION_CI.md`.

> **Actualización 07/12/2026:** se corrigieron PW-01, PW-04, PW-08, PP-OBS-1 y PP-OBS-3, y un fallo intermitente nuevo en ASG-UPD-001. Las tablas de abajo conservan el análisis del 05/12 y marcan cada hallazgo resuelto; el detalle y la verificación están en la **§9**.

Este documento contrasta **todo el código de pruebas UI** (`frontend/e2e/**`, `frontend/playwright.config.ts`, `.github/workflows/ec4-quality.yml`) con cada criterio de la rúbrica.

- Cada observación cita archivo y línea del commit analizado.
- Las correcciones se dejan como **recomendaciones**. No se aplicaron en la Etapa 6 por dos razones: esta etapa es de documentación, y aplicarlas cambiaría el SHA al que se atribuye la ejecución.

Escala de estado: **Cumple** · **Cumple con observaciones** · **No cumple** · **Fuera de alcance**.

---

## 1. Resumen por criterio del Anexo 1

| # | Criterio (puntos) | Estado | Evidencia principal | Riesgo principal |
|---|---|---|---|---|
| R1 | Documento en base a contenido mínimo (0–20) | Cumple con observaciones | `informes/INFORME_GCS_INTEGRANTE_{1,2,3}.pdf` con los 9 apartados del Anexo 2 | Nombres de integrantes pendientes (`[COMPLETAR]`). La Guía UCB no está en el repositorio. |
| R2 | Estructuración de scripts con POM (0–10) | Cumple con observaciones | `frontend/e2e/{features,steps,pages,components,fixtures,support,data}` | 9 aserciones con locators directos en Steps; `hooks.ts` vacío; specs legacy en el mismo árbol |
| R3 | Proceso principal UI con BDD+POM, 3 entradas Happy Path (0–20) | Cumple con observaciones | `proceso-principal.feature` (3 filas PP-01..03): **3/3 PASS** | Los valores de `Ejemplos` no se usan en los Steps (se generan nombres únicos). **Resuelto el 07/12 (§9).** |
| R4 | INSERT/UPDATE de las 2 tablas con Pairwise (EP+BVA) (0–30) | Cumple con observaciones | `app-user-crud.feature` y `task-assignment-crud.feature`, 40 casos: **38 PASS, 2 FAIL (intermitentes)** | Pairwise de `task_assignment` degenerado a 1 factor; 2 fallos intermitentes en USR-INS-001/006 (en la corrida de 22:09, USR-INS-005/006). **Resuelto el 07/12 (§9):** 4 factores, 44/44 pares; 47 casos INSERT/UPDATE, 0 fallos. |
| R5 | DELETE y SELECT solo Happy Path (0–6) | Cumple | USR-DEL/SEL y ASG-DEL/SEL: **6/6 PASS** | — |
| R6 | Defensa (0–14) | Fuera de alcance | — | No se preparan preguntas de defensa (requisito de la Etapa 6) |

Requisitos generales (pág. 1):

| Requisito | Estado | Evidencia |
|---|---|---|
| Repositorio de control de versiones accesible al docente | Cumple | `https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1`, rama `Refactor-E2` |
| No desarrollar funcionalidades adicionales | Cumple | `git log 8ceee4b^..8ceee4b` solo toca `frontend/e2e`, config, docs y logs. No hay cambios en `backend/src` ni `frontend/src` desde `bfbcfef` (01/12). |
| Proceso principal + CRUD completo en 2 tablas | Cumple | `app_user` y `task_assignment` con INSERT/UPDATE/DELETE/SELECT en UI (ver `BASELINE_Y_CIERRE_ETAPA_0.md`) |
| Enlace al repositorio en anexos | Cumple | Apartado 9 de cada informe |

---

## 2. R2 — Estructura POM (10 puntos)

### 2.1 Lo que cumple

| Capa | Carpeta | Contenido real | Conforme a POM |
|---|---|---|---|
| Features | `e2e/features/` | 3 `.feature` de negocio y 1 de humo (`smoke/smoke.feature`), en español (`# language: es`), sin selectores | Sí |
| Step Definitions | `e2e/steps/` | 4 archivos, 94 definiciones (97 desde el 07/12: +3 para el Pairwise de asignaciones, §9), todas usadas por los Features (se eliminaron 4 sin uso; ver PW-07 y PW-09) (`Given/When/Then` vía `createBdd(test)`) | Mayormente (ver 2.2) |
| Pages | `e2e/pages/` | 8 Page Objects: `LoginPage`, `ProjectListPage`, `ProjectWorkspacePage`, `UserListPage`, `UserFormPage`, `UserEditPage`, `UserDetailPage`, `AssignmentDialogPage` | Sí. Locators en el constructor; métodos de acción y verificación. |
| Components | `e2e/components/` | `WbsComponent`, `TaskFormComponent`, `ConfirmationDialogComponent` | Sí. Son widgets reutilizables. |
| Fixtures | `e2e/fixtures/test-fixtures.ts` | `base.extend` con 11 Page/Component fixtures y `scenarioContext` por test | Sí. Inyección por fixture, aislamiento por test. |
| Support | `e2e/support/` | `scenario-context.ts` (estado por escenario), `environment.ts` (URLs y credenciales por variables de entorno), `hooks.ts` | Parcial (ver 2.2) |
| Data | `e2e/data/process/process-data.ts` | Constructor de datos únicos del proceso principal | Sí |
| Generated | `.features-gen/bdd/` (salida de `bddgen`) | 4 specs generados | Sí (ver 2.2: están versionados) |

### 2.2 Desviaciones encontradas

| ID | Archivo:línea | Hallazgo | Impacto en la rúbrica | Recomendación |
|---|---|---|---|---|
| POM-01 | `steps/app-user.steps.ts:165-166`, `:405-406` | El Step usa `page.getByText(/password_hash/)` y una regex bcrypt directamente, sin pasar por un Page Object | Bajo/medio: rompe la regla "Steps sin locators" | Mover a `UserFormPage.expectNoSecretsVisible()` / `UserDetailPage.expectNoSecretsVisible()` |
| POM-02 | `steps/app-user.steps.ts:491-500` | `userEditPage.page.getByLabel('Contraseña' / /Jefe/ / /is_chief/ / /estado/)` | Bajo/medio | `UserEditPage.expectNoProtectedFields()` |
| POM-03 | `steps/app-user.steps.ts:597` | `row.locator('td')` en el Step | Bajo | `UserListPage.expectRowColumns(email, 5)` |
| POM-04 | `steps/task-assignment.steps.ts:263` | `projectWorkspacePage.page.waitForLoadState(...)` | Bajo | Encapsular en `ProjectWorkspacePage.waitForLoaded()` |
| POM-05 | `pages/UserListPage.ts:20-23,33-36`, `pages/UserDetailPage.ts:19-22,34-37` | Duplican los locators del diálogo de desactivación, que ya existen en `ConfirmationDialogComponent` | Bajo: duplicación | Eliminar los métodos duplicados (no los usa ningún Step) y dejar solo el componente |
| POM-06 | `support/hooks.ts` | Archivo vacío (`export {}`), fuera del glob `steps` de `playwright.config.ts:26`. El reset lo hace el fixture `scenarioContext` (`test-fixtures.ts:34-37`). | Bajo: la capa existe pero no aporta | Documentarlo como decisión (el fixture sustituye a los hooks) o mover el teardown a un `After` |
| POM-07 | `e2e/{auth,tasks,users}/*.spec.ts` | 25 specs imperativos heredados de EC3/EC4 (proyecto `e2e`), en el mismo árbol que la suite BDD | Medio: un revisor puede confundirlos con la suite POM | Moverlos a `e2e/legacy/` o explicarlo en el informe (hecho en el apartado 5) |
| POM-08 | `.features-gen/bdd/**` | Salida generada **versionada**. `bddgen` en Linux la modifica (separadores `\` vs `/`). | Bajo: ruido en git | Añadir `.features-gen/` a `.gitignore` |
| POM-09 | `pages/*.ts` | Métodos públicos que ningún Step invoca (p. ej. `LoginPage.expectError`, `UserDetailPage.clickEdit/clickDeactivate/...`, `AssignmentDialogPage.cancelEdit/goBackToList/...`) | Bajo | Eliminarlos o cubrirlos |
| POM-10 | `steps/main-process.steps.ts:20` vs `steps/task-assignment.steps.ts:213` | Dos pasos distintos para iniciar sesión como Jefe ("que he iniciado…" / "que inicio…") con fuentes de credenciales diferentes | Bajo: duplicación de lenguaje | Unificar el paso |

---

## 3. R3 — Proceso principal (20 puntos)

| Requisito | Estado | Evidencia |
|---|---|---|
| UI Based con BDD + Gherkin | Cumple | `features/proceso-principal.feature:9-24` (Esquema del escenario) |
| POM | Cumple | `steps/main-process.steps.ts` → `ProjectListPage`, `ProjectWorkspacePage`, `WbsComponent`, `TaskFormComponent` |
| 3 entradas Happy Path | Cumple con observación | 3 filas `PP-01`, `PP-02`, `PP-03` (`:22-24`). Ejecución: **3/3 PASS** (`evidencias/proceso-principal/PP-0{1,2,3}.png`). |
| Persistencia observable | Cumple | Paso "al recargar la página la jerarquía debe persistir" (`main-process.steps.ts:94`) |

**Observaciones:**

| ID | Archivo:línea | Hallazgo | Recomendación |
|---|---|---|---|
| PP-OBS-1 | `steps/main-process.steps.ts:27, 45, 56, 67, 75` | **Resuelto el 07/12 (§9).** Los parámetros `{string}` (`Proyecto A`, `Etapa A`, …) **se ignoran**. Los nombres reales salen de `buildProcessData(uniqueSuffix())`, p. ej. `Proyecto mxb7ev3l-00bgo5`. Las 3 entradas difieren solo en el sufijo, no en los datos de la tabla. | Usar el valor de `Ejemplos` como prefijo (`${proyectoBase} ${suffix}`), de modo que la tabla determine los datos y se mantenga la unicidad |
| PP-OBS-2 | `features/proceso-principal.feature:9-25` | **Resuelto en `6859193`:** el esquema lleva `@proceso_principal @happy-path` y el bloque se llama «Ejemplos: Tres entradas Happy Path». Los códigos PP-01..03 siguen en la columna `conjunto`. | — |
| PP-OBS-3 | `components/TaskFormComponent.ts` vía `main-process.steps.ts:67` | **Resuelto el 07/12 (§9).** Duración, presupuesto y prioridad de la tarea fijos (`'2.0','1000.00','Media'`) | Pasarlos por la tabla `Ejemplos` para que las 3 entradas varíen de verdad |

---

## 4. R4 — INSERT y UPDATE con Pairwise + EP + BVA (30 puntos)

### 4.1 Cobertura combinatoria verificada

Script `evidencias/pairwise/verificar_pares.py`, que lee las tablas `Ejemplos` reales. Salida: `evidencias/pairwise/verificacion-pares_2026-12-05.txt`.

| Matriz | Factores (niveles) | Filas | Pares requeridos | Cubiertos | Resultado |
|---|---|---|---|---|---|
| `app_user` INSERT (`@USR-INS-001`) | correo (2), nombres (2), apellidos (2), contraseña (3) | 7 | 30 | 30 | 100 % |
| `app_user` UPDATE (`@USR-UPD-001`) | correo (2), nombres (2), apellidos (2) | 4 | 12 | 12 | 100 % |
| `task_assignment` INSERT (`@ASG-INS-001`) | motivo (4 valores). Trabajador, autorización, estado y duplicidad fijos. | 4 | — | — | **No es 2-way**: un solo factor variable. **07/12:** motivo (4) × estado del proyecto (3) × actor (2) × Personal previo (2), 12 filas, 44/44 pares (§9) |
| `task_assignment` UPDATE | solo `reason` es editable | — | — | — | Degenerado a 1 dimensión (decisión en `DECISIONES_PAIRWISE_EP_BVA.md` §3) |

### 4.2 EP y BVA automatizados

| Tabla | Operación | EP (inválidas) | BVA | Resultado de la corrida |
|---|---|---|---|---|
| `app_user` | INSERT | USR-INS-008 (formato), 009 (duplicado), 010 (vacío), 011 (nombres en blanco), 012 (apellidos en blanco) | USR-INS-013 (7 < 8), USR-INS-014 (73 > 72 bytes). Límites válidos 254/100/8/72 dentro del Pairwise. | 7/7 PASS (EP/BVA), 5/7 PASS (Pairwise) |
| `app_user` | UPDATE | USR-UPD-005..008, USR-UPD-010 (seguridad) | USR-UPD-009 (254) | 10/10 PASS |
| `task_assignment` | INSERT | ASG-INS-007 (sin autorización), ASG-INS-002/008 (vacío/espacios normalizados) | ASG-INS-009 (1), 010 (499), 003 (500), 004 (501) | 8/8 PASS |
| `task_assignment` | UPDATE | ASG-UPD-001, 002, 005 | ASG-UPD-006 (1), 007 (499), 003 (500), 004 (501) | 7/7 PASS |

### 4.3 Uso de Esquemas del escenario (Scenario Outline)

La rúbrica pide varias entradas para un mismo comportamiento: 3 Happy Path en el proceso principal y datos Pairwise, EP y BVA en INSERT/UPDATE. En Gherkin eso se expresa con un **Esquema del escenario** y una tabla `Ejemplos`, no con escenarios copiados. Se revisaron los tres Features:
- los escenarios con los **mismos pasos**, que solo cambiaban en los datos, se unieron en esquemas;
- cuando las filas de un esquema vienen de técnicas distintas, cada técnica va en su propio bloque `Ejemplos` con el tag `@pairwise`, `@ep` o `@bva`, que playwright-bdd propaga a cada test.

| Esquema (archivo:línea) | Filas (códigos) | Bloques `Ejemplos` | Antes |
|---|---|---|---|
| Proceso principal (`proceso-principal.feature:9-25`) | PP-01..03 | 1 (Happy Path) | Ya era esquema; se añadieron tags |
| Crear usuario válido (`app-user-crud.feature:25-42`) | USR-INS-001..007 | 1 (Pairwise) | Ya era esquema |
| Dato inválido en la creación (`app-user-crud.feature:48-68`) | USR-INS-008, 010, 011, 012 / 013, 014 | 2 (`@ep` / `@bva`) | 6 escenarios separados |
| Editar perfil válido (`app-user-crud.feature:84-99`) | USR-UPD-001..004 | 1 (Pairwise) | Ya era esquema |
| Campo obligatorio vacío en edición (`app-user-crud.feature:125-136`) | USR-UPD-007, 008 | 1 (`@ep`) | 2 escenarios separados |
| Asignar Personal con motivo válido (`task-assignment-crud.feature:38-59`) | ASG-INS-001, 002, 003, 008 / 009, 010 | 2 (`@pairwise` / `@bva`) | Esquema de 4 filas + 2 escenarios |
| Actualizar el motivo con un valor válido (`task-assignment-crud.feature:86-107`) | ASG-UPD-001 / 006, 007, 003 | 2 (`@ep` / `@bva`) | 4 escenarios separados |
| Motivo vacío o en blanco se normaliza (`task-assignment-crud.feature:109-123`) | ASG-UPD-002, 005 | 1 (`@ep`) | 2 escenarios separados |

**Resultado:** las definiciones de escenario bajaron de 35 a 23 y los casos ejecutables siguen siendo 49, con los mismos códigos. No hizo falta ninguna Step Definition nueva: los placeholders sustituyen también el texto fuera de comillas, por ejemplo `intento crear un usuario con <campo> "<valor>"`.

**Quedan como escenarios simples, porque sus pasos o precondiciones difieren:**
- USR-INS-009, que necesita una cuenta previa;
- USR-UPD-005, USR-UPD-006, USR-UPD-009 y USR-UPD-010;
- ASG-INS-004 y ASG-UPD-004 (rechazo de 501, con aserciones de rechazo);
- ASG-INS-007, con otro actor;
- DELETE y SELECT (un único Happy Path cada uno, como pide la rúbrica).

### 4.4 Brechas y riesgos

| ID | Archivo:línea | Hallazgo | Impacto | Recomendación |
|---|---|---|---|---|
| PW-01 | `features/task-assignment-crud.feature:38-59` | **Resuelto el 07/12 (§9).** El "Pairwise" de INSERT varía **un solo factor** (motivo). Los demás factores del plan (`ANALISIS_Y_PLAN…` §24) están fijos o no son seleccionables en la UI. | Alto en los 30 puntos: un evaluador puede considerar que no hay Pairwise real en la 2.ª tabla | Modelar factores ejecutables desde la UI: actor (Jefe / Encargado autorizado), trabajador (Trabajador Uno / Dos), motivo (explícito / vacío / espacios / 500). Generar la matriz 2-way y verificarla con `verificar_pares.py`. |
| PW-02 | `task-assignment-crud.feature:28-35` | ASG-INS-005 (inactivo) y ASG-INS-006 (duplicado) del plan no se pueden ejecutar desde la UI: el `<select>` filtra a los trabajadores no elegibles. | Medio: está documentado como restricción | Mantener la justificación. Las reglas están cubiertas por tests de backend (`AssignmentPolicy`). En el informe figuran como **NO EJECUTADO (restricción UI)**. |
| PW-03 | `features/app-user-crud.feature` | BVA máx+1 de correo (255) y nombres/apellidos (101) no automatizados: el `maxlength` del input lo impide (`IMPLEMENTACION_ETAPA_3_APP_USER.md:239`) | Bajo/medio | Para `reason` sí se fuerza el desbordamiento (`AssignmentDialogPage.fillReason` quita `maxlength`). Se podría aplicar la misma técnica para demostrar el rechazo del backend. |
| PW-04 | `steps/app-user.steps.ts:233-244` | **Resuelto el 07/12 (§9).** "no se crea ningún usuario adicional" **no verifica nada** salvo en USR-INS-009: solo afirma si `ctx.createdUserEmail` existe | Medio: 6 escenarios EP/BVA tienen un `Then` vacío en la práctica | Registrar el correo intentado en el `When` y contar en la API que hay 0 coincidencias |
| PW-05 | `steps/app-user.steps.ts:263` | Falta un `await`: `(await request.get(...)).json()` devuelve una promesa, así que `createdUserId` nunca se asigna en esa rama | Bajo: no altera el veredicto | `await (await request.get(...)).json()` |
| PW-06 | `steps/app-user.steps.ts:290, 304, 315` | Las precondiciones ignoran el correo del Gherkin (`"original@test.local"`, `"otro@test.local"`) y usan correos únicos | Bajo: aislamiento correcto, pero la lectura del Gherkin engaña | Documentar en el Gherkin que se usan correos únicos derivados |
| PW-09 | `steps/app-user.steps.ts` (antes líneas 343, 491 y 498) | Al unir USR-UPD-007/008 en un esquema quedaron 3 pasos sin uso: "existe un usuario de prueba con apellidos…" y "el detalle sigue mostrando nombres/apellidos {string}". | **Resuelto en `6859193`:** eliminados | — |
| PW-07 | `steps/task-assignment.steps.ts` (antes línea 288) | El paso "intento asignar al trabajador disponible…" estaba definido pero ningún Feature lo usaba. | **Resuelto en `6859193`:** eliminado | — |
| PW-08 | `steps/app-user.steps.ts:142` y `pages/LoginPage.ts:24-29` | **Resuelto el 07/12 (§9).** **Flakiness detectada en las tres corridas.** En la vigente (22:56) y en la intermedia (22:42) fallaron USR-INS-001 y USR-INS-006, porque tras "Salir" el login del usuario nuevo se queda en `/login` (carrera de render). En la previa (22:09) fallaron USR-INS-005, por `resp.json()` → "No data found for resource" (cuerpo descartado), y USR-INS-006, por el login. Al repetir por separado las filas fallidas 3 veces se obtuvo 6/6 PASS (22:59) y 5/6 en cada una de las otras dos corridas. Los fallos parecen depender del contexto de la corrida completa; la causa raíz no se investigó. | Medio: con `retries: 1` en CI quedaría como *flaky* | Leer el cuerpo antes de la navegación (`await resp.body()` dentro del `Promise.all`) y, en `LoginPage.login`, esperar el formulario y validar con `toHaveValue(email)` antes del clic |

---

## 5. R5 — DELETE y SELECT, solo Happy Path (6 puntos)

| Código | Feature:línea | Tipo | Resultado |
|---|---|---|---|
| USR-DEL-001 | `app-user-crud.feature:191` | Happy Path (desactivación lógica + confirmación en diálogo) | PASS |
| USR-SEL-LIST-001 | `app-user-crud.feature:208` | Happy Path | PASS |
| USR-SEL-DETAIL-001 | `app-user-crud.feature:218` | Happy Path | PASS |
| ASG-DEL-001 | `task-assignment-crud.feature:181` | Happy Path (revocación + no reaparece tras recargar) | PASS |
| ASG-SEL-LIST-001 | `task-assignment-crud.feature:198` | Happy Path | PASS |
| ASG-SEL-DETAIL-001 | `task-assignment-crud.feature:207` | Happy Path | PASS |

Todos llevan `@happy-path` y ninguno mezcla casos negativos, conforme a la regla "Para Delete y Select solo Happy Path".

---

## 6. R1 — Documento (20 puntos) y coherencia documental

| Hallazgo | Estado tras la Etapa 6 |
|---|---|
| `IMPLEMENTACION_ETAPA_4_TASK_ASSIGNMENT.md` decía "ejecución bloqueada" | Se añadió una adenda con la ejecución real (18/18 PASS en la corrida del 05/12 22:09) |
| `IMPLEMENTACION_ETAPA_2…` decía tener report-html, screenshot y trace; solo existía `.last-run.json` | Adenda. Ahora existen `evidencias/proceso-principal/PP-0{1,2,3}.png` y el reporte HTML en `evidencias/playwright/report-html/`. |
| `IMPLEMENTACION_ETAPA_3…` y `evidencias/app-user/README.md` citaban `traces/` y "12/12 pares UPDATE" sin artefacto | Adenda. El 12/12 queda demostrado en `evidencias/pairwise/verificacion-pares_2026-12-05.txt`. No existe carpeta `traces/`. |
| `evidencias/bdd-ui-run.log` / `bdd-ui-full.log` truncados (33/49 y 19/49), sin veredictos | Se conservan como históricos. No se usan como evidencia de resultado. |
| Ejecución fallida previa guardada en `frontend/docs/GCS-1RA-INSTANCIA/evidencias/task-assignment/` (ruta relativa equivocada) | Se conserva sin modificar como histórico y se cita en el reporte. Recomendación: moverla a `docs/…/evidencias/task-assignment/historico/`. |
| Falta `REPORTE_INTEGRACION_REGRESION_CI.md` (salida de la Etapa 5) | Creado con la ejecución local; CI = **PENDIENTE** |
| La numeración del plan (`ANALISIS_Y_PLAN…` §21-26) difiere de la implementada (p. ej. USR-INS-003 del plan = correo inválido; en la implementación = Pairwise #3) | Los informes usan **solo los códigos implementados** en los `.feature`. El plan se conserva como documento original. |

---

## 7. Seguridad y datos sensibles (transversal)

| ID | Archivo:línea | Hallazgo | Recomendación |
|---|---|---|---|
| SEC-01 | `.github/workflows/ec4-quality.yml` (jobs `backend` y `e2e`) | La contraseña de los usuarios semilla de prueba, la contraseña del rol de BD de CI y el secreto JWT de pruebas están escritos en claro en el YAML | Moverlos a *GitHub Secrets* (`secrets.E2E_CHIEF_PASSWORD`, etc.) |
| SEC-02 | `support/environment.ts`, `fixtures/helpers.ts:3`, `IMPLEMENTACION_ETAPA_2…:103`, `IMPLEMENTACION_ETAPA_4…:262` | Contraseñas de prueba por defecto en el código y en la documentación | Quitar los valores por defecto y exigir variables de entorno |
| SEC-03 | Evidencias de esta etapa | En la corrida previa, los `trace.zip` de los 2 tests fallidos contenían la contraseña escrita en el formulario de login | Se retiraron de `evidencias/` antes de documentar. La corrida vigente se hizo con `trace: 'off'`, así que no genera trazas. |
| SEC-04 | `frontend/docs/GCS-1RA-INSTANCIA/evidencias/task-assignment/playwright-report/**/trace.zip` (8 archivos **versionados** en `8ceee4b`) | Los 8 contienen la contraseña de prueba del Jefe tecleada en el login, igual que 3 archivos de `.playwright-artifacts-8/traces/` | **Retirados en el commit `6859193`** a pedido del equipo: los 8 `trace.zip` y `.playwright-artifacts-8/` (84 archivos). Siguen en el historial de `8ceee4b`: si el repositorio es público, purgarlos del historial y rotar la contraseña si se reutiliza fuera de pruebas. |

---

## 8. Plan de acción recomendado, priorizado por puntos de la rúbrica

1. ✔ (07/12) **PW-01 (R4, 30 pts):** rediseñar el Pairwise de `task_assignment` INSERT con ≥2 factores ejecutables desde la UI y verificarlo con el script.
2. **Push de `6859193`** (hecho el commit, pendiente el push), para que los enlaces del Anexo 9 y el run de GitHub Actions estén disponibles.
3. ✔ (07/12) **PW-08 (R4):** corregir las dos fuentes de flakiness (lectura de la respuesta y `LoginPage.login`) y repetir con `--repeat-each=5`.
4. ✔ (07/12) **PW-04 (R4):** hacer que "no se crea ningún usuario adicional" verifique en todos los escenarios.
5. ✔ (07/12) **PP-OBS-1 (R3, 20 pts):** que las 3 filas de `Ejemplos` alimenten de verdad los datos.
6. **POM-01..04 (R2, 10 pts):** mover los locators de los Steps a Pages.
7. **SEC-01:** secretos del workflow.
8. **POM-07/08:** separar los specs legacy e ignorar `.features-gen/`.

Si se aplica cualquiera de estos cambios, hay que volver a ejecutar la suite completa y actualizar SHA, fecha y evidencias en los informes. Los informes actuales describen el commit `6859193`: `8ceee4b` más los `.feature` reestructurados en esquemas y la eliminación de 4 Step Definitions sin uso, sin otros cambios de código.

---

## 9. Actualización del 07/12/2026: correcciones de los puntos 1, 3, 4 y 5 del plan

Cambios solo en el código de pruebas (`frontend/e2e/**`, specs regenerados y `verificar_pares.py`). No se tocó código de la aplicación. Los cambios están en el commit **`db597f3`** (07/12/2026 08:21), sobre el que se hizo la corrida oficial de evidencias (§9.2). Las líneas `archivo:línea` de esta sección corresponden a `db597f3`.

| Hallazgo | Corrección | Dónde |
|---|---|---|
| PW-01 | `@ASG-INS-001` pasa a 4 factores ejecutables desde la UI: **motivo** {explícito, vacío, espacios, 500} × **estado del proyecto** {Planificado, En ejecución, En pausa} × **actor** {Jefe, Encargado no-Jefe del proyecto} × **Personal previo** {ninguno, otro}. 12 filas Pairwise (ASG-INS-001, 002, 003, 008 y las nuevas 011..018) + 2 filas BVA (009, 010). La precondición se arma por API (proyecto, Encargado y transiciones de estado) y la acción se hace por la UI con el actor de la fila. Un `Then` nuevo comprueba que el Personal previo se conserva, en la UI y en la API. | `features/task-assignment-crud.feature:21-70`; `steps/task-assignment.steps.ts:296, 303, 379` |
| PW-04 | El `When` registra el correo intentado y el total de usuarios antes del intento; el `Then` exige el mismo total después y 0 coincidencias del correo (1 si era la precondición de duplicado). | `steps/app-user.steps.ts:262` |
| PW-08 | `LoginPage.login` comprueba los valores tecleados y reintenta el envío completo si el formulario se recreó tras "Salir" (`toPass`); `logout` espera a que la red quede inactiva. El alta lee el cuerpo de la respuesta en cuanto llega, con respaldo en la API. | `pages/LoginPage.ts:31`; `steps/app-user.steps.ts` (paso «creo un usuario con correo…») |
| PW-08b (nuevo) | ASG-UPD-001 fallaba de forma esporádica: `assignedAt` difería en 1 ms. El backend responde al POST con `Instant.now()` (nanosegundos) y PostgreSQL lo guarda redondeado a microsegundos. El valor «previo» ahora se lee de lo persistido (GET) y no de la respuesta del POST. La diferencia del backend no afecta a la UI y no se modificó. | `steps/task-assignment.steps.ts:180` |
| PP-OBS-1 / PP-OBS-3 | Cada fila de `Ejemplos` aporta sus datos: nombres (más un sufijo único para poder re-ejecutar), presupuesto y duración del proyecto, horas, presupuesto y prioridad de la tarea (Alta / Media / Baja). Se eliminó `buildProcessData`. | `features/proceso-principal.feature`; `steps/main-process.steps.ts:27, 66`; `data/process/process-data.ts` |

### 9.1 Verificación previa al commit (local, 07/12/2026)

| Comando | Resultado |
|---|---|
| `python3 -I docs/GCS-1RA-INSTANCIA/evidencias/pairwise/verificar_pares.py frontend/e2e/features` | USR-INS 30/30, USR-UPD 12/12, **ASG-INS 44/44** pares |
| `npx bddgen export --unused-steps` | 0 Step Definitions sin uso (97 en total) |
| `npx playwright test --project=bdd` | **57/57 PASS**: 1 smoke + 3 proceso principal + 27 `app_user` + 26 `task_assignment` |
| `npx playwright test --project=bdd --repeat-each=5 --grep "USR-INS-001\|USR-INS-006\|ASG-UPD-001\|ASG-INS-001"` | **125/125 PASS** |
| `npx playwright test --project=e2e` | 25/25 PASS |

### 9.2 Corrida oficial sobre `db597f3`

Local, 07/12/2026 08:23–08:25 (-04:00), árbol limpio: **82/82** (57 BDD + 25 e2e), 0 flaky; repetición ×5 08:25–08:29: **125/125**; pares 30/30, 12/12 y 44/44. Detalle, comandos y evidencias en `REPORTE_INTEGRACION_REGRESION_CI.md` §2 y `evidencias/README.md` (EJE-01..03, PAR-01, PW-01..06, EST-10, EST-11). La corrida anterior sobre `6859193` está archivada en `evidencias/ejecucion/corrida-6859193-2256/`.

Cifras nuevas para los informes: 57 casos BDD (antes 49), 47 casos INSERT/UPDATE en R4, 16 de ellos de `task_assignment` INSERT (antes 8), 23 definiciones de escenario (sin cambio) y 97 Step Definitions (antes 94).
