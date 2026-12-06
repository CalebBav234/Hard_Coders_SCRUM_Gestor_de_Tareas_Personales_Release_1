# BASELINE Y CIERRE DE ETAPA 0

**Gestion de Calidad — 1ra Instancia**
**Behavior-Driven Development + UI-Based Testing + Page Object Model**

**Proyecto:** Gestor de Tareas Personales — Release 1  
**Repositorio:** https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1  
**Rama objetivo:** `Refactor-E2`  
**Fecha de auditoría:** 05/12/2026  
**Idioma:** Espanol  
**Estado:** Etapa 0 completada (auditoría, línea base, cierre de alcance). Sin implementación de arquitectura BDD/POM ni cambios de funcionalidad de negocio.

---

## 1. Portada y metadatos de auditoría

| Campo | Valor |
|---|---|
| Proyecto | Gestor de Tareas Personales — Release 1 |
| Entregable | Gestion de Calidad — 1ra Instancia (GCS) — Etapa 0 |
| Tema | Auditoria, linea base y cierre de alcance |
| Repositorio | https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1 |
| Rama objetivo | `Refactor-E2` |
| Fecha limite academica | 09/12/2026 |
| Integrantes | Integrante 1, Integrante 2, Integrante 3 |
| Docente | M. Sc. Ing. Joel Reynaldo Alánez Durán |
| Archivo nuevo creado | `docs/GCS-1RA-INSTANCIA/BASELINE_Y_CIERRE_ETAPA_0.md` (este documento) |

**Etiquetas de estado:**
- `VERIFICADO`: confirmado contra código, configuración, migraciones o ejecución real en esta etapa.
- `NO EXISTE`: ausente en el repositorio actual.
- `PARCIAL`: implementación incompleta (falta endpoint, UI, permiso o configuración).
- `HISTÓRICO`: valor de plan/documento previo, no representa medición nueva.
- `BLOQUEADA`: no se pudo ejecutar por falta de entorno o condición faltante.

---

## 2. Estado de Git (registro obligatorio, solo lectura)

Ejecutado el 05/12/2026. Ningún comando destructivo (`git reset --hard`, `git clean -fd`, `git stash`, `git checkout -- .`, rebase, merge automático, force-push) se ejecutó. No se hicieron commits ni pushes en esta etapa.

| Concepto | Valor observado | Estado |
|---|---|---|
| Rama actual | `Refactor-E2` | `VERIFICADO` |
| HEAD completo (local) | `35b606a4b03c76731eb1c9bd52dece995e29a072` | `VERIFICADO` |
| Asunto del HEAD | `docs: se aniadio el documento/plan para el entregable del examen final` | `VERIFICADO` |
| Estado de trabajo | `## Refactor-E2...origin/Refactor-E2`, sin cambios sin commit | `VERIFICADO` (working tree limpio) |
| Sincronizado con origin | Sí (`origin/Refactor-E2`) | `VERIFICADO` |
| Remote | `https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1.git` (fetch/push) | `VERIFICADO` |

**Diferencia respecto al plan:** el plan de implementación (`docs/GCS-1RA-INSTANCIA/ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md`) referencia SHA `0938f726dc1cbffb4cfea38037029d496b47f623`. El HEAD actual es `35b606a4b03c76731eb1c9bd52dece995e29a072` porque el documento de plan fue incluido en un commit posterior. Ese commit es exclusivamente de documentación y no modifica código de producto, pruebas, configuración, migraciones, workflows ni base de datos.

Últimos 8 commits:
| SHA | Asunto |
|---|---|
| `35b606a` | docs: se aniadio el documento/plan para el entregable del examen final |
| `0938f72` | test |
| `66d145e` | test(ec4): Pruebas manuales sobre refactor de una barra de busqueda extra |
| `d63b422` | docs(ec4): capturas 07_* rehechas y cifras frontend (377 pruebas) actualizadas |
| `bfbcfef` | fix(proyectos): el buscador de encargado no deja la selección anterior pegada |
| `ac17931` | docs(ec4): evidencias de duración en días y buscador de encargado; cifras frontend actualizadas |
| `77f6c25` | feat(proyectos): duración en días y buscador de encargado |
| `057faef` | chore(sonar): quitar token versionado; el escaneo lo recibe por SONAR_TOKEN |

---

## 3. Inventario de archivos auditados

| Categoría | Archivos / directorios | Estado |
|---|---|---|
| Plan GCS 1ra Instancia | `docs/GCS-1RA-INSTANCIA/ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md` | `VERIFICADO` (leído íntegro) |
| Documentación general | `README.md`, `TESTING_GUIDE.md`, `docs/estructura-proyecto.md` | `VERIFICADO` |
| Documentación EC4 (histórica) | `docs/EC4/ANALISIS_Y_PLAN_IMPLEMENTACION_EC4.md`, `BASE_DOCUMENTAL_EC4.md`, `BASELINE_EC4.md`, `CI_EC4.md`, `TESTING_GUIDE_EC4.md`, `IMPLEMENTACION_EC4_BITACORA.md`, `INFORME_FINAL_EC4.md`, `REPORTE_REGRESION_EC4.md` | `VERIFICADO` (contexto histórico, fechas de EC4: 02/12/2026) |
| Backend POM | `backend/pom.xml` | `VERIFICADO` |
| Backend controlador usuarios | `backend/src/main/java/.../adapter/in/web/user/UserController.java` | `VERIFICADO` |
| Backend controlador jerarquía/asignaciones | `backend/src/main/java/.../adapter/in/web/task/HierarchyController.java` | `VERIFICADO` |
| Backend BDD features | `backend/src/test/resources/features/ec4/{proceso-principal,app-user-crud,task-assignment-crud}.feature` | `VERIFICADO` (in English, API+DB, NO UI Based) |
| Backend BDD steps | `backend/src/test/java/.../bdd/steps/{UserCrudSteps,AssignmentCrudSteps,PrincipalProcessSteps}.java` | `VERIFICADO` |
| Backend BDD hooks/runner | `backend/src/test/java/.../bdd/hooks/Hooks.java`, `CucumberIntegrationTest.java` | `VERIFICADO` |
| Backend integración | `backend/src/test/java/.../integration/PostgresIntegrationTest.java` | `VERIFICADO` |
| Base de datos | `database/migrations/V001__initial_schema.sql`, `V004__project_management_model.sql`, `V006__task_assignment_reason.sql` | `VERIFICADO` |
| Frontend package | `frontend/package.json`, `package-lock.json` | `VERIFICADO` |
| Frontend Playwright config | `frontend/playwright.config.ts` | `VERIFICADO` |
| Frontend Vitest config | `frontend/vitest.config.ts` | `VERIFICADO` |
| Frontend rutas | `frontend/src/app/app.routes.ts` | `VERIFICADO` |
| Frontend servicio usuario | `frontend/src/app/core/services/user.service.ts` | `VERIFICADO` |
| Frontend modelo usuario | `frontend/src/app/core/models/user.ts` | `VERIFICADO` |
| Frontend E2E specs | `frontend/e2e/{auth,users,user-create,user-crud,tasks/main-flow,task-assignment,validations}.spec.ts`, `fixtures/helpers.ts` | `VERIFICADO` (imperativo, NO BDD/POM) |
| CI workflow | `.github/workflows/ec4-quality.yml` | `VERIFICADO` (sin run real en GitHub) |
| Archivos generados existentes | `backend/target/`, `frontend/node_modules/`, `frontend/playwright-report/index.html` (protegido, no sobrescribir) | `VERIFICADO` |

---

## 4. Versiones exactas verificadas

| Componente | Versión observada | Versión declarada | Fuente | Estado |
|---|---|---|---|---|
| Java (JDK runtime) | 24.0.2 | 21 | `java -version`, `backend/pom.xml` | `DISCREPANCIA` (runtime 24 vs pom 21) |
| Maven | 3.9.16 | 3.9+ | `mvn -version`, `backend/pom.xml` | `VERIFICADO` |
| Node.js | v24.15.0 | >= 24.15 o >= 22.22.3 | `node --version`, README | `VERIFICADO` |
| npm | 11.12.1 | 9+ | `npm --version` | `VERIFICADO` |
| Docker | 28.4.0 | — | `docker --version` | `VERIFICADO` |
| PostgreSQL (contenedor) | 18.6 | 18 | `Database version: 18.6` en logs de prueba | `VERIFICADO` |
| Spring Boot | 4.1.0 | 4.1.0 | `backend/pom.xml` | `VERIFICADO` |
| Angular | 22.1.0 | 22.x | `frontend/package.json` | `VERIFICADO` |
| TypeScript | ~6.0.2 | 6.x | `frontend/package.json` | `VERIFICADO` |
| Vitest | 4.0.8 | 4.x | `frontend/package.json` | `VERIFICADO` |
| @vitest/coverage-v8 | 4.1.12 | — | `frontend/package.json` | `VERIFICADO` |
| @playwright/test | 1.58.2 | 1.58.x | `frontend/package.json` | `VERIFICADO` |
| Cucumber-JVM | 7.18.0 | — | `backend/pom.xml` | `VERIFICADO` (solo backend, NO frontend) |
| JaCoCo | 0.8.15 | — | `backend/pom.xml` | `VERIFICADO` |
| Navegador Playwright | Chromium (configurado) | — | `frontend/playwright.config.ts` | `VERIFICADO` |

**Nota crítica:** el runtime de Java es 24.0.2, mientras `backend/pom.xml` declara `java.version 21`. Las pruebas de backend se ejecutaron correctamente con Java 24, pero esta discrepancia debe documentarse y considerarse al configurar CI (el workflow usa `java-version: '21'`).

---

## 5. Arquitectura actual resumida

### Backend (arquitectura hexagonal, Java 21 / Spring Boot 4.1.0)

Capas:
- `adapter/in/web`: controladores REST (`UserController`, `HierarchyController`, `TaskController`, `ProjectController`, `ProgressController`, `AuthController`).
- `adapter/out/persistence`: adaptadores JPA y repositorios Spring Data.
- `domain/model`: entidades (`TaskAssignment`, `UserAccount`, `Project`, `Stage`, `Activity`, `Task`, `Subtask`).
- `domain/port`: puertos de salida (`UserDirectory`, `UserWriter`, `AssignmentRepository`, etc.).
- `domain/policy`: reglas de negocio (`AssignmentPolicy`, `ProjectAccessPolicy`, `WbsHierarchyPolicy`, `DelegationPolicy`, etc.).
- `application/usecase`, `application/port/in`, `application/command`, `application/result`: casos de uso, comandos y resultados.
- `configuration`: `UseCaseConfiguration`, `TransactionalUseCases`.

Configuración clave: `spring.jpa.hibernate.ddl-auto: validate` (no modifica esquema), backend en puerto 8081, base `gestor_tareas` (dev) y `gestor_tareas_test` (pruebas).

### Frontend (SPA Angular 22, TypeScript 6)

- `src/app/core/`: autenticación, modelos, servicios compartidos (`UserService` en `core/services/user.service.ts`).
- `src/app/features/`: `auth/`, `projects/`, `tasks/`, `users/` (`user-form`, `user-list`, `user-detail`, `user-edit`).
- `src/app/app.routes.ts`: rutas protegidas por `authGuard` y `chiefGuard`.
- Rutas de usuarios: `/users/new` (UserForm, chiefGuard), `/users` (UserList, chiefGuard), `/users/:userId` (UserDetail, chiefGuard), `/users/:userId/edit` (UserEdit, chiefGuard).
- Diálogo de asignaciones: `frontend/src/app/features/tasks/assignment-dialog/`.

### Base de datos (PostgreSQL 18, esquema `task_manager`)

Migraciones aplicadas: V001 a V006. Tablas relevantes verificadas en `gestor_tareas_test`:
- `app_user`: `user_id` PK identity, `email` varchar(254) UK + check `email = lower(btrim(email)) AND email LIKE '_%@_%'`, `password_hash` varchar(255), `given_names`/`family_names` varchar(100) check `char_length(btrim(...)) >= 1`, `is_chief` (default false), `is_active` (default true), `created_at`, `updated_at`.
- `task_assignment`: PK compuesta `(task_id, worker_user_id)`, `assigned_at` (default now), `assigned_by_user_id`, `reason` varchar(500) nullable + check `reason IS NULL OR length(btrim(reason)) >= 1`. FKs: `task_id → task.task_id` (ON DELETE CASCADE), `worker_user_id → app_user.user_id` (ON DELETE RESTRICT), `assigned_by_user_id → app_user.user_id` (ON DELETE RESTRICT).
- Proceso principal: `project → stage → activity → task → subtask`.

### Datos de prueba existentes en `gestor_tareas_test`

| Tabla | Filas | Muestra |
|---|---|---|
| `app_user` | 2 | `chief.ec4.1796220185856@gestor.local` (chief, active), `worker.*@gestor.local` (active) |
| `task_assignment` | 0 | — |

---

## 6. Tabla de suficiencia CRUD (DB / API / UI)

**Conclusión:** Ambas tablas (`app_user` y `task_assignment`) tienen CRUD completo verificado en los tres niveles. Se cumple la **condición A** de la sección 6.3 del plan (reutilizar tablas existentes, no implementar funcionalidad nueva). **No se activa la implementación condicional de CRUD.**

### `app_user`

| Operación | DB (modelo/constraints) | Backend/API (endpoint) | Frontend/UI (ruta/componente) | Estado |
|---|---|---|---|---|
| CREATE | `app_user` con UK email, check formato, check nombres ≥1 | `POST /api/users` (UserController:26, 201) | `/users/new` → `UserForm` (chiefGuard) | `COMPLETO` |
| READ listado | `SELECT` sobre `app_user` | `GET /api/users` (UserController:38, 200) | `/users` → `UserList` (chiefGuard) | `COMPLETO` |
| READ individual | `SELECT` por `user_id` | `GET /api/users/{userId}` (UserController:46, 200) | `/users/:userId` → `UserDetail` (chiefGuard) | `COMPLETO` |
| UPDATE | `UPDATE` `given_names`, `family_names`, `email` | `PUT /api/users/{userId}` (UserController:53, 200, sin mass assignment) | `/users/:userId/edit` → `UserEdit` (chiefGuard) | `COMPLETO` |
| DELETE | `UPDATE is_active = false` (desactivación lógica, fila preservada) | `DELETE /api/users/{userId}` (UserController:64, 200) | Botón "Desactivar" + diálogo de confirmación (UserList) | `COMPLETO` (lógico) |

**Validaciones reales verificadas en código y DB:**
- `email`: obligatorio, único, normalizado lowercase (check DB), máximo 254 (varchar), patrón `_\%@_\%`.
- `given_names` / `family_names`: obligatorios (check DB ≥1), máximo 100 (varchar), `strip()` en controlador.
- `password`: entre 8 y 200 caracteres (según `user-create.spec.ts:77`).
- Respuesta nunca expone `password_hash`, `password` ni `token` (`UserResponse` excluye estos campos).
- Autorización: `chiefGuard` en rutas + `requireChief` en casos de uso backend.
- DELETE semántica: **desactivación lógica** (`is_active = false`), fila preservada, NO eliminación física (rol `gestor_tareas_app` sin permiso `DELETE` en `app_user` + FKs ON DELETE RESTRICT).

### `task_assignment`

| Operación | DB (modelo/constraints) | Backend/API (endpoint) | Frontend/UI (componente) | Estado |
|---|---|---|---|---|
| CREATE | PK compuesta `(task_id, worker_user_id)`, `reason` varchar(500) | `POST /api/tasks/{taskId}/assignments` (HierarchyController:161, 200) | `AssignmentDialog` → botón "Asignar" | `COMPLETO` |
| READ listado | `SELECT` por `task_id` | `GET /api/tasks/{taskId}/assignments` (HierarchyController:191, 200) | `AssignmentDialog` → listado | `COMPLETO` |
| READ individual | `SELECT` por clave compuesta | `GET /api/tasks/{taskId}/assignments/{workerUserId}` (HierarchyController:176, 200) | `AssignmentDialog` → detalle | `COMPLETO` |
| UPDATE | `UPDATE` solo `reason` (campos inmutables preservados) | `PUT /api/tasks/{taskId}/assignments/{workerUserId}` (HierarchyController:182, 200) | `AssignmentDialog` → "Editar motivo" | `COMPLETO` (solo `reason`) |
| DELETE | `DELETE` por clave compuesta | `DELETE /api/tasks/{taskId}/assignments/{workerUserId}` (HierarchyController:170, 204) | `AssignmentDialog` → "Retirar" + confirmación | `COMPLETO` |

**Validaciones reales verificadas en código y DB:**
- PK compuesta `(task_id, worker_user_id)`, no duplicidad.
- `reason`: varchar 500, nullable, valor predeterminado `"Asignación de Personal"` (DEFAULT_REASON), normalización trim, vacío/nulo/solo-blancos → default, check `reason IS NULL OR length(btrim(reason)) >= 1`.
- Trabajador debe existir y `is_active = true`.
- No autoasignación (`AssignmentPolicy.requireNotSelf`).
- Solo Jefe o Encargado del proyecto (`AssignmentPolicy.requireCanAssign`).
- Proyecto abierto (`WbsHierarchyPolicy.requireOpen`).
- UPDATE modifica únicamente `reason`; inmutables: `task_id`, `worker_user_id`, `assigned_at`, `assigned_by_user_id`.

---

## 7. Gaps reales relevantes para GCS 1ra Instancia

| Área | Gap | Impacto | Archivos / evidencia |
|---|---|---|---|
| Automatización UI Based | No existen archivos `.feature`, ni Step Definitions, ni Page Objects en `frontend/e2e/` para pruebas UI Based. | Crítico: es el objeto del entregable GCS. | `frontend/e2e/` contiene solo specs imperativos |
| Runner BDD frontend | No hay `playwright-bdd` ni `@cucumber/cucumber` instalado en `frontend/package.json`. | Crítico: se requiere evaluar e instalar en Etapa 1. | `frontend/package.json` (solo `@playwright/test`) |
| Proceso principal UI | Solo existe `PP-01` en backend (API+DB, Cucumber-JVM) y `main-flow.spec.ts` imperativo (UI, no BDD/POM). | Alto: se requieren 3 Happy Path en UI con BDD+POM. | `backend/src/test/resources/features/ec4/proceso-principal.feature`, `frontend/e2e/tasks/main-flow.spec.ts` |
| Datos Pairwise/EP/BVA | No hay matrices disenadas para INSERT/UPDATE de `app_user` ni `task_assignment`. | Alto: requerido por rúbrica (30 puntos). | — |
| Evidencias UI | No hay capturas ni reportes de ejecución BDD UI. | Medio: requerido por rúbrica (evidencia de cada escenario). | — |
| CI para BDD UI | `.github/workflows/ec4-quality.yml` existe pero cubre backend/frontend/E2E existente; no se confirma ejecución real de GitHub Actions. | Medio: extender para ejecutar BDD UI + POM. | `.github/workflows/ec4-quality.yml` |
| Vitest config | Incluye `e2e/` spec files que fallan bajo Vitest (Playwright `test.describe` incompatible). | Medio: causa fallos falsos y bloquea generación de cobertura frontend. | `frontend/vitest.config.ts` (sin `include`/`exclude`) |
| Java versión | Runtime 24.0.2 vs pom declarado 21. | Bajo: considerar en CI y documentar. | `backend/pom.xml`, `java -version` |

**Decisión de alcance:** Ambos CRUD (`app_user`, `task_assignment`) están completos en backend y UI. **No se implementa funcionalidad de negocio nueva.** El trabajo se concentra en la capa de automatización UI Based (BDD + Gherkin + POM) sobre el frontend existente.

---

## 8. Estado de pruebas existentes (separado por tipo)

### 8.1 Backend — pruebas unitarias + integración + Cucumber BDD (API/DB, NO UI Based)

Ejecutado: `cd backend && mvn -B -o test` (offline, contra `gestor_tareas_test`, PostgreSQL 18.6).

| Métrica | Valor | Fuente |
|---|---|---|
| Pruebas totales | 369 | `backend/target/surefire-reports/*.txt` |
| Fallos | 0 | surefire-reports |
| Errores | 0 | surefire-reports |
| Saltados | 0 | surefire-reports |
| CucumberIntegrationTest | 1 suite, pasada (28.76s) | `CucumberIntegrationTest.txt` |
| Escenarios BDD backend | 19 (1 PP + 9 USR + 9 ASG) | `features/ec4/*.feature` |
| Lenguaje Gherkin backend | `# language: en` | archivos `.feature` |

**Distinción crítica:** Los `.feature` de `backend/src/test/resources/features/ec4/` son pruebas BDD de **integración API/DB** del backend. **No son pruebas UI Based.** No interactúan con el navegador.

### 8.2 Frontend — pruebas unitarias (Vitest)

Ejecutado: `cd frontend && npx vitest run --coverage`.

| Métrica | Valor | Estado |
|---|---|---|
| Pruebas unitarias pasadas | 377 | `VERIFICADO` |
| Fallos unitarios | 0 | `VERIFICADO` |
| Archivos de prueba | 24 | `VERIFICADO` |
| "Fallos" reportados | 6 (specs de E2E) | `BLOQUEADA` (Vitest incluye `e2e/` erróneamente; no son pruebas unitarias) |
| Cobertura Vitest | NO generada | `BLOQUEADA` (salida con código no-cero por los 6 specs E2E) |

**Nota:** Los 6 specs de E2E (`user-create.spec.ts`, `user-crud.spec.ts`, `main-flow.spec.ts`, `task-assignment.spec.ts`, `validations.spec.ts`, `auth.spec.ts`) se ejecutan con Playwright, no con Vitest. Vitest los incluye por su patrón de archivo `*.spec.ts` y fallan porque usan `test.describe` de Playwright. Esto es un **problema de configuración preexistente** en `frontend/vitest.config.ts` (falta `include`/`exclude` para `src/`). No se modifica en esta etapa (regla de no tocar configuración).

### 8.3 Frontend — pruebas E2E (Playwright, imperativo, NO BDD/POM)

No ejecutadas en esta etapa (requieren backend + frontend levantados + navegador). Archivos existentes:

| Spec | Pruebas | Tipo | BDD/Gherkin | POM |
|---|---|---|---|---|
| `auth/auth.spec.ts` | 6 | UI imperativo | No | No |
| `users/user-create.spec.ts` | 4 | UI + API | No | No |
| `users/user-crud.spec.ts` | 8 | UI + API | No | No |
| `tasks/main-flow.spec.ts` | 1 | UI + API (proceso principal) | No | No |
| `tasks/task-assignment.spec.ts` | 3 | UI + API | No | No |
| `tasks/validations.spec.ts` | 3 | UI + API | No | No |
| **Total** | **25** | | | |

**Nota:** Las pruebas E2E existentes mezclan preparación de datos vía API con interacción UI. No hay separación Features / Steps / Pages. No hay Gherkin localizado (`# language: es`).

### 8.4 Backend — cobertura JaCoCo (línea base fresca)

Ejecutado: `cd backend && mvn -B -o jacoco:report`.

| Métrica | Cubiertas | Total | Porcentaje | Umbral | Estado |
|---|---:|---:|---:|---:|---|
| LINE | 2820 | 2964 | **95.14 %** | ≥ 85 % | `VERIFICADO` ✓ |
| BRANCH | 642 | 753 | **85.26 %** | ≥ 85 % | `VERIFICADO` ✓ |
| INSTRUCTION | 13790 | 14862 | 92.79 % | informativo | `VERIFICADO` |
| METHOD | 955 | 1030 | 92.72 % | informativo | `VERIFICADO` |

Reportes: `backend/target/site/jacoco/jacoco.csv`, `jacoco.xml`, `index.html`.

### 8.5 Frontend — cobertura Vitest

**BLOQUEADA:** No se generó `frontend/coverage/` porque Vitest salió con código no-cero (los 6 specs de E2E incluidos erróneamente fallan). No se copian valores históricos como si fueran actuales. Se requiere resolver la configuración de Vitest (excluir `e2e/`) en una etapa posterior para medir cobertura frontend fresca.

---

## 9. Estado de GitHub Actions

| Concepto | Valor | Estado |
|---|---|---|
| Workflow existente | `.github/workflows/ec4-quality.yml` | `VERIFICADO` |
| Jobs | `backend`, `frontend`, `e2e`, `quality-gate` | `VERIFICADO` |
| Run real en GitHub | NO confirmado | `NO EXISTE` (workflow definido, no disparado en esta sesión) |
| Base de pruebas CI | `gestor_tareas_test` (nunca `gestor_tareas`/producción) | `VERIFICADO` (en workflow) |
| Migraciones CI | V001–V006 aplicadas en `gestor_tareas_test` | `VERIFICADO` (en workflow) |
| Playwright CI | Chromium, contra stack real (Postgres + Backend + Frontend) | `VERIFICADO` (en workflow) |
| Quality gates CI | JaCoCo ≥85 %, Vitest ≥85 %, todos los jobs deben pasar | `VERIFICADO` (en workflow) |

**Nota:** No se afirma CI aprobado sin una ejecución real de GitHub Actions. El workflow está definido y validado sintácticamente, pero no hay run real verificable en esta rama.

---

## 10. Confirmación de suficiencia CRUD (condición A)

Se confirma que **no se necesita implementar CRUD nuevo**:

- `app_user`: CREATE, READ listado, READ individual, UPDATE, DELETE (desactivación lógica) completos en DB + API + UI.
- `task_assignment`: CREATE, READ listado, READ individual, UPDATE (solo `reason`), DELETE (revocación) completos en DB + API + UI.
- Ambas tablas están fuera del proceso principal (Proyecto → Etapa → Actividad → Tarea → Subtarea).
- No se crean tablas nuevas ni migraciones de negocio.
- No se agregan funcionalidades de negocio ajenas al sistema existente.

**Evidencia en contra:** Ninguna. Todas las operaciones CRUD verificadas en los tres niveles.

---

## 11. Riesgos y criterios de entrada para Etapa 1

| Riesgo | Probabilidad | Impacto | Mitigación | Responsable Etapa 1 |
|---|---|---|---|---|
| `playwright-bdd` incompatible con `@playwright/test ^1.58.2` / Node 24 | Media | Alta | Verificar compatibilidad en Etapa 1; fallback a `@cucumber/cucumber` + Playwright sin instalar ambas | Integrante 1 |
| Java runtime 24 vs pom declarado 21 | Baja | Media | Documentar; asegurar CI use Java 21 o validar compatibilidad con 24 | Integrante 1 |
| Vitest config incluye `e2e/` (bloquea cobertura frontend) | Media | Media | No modificar en Etapa 0; documentar como gap; resolver en Etapa 5 o cuando se midan métricas frontend | Integrante 1 |
| Escenarios flaky (selectores, tiempos) | Media | Media | Locators por rol, web-first assertions, traces en fallos | Integrantes 2 y 3 |
| Datos duplicados entre escenarios paralelos | Media | Media | `workers: 1` en Playwright, identificadores únicos, limpieza selectiva | Integrante 1 |
| Confusión backend Cucumber-JVM vs frontend UI BDD | Baja | Alta | Documentar distinción explícita; los `.feature` de backend son API/DB, no UI | Integrante 1 |
| CI no ejecutado realmente en GitHub | Media | Media | No afirmar CI aprobado sin run real; validar localmente primero | Integrante 1 |
| Tiempo insuficiente (entrega 09/12/2026) | Alta | Alta | Cronograma realista, trabajo paralelo CRUD (Etapas 3 y 4), revisión cruzada | Los tres |

### Criterios de entrada para Etapa 1

| Criterio | Estado |
|---|---|
| Rama correcta (`Refactor-E2`) y estado Git preservado | ✅ CUMPLE |
| Dos CRUD existentes verificados en UI y backend | ✅ CUMPLE (`app_user`, `task_assignment`) |
| Proceso principal y sus páginas identificados | ✅ CUMPLE (Proyecto → Etapa → Actividad → Tarea → Subtarea; rutas y componentes mapeados) |
| Base de pruebas separada confirmada (`gestor_tareas_test`) | ✅ CUMPLE (PostgreSQL 18.6, 15 tablas, contenedor `gestor-tareas-db` healthy) |
| Línea base de cobertura medida | ✅ BACKEND (JaCoCo LINE 95.14 %, BRANCH 85.26 %); ❌ FRONTEND (bloqueado por config Vitest) |
| Gaps de BDD UI/POM descritos con archivos concretos | ✅ CUMPLE (sección 7 de este documento) |
| Ninguna funcionalidad de negocio añadida | ✅ CUMPLE |

---

## 12. Quality Gate — Etapa 0

| Criterio | Resultado | Evidencia |
|---|---|---|
| Rama correcta y estado Git preservado | ✅ APROBADO | `Refactor-E2`, SHA `35b606a`, working tree limpio, ningún comando destructivo |
| Dos CRUD existentes verificados en UI y backend | ✅ APROBADO | `app_user` y `task_assignment`: 5/5 operaciones cada una en DB+API+UI |
| Proceso principal y páginas identificados | ✅ APROBADO | Flujo Proyecto→Etapa→Actividad→Tarea→Subtarea; rutas `/users/*`, `TaskHome`, `AssignmentDialog` mapeados |
| Base de pruebas separada confirmada | ✅ APROBADO | `gestor_tareas_test` (PostgreSQL 18.6), nunca `gestor_tareas` |
| Línea base de cobertura medida | ⚠️ PARCIAL | Backend JaCoCo LINE 95.14 % / BRANCH 85.26 % (OK); Frontend Vitest BLOQUEADA (config incluye e2e/) |
| Gaps de BDD UI/POM descritos | ✅ APROBADO | Sección 7 (archivos concretos: `frontend/e2e/`, `package.json`, `vitest.config.ts`) |
| Ninguna funcionalidad de negocio añadida | ✅ APROBADO | No se modificó código de producto, migraciones, dependencias ni configuración |

**Veredicto Etapa 0:** `APROBADA CON OBSERVACIÓN` — La etapa está aprobada para iniciar Etapa 1. La única observación es que la cobertura frontend Vitest no se pudo medir fresca debido a un problema de configuración preexistente (Vitest incluye specs de Playwright E2E); esto se documenta como gap y no bloquea el inicio de la arquitectura BDD/POM.

**Archivo creado:** `docs/GCS-1RA-INSTANCIA/BASELINE_Y_CIERRE_ETAPA_0.md` (este documento). No se creó código de prueba, no se modificó código de producto, no se hicieron commits ni pushes en esta etapa.

---

*Fin del documento de línea base y cierre de Etapa 0.*
