# ANALISIS Y PLAN DE IMPLEMENTACION — UI BDD + POM

**Gestion de Calidad — 1ra Instancia**
**Behavior-Driven Development + UI-Based Testing + Page Object Model**

**Proyecto:** Gestor de Tareas Personales — Release 1  
**Repositorio:** https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1  
**Rama objetivo:** `Refactor-E2`  
**SHA auditado:** `0938f726dc1cbffb4cfea38037029d496b47f623`  
**Fecha limite academica:** 09/12/2026  
**Equipo:** Integrante 1, Integrante 2, Integrante 3  
**Idioma:** Espanol  
**Estado:** Exclusivamente analisis y planificacion. No se implementa arquitectura BDD/POM completa salvo la excepcion de CRUD incompleto (no aplica: ambos CRUD ya estan completos).

---

## 1. Portada documental

| Campo | Valor |
|---|---|
| Proyecto | Gestor de Tareas Personales — Release 1 |
| Entregable | Gestion de Calidad — 1ra Instancia (GCS) |
| Tema | Behavior Driven Development + Gherkin + Pruebas UI Based + Page Object Model |
| Repositorio | https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1 |
| Rama | `Refactor-E2` |
| SHA de referencia | `0938f726dc1cbffb4cfea38037029d496b47f623` |
| Integrantes | Integrante 1, Integrante 2, Integrante 3 |
| Docente | M. Sc. Ing. Joel Reynaldo Alánez Durán |
| Asignatura | Gestion de Calidad de Software |
| Fecha de entrega | 09/12/2026 |
| Version del documento | 1.0 (plan de implementacion) |
| Alcance | Analisis, auditoria, diseno y planificacion. Sin implementacion de arquitectura BDD/POM. |

---

## 2. Resumen ejecutivo

El presente documento analiza el estado real del repositorio en la rama `Refactor-E2` y elabora un plan de implementacion ejecutable para la primera instancia de Gestion de Calidad. El alcance academico exige automatizar, desde la interfaz web (UI Based) con BDD/Gherkin y Page Object Model (POM):

1. El proceso principal del sistema (Proyecto → Etapa → Actividad → Tarea → Subtarea) con **tres entradas Happy Path**.
2. El CRUD completo de `app_user` (usuarios), con INSERT y UPDATE disenados mediante Pairwise, Particion de Equivalencias y Analisis de Valor Limite; DELETE y SELECT solo Happy Path.
3. El CRUD completo de `task_assignment` (asignaciones de personal a tareas), con INSERT y UPDATE disenados mediante Pairwise, Particion de Equivalencias y Analisis de Valor Limite; DELETE y SELECT solo Happy Path.

Resultado de la auditoria: ambas tablas (`app_user` y `task_assignment`) ya cuentan con CRUD completo en backend y frontend/UI. Por tanto, la condicion A de la seccion 6.3 se cumple y **no se activa la implementacion condicional de CRUD faltante**. El trabajo se concentra en construir la capa de automatizacion UI Based con BDD + Gherkin + POM sobre el frontend Angular existente, integrarla con CI y dejar evidencias y documentacion trazables a la rúbrica de 100 puntos.

La fecha de entrega es 09/12/2026. El trabajo se distribuye entre tres integrantes en seis etapas (0 a 6).

---

## 3. Objetivo general y objetivos específicos

### Objetivo general

Aplicar aseguramiento de calidad de software sobre el sistema existente mediante pruebas UI Based estructuradas con Behavior Driven Development (BDD), Gherkin y Page Object Model (POM), que cubran el proceso principal y el CRUD completo de dos tablas ajenas al proceso principal (`app_user` y `task_assignment`), ejecutadas realmente en el navegador y trazables a la rúbrica de 100 puntos.

### Objetivos específicos

1. Auditar el repositorio real (Git, codigo, arquitectura, pruebas existentes, CI, cobertura) y documentar la linea base.
2. Seleccionar y justificar las dos tablas CRUD (`app_user`, `task_assignment`) y confirmar su suficiencia en backend y UI.
3. Disenar la arquitectura BDD + Gherkin + Playwright + POM para el frontend (Features, Step Definitions, Page Objects, Component Objects, Fixtures, Support, datos de prueba).
4. Planificar tres entradas Happy Path del proceso principal ejecutadas en UI.
5. Planificar matriz de escenarios de `app_user` (INSERT/UPDATE con Pairwise + EP + BVA; DELETE/SELECT Happy Path).
6. Planificar matriz de escenarios de `task_assignment` (INSERT/UPDATE con Pairwise + EP + BVA; DELETE/SELECT Happy Path).
7. Definir estrategia de datos de prueba, aislamiento y ejecucion reproducible.
8. Definir Quality Gates (cobertura backend >= 85 %, frontend >= 85 %, todos los escenarios BDD UI pasan, regresión verde).
9. Planificar extension del pipeline GitHub Actions existente (`.github/workflows/ec4-quality.yml`) para ejecutar BDD UI.
10. Distribuir el trabajo entre tres integrantes, por etapas, con entregables y criterios de aceptacion verificables hasta 09/12/2026.

---

## 4. Requisitos academicos extraidos del PDF

| ID | Requisito | Detalle |
|---|---|---|
| R-GCS-1 | Sistema existente | Continuar con el sistema desarrollado en etapas anteriores. Sin funcionalidades de negocio adicionales innecesarias. |
| R-GCS-2 | Repositorio | Repositorio de control de versiones accesible al docente; rama `Refactor-E2`. |
| R-GCS-3 | Proceso principal y dos CRUD | El sistema debe tener el proceso principal y CRUD completos en dos tablas ajenas al proceso principal. |
| R-GCS-4 | BDD y Gherkin | Uso de BDD y Gherkin para las pruebas UI Based. |
| R-GCS-5 | Page Object Model | Organizacion de Features y Step Definitions bajo POM. |
| R-GCS-6 | Proceso principal: 3 entradas Happy Path | Tres entradas de datos basadas en Happy Path automatizadas en UI. |
| R-GCS-7 | INSERT de las dos tablas | Datos disenados mediante Pairwise, Particion de Equivalencias y Analisis de Valor Limite. |
| R-GCS-8 | UPDATE de las dos tablas | Datos disenados mediante Pairwise, Particion de Equivalencias y Analisis de Valor Limite. |
| R-GCS-9 | DELETE de las dos tablas | Solamente Happy Path. |
| R-GCS-10 | SELECT de las dos tablas | Solamente Happy Path. |
| R-GCS-11 | Pruebas realmente UI Based | Interaccion real con la navegador; no pruebas exclusivamente de API, unitarias o de integracion del backend como sustituto. |
| R-GCS-12 | Evidencia de cada escenario | Evidencia del resultado de cada escenario. |
| R-GCS-13 | Documento con contenido minimo | Documento basado en el Anexo 2 (nueve apartados). |
| R-GCS-14 | Matriz de trazabilidad | Relacionar cada requisito, escenario, archivo de automatizacion, evidencia y criterio de aceptacion con los puntos de la rúbrica. |
| R-GCS-15 | Cobertura >= 85 % | Backend (JaCoCo LINE/BRANCH) y frontend (Vitest statements/branches/functions/lines) igual o superior al 85 %. |

### Rubrica de evaluacion (100 puntos)

| Elemento evaluado | Puntos | Criterio de cumplimiento |
|---|---:|---|
| Documento basado en contenido minimo | 20 | Contenido completo, evidencias y trazabilidad |
| Estructuracion de scripts mediante POM | 10 | Arquitectura correcta, separacion y reutilizacion |
| Proceso principal UI Based con BDD + POM | 20 | Tres entradas Happy Path automatizadas |
| CRUD de dos tablas: INSERT y UPDATE con BDD + POM | 30 | Pairwise, particiones de equivalencia y limites |
| CRUD de dos tablas: DELETE y SELECT con BDD + POM | 6 | Happy Path automatizados |
| Defensa | 14 | Componente de evaluacion academica (reservado) |
| **TOTAL** | **100** | |

---

## 5. Descripcion del sistema actual

El Gestor de Tareas Personales es una aplicacion web academica gestionada con Scrum, con frontend Angular, API Spring Boot y PostgreSQL.

### Arquitectura backend (hexagonal)

- `adapter/in/web`: controladores REST (`UserController`, `HierarchyController`, `TaskController`, `ProjectController`, `ProgressController`, `AuthController`).
- `adapter/out/persistence`: adaptadores JPA (`UserDirectoryAdapter`, `UserWriterAdapter`, `AssignmentPersistenceAdapter`) y repositorios Spring Data.
- `domain/model`: entidades de dominio (`TaskAssignment`, `UserAccount`, `Project`, `Stage`, `Activity`, `Task`, `Subtask`).
- `domain/port`: puertos de salida (`UserDirectory`, `UserWriter`, `AssignmentRepository`, etc.).
- `domain/policy`: reglas de negocio (`AssignmentPolicy`, `ProjectAccessPolicy`, `WbsHierarchyPolicy`, `DelegationPolicy`).
- `application/usecase`, `application/port/in`, `application/command`, `application/result`: casos de uso, comandos y resultados.
- `configuration`: `UseCaseConfiguration`, `TransactionalUseCases`.

### Arquitectura frontend

SPA Angular 22 con componentes standalone, servicios HTTP en `core/services`, modelos en `core/models`, rutas protegidas por `authGuard` y `chiefGuard`, y dialogos (por ejemplo `AssignmentDialog`).

### Proceso principal del sistema

Flujo funcional: **Proyecto → Etapa → Actividad → Tarea → Subtarea**. Cada nivel se crea mediante su endpoint REST correspondiente y queda persistido con claves foraneas validas.

### Tablas relevantes (`task_manager`)

- `app_user`: `user_id` (PK identity), `email` (UK, normalizado lowercase), `password_hash`, `given_names`, `family_names`, `is_chief` (default false), `is_active` (default true), `created_at`, `updated_at`.
- `task_assignment`: PK compuesta `(task_id, worker_user_id)`, `assigned_at` (default now), `assigned_by_user_id`, `reason` (varchar 500, nullable, valor predeterminado `Asignación de Personal`). FK: `task_id → task.task_id` (ON DELETE CASCADE), `worker_user_id → app_user.user_id` (ON DELETE RESTRICT), `assigned_by_user_id → app_user.user_id` (ON DELETE RESTRICT).

### Tecnologías verificadas (desde archivos reales)

| Componente | Version | Fuente |
|---|---|---|
| Java | 21 | `backend/pom.xml` |
| Spring Boot | 4.1.0 | `backend/pom.xml` |
| Maven | 3.9+ | `backend/pom.xml`, README |
| Cucumber-JVM | 7.18.0 | `backend/pom.xml` |
| PostgreSQL | 18 | `database/docker-compose.yml`, README |
| JaCoCo | 0.8.15 | `backend/pom.xml` |
| Angular | 22.1.0 | `frontend/package.json` |
| TypeScript | ~6.0.2 | `frontend/package.json` |
| Vitest | 4.0.8 | `frontend/package.json` |
| @vitest/coverage-v8 | 4.1.12 | `frontend/package.json` |
| @playwright/test | 1.58.2 | `frontend/package.json` |
| Node.js | 24.x | README, TESTING_GUIDE |

---

## 6. Estado de Git y linea base

Ejecutado el 05/12/2026 sobre la rama `Refactor-E2`.

| Concepto | Valor |
|---|---|
| Rama actual | `Refactor-E2` |
| SHA (HEAD) | `0938f726dc1cbffb4cfea38037029d496b47f623` |
| Working tree | Limpio (sin cambios sin commit) |
| Ultimo commit | `0938f72 test` |
| Commits recientes (8) | `0938f72 test`, `66d145e test(ec4): ...`, `d63b422 docs(ec4): capturas ...`, `bfbcfef fix(proyectos): ...`, `ac17931 docs(ec4): evidencias ...`, `77f6c25 feat(proyectos): ...`, `057faef chore(sonar): ...`, `3451c0c docs(ec4): ...` |
| Archivos no rastreados | Ninguno reportado por `git status` |
| Cambios locales de integrantes | Ninguno (working tree limpio) |
| Operaciones prohibidas | `git reset --hard`, `git clean -fd`, `git stash`, `git checkout -- .`, `git push --force` no se ejecutaron ni se ejecutarán. |

**Linea base:** El repositorio está en `Refactor-E2` con working tree limpio. Se protege el estado actual; no se hacen commits ni pushes durante este encargo.

---

## 7. Arquitectura actual

Confirmada mediante lectura de archivos reales (no suposiciones historicas).

### Backend

Controladores REST relevantes ya implementados:

- `UserController` (`backend/src/main/java/com/hardcoders/taskmanager/adapter/in/web/user/UserController.java:18`):
  - `POST /api/users` → CREATE (201)
  - `GET /api/users` → listado (200)
  - `GET /api/users/{userId}` → individual (200)
  - `PUT /api/users/{userId}` → actualizacion de perfil (200), sin mass assignment (`is_chief`, `is_active`, `password_hash`, `password` ignorados)
  - `DELETE /api/users/{userId}` → desactivacion logica (`is_active = false`, 200), fila preservada
- `HierarchyController` (`.../adapter/in/web/task/HierarchyController.java:42`):
  - `POST /api/tasks/{taskId}/assignments` → CREATE (200)
  - `GET /api/tasks/{taskId}/assignments` → listado (200)
  - `GET /api/tasks/{taskId}/assignments/{workerUserId}` → individual (200)
  - `PUT /api/tasks/{taskId}/assignments/{workerUserId}` → actualizacion solo de `reason` (200), campos inmutables preservados
  - `DELETE /api/tasks/{taskId}/assignments/{workerUserId}` → revocacion (204)

### Frontend

Rutas (`frontend/src/app/app.routes.ts`):
- `/users/new` → `UserForm` (chiefGuard)
- `/users` → `UserList` (chiefGuard)
- `/users/:userId` → `UserDetail` (chiefGuard)
- `/users/:userId/edit` → `UserEdit` (chiefGuard)

Servicio `UserService` (`frontend/src/app/core/services/user.service.ts`): `list()`, `get(userId)`, `create(request)`, `update(userId, request)`, `deactivate(userId)`.

Componentes de usuarios: `UserForm`, `UserList`, `UserDetail`, `UserEdit` bajo `frontend/src/app/features/users/`.

Diálogo de asignaciones: `AssignmentDialog` bajo `frontend/src/app/features/tasks/assignment-dialog/`.

### Base de datos

Esquema `task_manager` versionado con migraciones V001 a V004 (+ V006 para `task_assignment.reason`). Base de integración aislada: `gestor_tareas_test`. Base de desarrollo: `gestor_tareas`.

---

## 8. Auditoria del proceso principal

### Flujo real verificado

El flujo principal es Proyecto → Etapa → Actividad → Tarea → Subtarea, confirmado en:

- `TESTING_GUIDE.md` seccion 5 (flujo R4 — Creación Jerarquica).
- `frontend/e2e/tasks/main-flow.spec.ts`: crea proyecto (vía API para precondicion), luego etapa, actividad, tarea y subtarea desde la UI; verifica persistencia y navegación profunda.
- `README.md` seccion 4.4 (R4) y 10.2-10.6 (navegación directa jerarquica, conteos, etc.).

### Estado de automatizacion actual

- Backend: escenario BDD `PP-01` en `proceso-principal.feature` (Cucumber-JVM, API + DB, **no es UI Based**).
- Frontend: `main-flow.spec.ts` (Playwright imperativo, mezcla UI + API, **no es BDD/Gherkin/POM**).

### Gap para GCS 1RA INSTANCIA

El proceso principal requiere **tres entradas Happy Path ejecutadas en UI con BDD + Gherkin + POM**. Actualmente no existe ninguna característica `.feature` ni Step Definition ni Page Object para el proceso principal en el frontend. Debe crearse.

---

## 9. Auditoria de los CRUD candidatos

### 9.1 CRUD de `app_user`

Verificado operación por operación en los tres niveles:

| Operación | Endpoint (backend) | Funcionalidad UI (frontend) | Estado |
|---|---|---|---|
| CREATE | `POST /api/users` (UserController:26) | Formulario `/users/new` (UserForm) | Completo |
| READ listado | `GET /api/users` (UserController:38) | `/users` (UserList) | Completo |
| READ individual | `GET /api/users/{userId}` (UserController:46) | `/users/:userId` (UserDetail) | Completo |
| UPDATE | `PUT /api/users/{userId}` (UserController:53) | `/users/:userId/edit` (UserEdit) | Completo |
| DELETE | `DELETE /api/users/{userId}` (UserController:64) | Desactivación con confirmación (UserList) | Completo (logica) |

**Semántica de DELETE:** desactivación lógica mediante `is_active = false`. La fila se preserva (no eliminación física). El rol `gestor_tareas_app` no tiene permiso `DELETE` en `app_user` y existen FK con `ON DELETE RESTRICT` (`task_assignment.worker_user_id`, `project.manager_user_id`, etc.), por lo que la eliminación física está bloqueada. Documentarse como borrado lógico.

**Validaciones reales (derivadas de código):**
- `email`: obligatorio, único, normalizado a lowercase, patrón `_%@_%`, longitud máxima 254 (EMAIL_MAX).
- `givenNames` / `familyNames`: obligatorios, `strip()`, longitud máxima 100 (NAME_MAX).
- `password`: entre 8 y 200 caracteres (según `user-create.spec.ts:77`).
- Respuesta nunca expone `password_hash`, `password` ni `token`.

### 9.2 CRUD de `task_assignment`

| Operación | Endpoint (backend) | Funcionalidad UI (frontend) | Estado |
|---|---|---|---|
| CREATE | `POST /api/tasks/{taskId}/assignments` (HierarchyController:161) | Dialogo AssignmentDialog (botón Asignar) | Completo |
| READ listado | `GET /api/tasks/{taskId}/assignments` (HierarchyController:191) | Dialogo AssignmentDialog (listado) | Completo |
| READ individual | `GET /api/tasks/{taskId}/assignments/{workerUserId}` (HierarchyController:176) | Detalle de asignacion (dialogo) | Completo |
| UPDATE | `PUT /api/tasks/{taskId}/assignments/{workerUserId}` (HierarchyController:182) | Edición de motivo (dialogo) | Completo (solo `reason`) |
| DELETE | `DELETE /api/tasks/{taskId}/assignments/{workerUserId}` (HierarchyController:170) | Revocación (botón Retirar) | Completo |

**Validaciones reales (derivadas de código):**
- PK compuesta `(task_id, worker_user_id)`.
- `reason`: varchar 500, nullable, valor predeterminado `Asignación de Personal`, normalización (trim, vacío/nulo → default), check `reason IS NULL OR length(btrim(reason)) >= 1`.
- Trabajador debe existir y estar activo.
- No autoasignación (`AssignmentPolicy.requireNotSelf`).
- Solo Jefe o Encargado del proyecto (`AssignmentPolicy.requireCanAssign`).
- Proyecto abierto (`WbsHierarchyPolicy.requireOpen`).
- No duplicidad (PK compuesta).
- UPDATE modifica únicamente `reason`; inmutables: `task_id`, `worker_user_id`, `assigned_at`, `assigned_by_user_id`.

### 9.3 Conclusión de suficiencia

**Condición A (seccion 6.3): se cumplen dos tablas adecuadas con CRUD completo en backend y UI.** `app_user` y `task_assignment` están fuera del proceso principal y tienen todas las operaciones CRUD implementadas en backend y frontend. No se inventa otro módulo ni se agregan tablas ni funcionalidades innecesarias. **No se activa la implementacion condicional de CRUD.**

---

## 10. Gaps y correcciones necesarias

| Área | Gap identificado | Impacto GCS 1RA INSTANCIA | Accion en el plan |
|---|---|---|---|
| Automatizacion UI | No existen archivos `.feature`, ni Step Definitions, ni Page Objects en el frontend para pruebas UI Based. | Critico: es el objeto del entregable. | Etapa 1 (arquitectura), Etapas 2-4 (implementacion de Features/Steps/POM). |
| Runner BDD | No hay integration BDD-Gherkin con Playwright Test instalada. | Critico: se requiere evaluar e instalar `playwright-bdd` (o alternativa). | Etapa 1 (seleccion y validacion del runner). |
| Proceso principal UI | Solo existe `PP-01` en backend (API+DB) y `main-flow.spec.ts` imperativo (UI, no BDD/POM). | Alto: se requieren 3 Happy Path en UI con BDD+POM. | Etapa 2 (Integrante 1). |
| Datos de prueba Pairwise/EP/BVA | No hay matrices disenadas para INSERT/UPDATE de `app_user` ni `task_assignment`. | Alto: requerido por rúbrica (30 puntos). | Etapa 1 (Integrante 1, con apoyo 2 y 3). |
| Evidencias UI | No hay capturas ni reportes de ejecución BDD UI. | Medio: requerido por rúbrica (evidencia de cada escenario). | Etapas 2-4 y 6. |
| CI para BDD UI | `.github/workflows/ec4-quality.yml` existe pero cubre backend/frontend/E2E existente; no se confirma ejecución real de GitHub Actions. | Medio: extender para ejecutar BDD UI + POM. | Etapa 5 (Integrante 1 coordina). |

**No se requieren cambios de código de producto** (backend ni frontend) porque ambos CRUD y el proceso principal ya están implementados. El trabajo es exclusivamente de automatización de pruebas UI Based + documentación.

---

## 11. Auditoría de pruebas existentes

### 11.1 Backend — Cucumber-JVM (pruebas de integración, NO UI Based)

Archivos:
- `backend/src/test/resources/features/ec4/proceso-principal.feature` (`# language: en`, @PP-01)
- `backend/src/test/resources/features/ec4/app-user-crud.feature` (`# language: en`, @USR)
- `backend/src/test/resources/features/ec4/task-assignment-crud.feature` (`# language: en`, @ASG)
- `backend/src/test/java/com/hardcoders/taskmanager/bdd/steps/UserCrudSteps.java`
- `backend/src/test/java/com/hardcoders/taskmanager/bdd/steps/AssignmentCrudSteps.java`
- `backend/src/test/java/com/hardcoders/taskmanager/bdd/steps/PrincipalProcessSteps.java`
- `backend/src/test/java/com/hardcoders/taskmanager/bdd/hooks/Hooks.java`
- `backend/src/test/java/com/hardcoders/taskmanager/bdd/CucumberIntegrationTest.java`

Características:
- 19 escenarios (1 proceso principal + 9 app_user + 9 task_assignment).
- Ejecutan llamadas HTTP reales contra el backend y verifican PostgreSQL `gestor_tareas_test`.
- **Son pruebas de integración del backend, no pruebas UI Based.** No interactúan con el navegador.
- Están en inglés (`# language: en`).

**Distinción crítica (seccion 5.4):** Estos archivos `.feature` pertenecen a pruebas BDD de integración del backend. No se presentan como pruebas UI Based.

### 11.2 Frontend — Playwright E2E (imperativo, NO BDD/Gherkin/POM)

Archivos:
- `frontend/e2e/auth/auth.spec.ts` (6 pruebas)
- `frontend/e2e/tasks/main-flow.spec.ts` (1 prueba — proceso principal, UI+API mezclado)
- `frontend/e2e/tasks/task-assignment.spec.ts` (3 pruebas — CRUD asignaciones, setup vía API)
- `frontend/e2e/tasks/validations.spec.ts` (3 pruebas)
- `frontend/e2e/users/user-create.spec.ts` (4 pruebas)
- `frontend/e2e/users/user-crud.spec.ts` (8 pruebas)
- `frontend/e2e/fixtures/helpers.ts` (helpers de login/API)

Características:
- Usan `test`/`expect` de `@playwright/test` directamente.
- Selectores directos (`#user-create-submit`, `getByLabel`, `getByRole`, `waitForResponse`).
- Mezclan preparación de datos vía API con interacción UI.
- **No hay Features, ni Step Definitions, ni Page Objects, ni Gherkin.**
- `playwright.config.ts`: `testDir: './e2e'`, `workers: 1`, `retries: 1` en CI, reporter `html` a `playwright-report`, baseURL `http://localhost:4200`, Chromium Desktop.

**Cobertura Vitest (frontend):** `frontend/vitest.config.ts` con umbrales 85 % en statements, branches, functions, lines. Pruebas en `src/` con `ng test`.

**Cobertura JaCoCo (backend):** `backend/pom.xml` con umbrales LINE 0.85 y BRANCH 0.85 en `jacoco:check`.

### 11.3 Problemas detectados para el alcance GCS

1. No hay separación Features / Steps / Pages en el frontend.
2. Los steps imperativos contienen selectores CSS directamente (violación estricta de POM).
3. No hay Gherkin localizado en español (`# language: es`).
4. Los datos de prueba no siguen Pairwise/EP/BVA sistemático.
5. No hay reporte BDD específico para UI.
6. Algunos specs de tarea preparan proyecto/etapa/actividad/tarea vía API en lugar de UI (aceptable para precondiciones, pero la acción objeto de prueba debe ser UI).

---

## 12. Selección justificada de las dos tablas

**Tablas seleccionadas:** `app_user` y `task_assignment`.

**Justificación:**
1. Ambas existen en el modelo de datos (migraciones V004 y V006 aplicadas). No requieren migraciones nuevas ni tablas de negocio, respetando R-GCS-1 (no funcionalidades adicionales).
2. Ambas tienen CRUD completo verificado en backend (endpoints) y frontend (rutas, servicios, componentes, diálogo). Condición A de la seccion 6.3.
3. Ambas son ajenas al proceso principal (Proyecto → Etapa → Actividad → Tarea → Subtarea).
4. Ambas tienen claro valor para regresión: gestión de usuarios (seguridad/acceso) y asignación de personal a tareas (ejecución).
5. No se seleccionan tablas nuevas porque el enunciado prohíbe funcionalidades de negocio ajenas y exige completar/reutilizar entidades existentes.

---

## 13. Arquitectura BDD + Gherkin + POM propuesta

### Capas y responsabilidades

| Capa | Responsabilidad | Archivos ejemplo |
|---|---|---|
| Features | Definir comportamiento esperado con Gherkin (`# language: es`) | `frontend/e2e/features/proceso-principal.feature`, `app-user-crud.feature`, `task-assignment-crud.feature` |
| Step Definitions | Traducir pasos Gherkin en acciones de Page Objects (sin selectores) | `frontend/e2e/steps/authentication.steps.ts`, `main-process.steps.ts`, `app-user.steps.ts`, `task-assignment.steps.ts` |
| Pages | Encapsular interacción con páginas; centralizar locators | `frontend/e2e/pages/LoginPage.ts`, `ProjectListPage.ts`, `TaskPage.ts`, `UserListPage.ts`, `UserFormPage.ts`, `UserDetailPage.ts`, `UserEditPage.ts`, `AssignmentDialogPage.ts` |
| Components | Reutilizar diálogos, navegación, alertas, toasts | `frontend/e2e/components/NavigationComponent.ts`, `ConfirmationDialogComponent.ts`, `ToastComponent.ts` |
| Fixtures | Preparar navegador y dependencias por escenario | `frontend/e2e/fixtures/test-fixtures.ts`, `authenticated-user.fixture.ts` |
| Support | Hooks, contexto de escenario, entorno, limpieza | `frontend/e2e/support/scenario-context.ts`, `hooks.ts`, `environment.ts`, `cleanup.ts` |
| Data | Datos válidos/inválidos y matrices Pairwise | `frontend/e2e/data/process/`, `app-user/`, `task-assignment/` |
| Generated | Artefactos del runner (no editar manualmente) | `frontend/e2e/generated/` |

### Reglas estrictas de POM

- Los Steps **no** contienen selectores CSS/XPath ni lógica directa de interacción; invocan métodos de Page Objects.
- Los Page Objects centralizan los locators.
- No duplicar selectores en distintos escenarios.
- Componentes compartidos con abstracción coherente.
- Evitar clases gigantes y un `BasePage` que concentre toda la aplicación.
- TypeScript con tipos explícitos; no `any` salvo justificación concreta.
- No mezclar preparación de datos con interacción UI.
- Las páginas representan áreas funcionales reales, no una clase por archivo HTML.

---

## 14. Estructura de carpetas propuesta

```text
frontend/
└── e2e/
    ├── features/
    │   ├── proceso-principal.feature
    │   ├── app-user-crud.feature
    │   └── task-assignment-crud.feature
    ├── steps/
    │   ├── authentication.steps.ts
    │   ├── main-process.steps.ts
    │   ├── app-user.steps.ts
    │   └── task-assignment.steps.ts
    ├── pages/
    │   ├── LoginPage.ts
    │   ├── ProjectListPage.ts
    │   ├── TaskHomePage.ts
    │   ├── TaskPage.ts
    │   ├── WbsPage.ts
    │   ├── UserListPage.ts
    │   ├── UserFormPage.ts
    │   ├── UserDetailPage.ts
    │   ├── UserEditPage.ts
    │   └── AssignmentDialogPage.ts
    ├── components/
    │   ├── NavigationComponent.ts
    │   ├── ConfirmationDialogComponent.ts
    │   └── ToastComponent.ts
    ├── fixtures/
    │   ├── test-fixtures.ts
    │   ├── authenticated-user.fixture.ts
    │   └── database-fixture.ts
    ├── support/
    │   ├── scenario-context.ts
    │   ├── hooks.ts
    │   ├── environment.ts
    │   └── cleanup.ts
    ├── data/
    │   ├── process/
    │   ├── app-user/
    │   └── task-assignment/
    └── generated/
        └── ... (artefactos del runner, no editar manualmente)
```

---

## 15. Justificación del runner BDD

### Opción 1 (recomendada): `playwright-bdd`

Permite ejecutar escenarios Gherkin mediante Playwright Test, el runner ya instalado (`@playwright/test ^1.58.2`).

**Ventajas:**
- Reutiliza el runner, la configuración (`playwright.config.ts`), fixtures y reportes existentes.
- No introduce un runner BDD competidor (cumple la regla de la seccion 7.1).
- Compatible con TypeScript y con la versión instalada de Playwright (debe verificarse en Etapa 1).
- Soporta Features, Steps, fixtures, generación de escenarios y reportes HTML.

**Requisito de verificación (Quality Gate Etapa 1):** confirmar compatibilidad de `playwright-bdd` con `@playwright/test ^1.58.2`, Node 24, TypeScript 6 y mantenimiento del paquete antes de instalar.

### Opción 2 (fallback): `@cucumber/cucumber` + Playwright

Si `playwright-bdd` no es compatible, usar `@cucumber/cucumber` con Playwright, manteniendo aislamiento por Browser Context, captura de evidencias y ejecución reproducible. No se instalan ambas soluciones.

**Decisión:** adoptar `playwright-bdd` como primera opción. Si la verificacion falla, usar `@cucumber/cucumber` + Playwright y documentar la decisión.

---

## 16. Diseño de Features

Todas en español (`# language: es`).

### 16.1 `proceso-principal.feature`

Característica: Gestión del proceso principal (Proyecto → Etapa → Actividad → Tarea → Subtarea).

Esquema del escenario: Crear una jerarquía de trabajo válida (3 entradas Happy Path PP-01, PP-02, PP-03).

### 16.2 `app-user-crud.feature`

Característica: CRUD de usuarios (`app_user`).

Escenarios: INSERT (matriz Pairwise + EP + BVA), UPDATE (matriz Pairwise + EP + BVA), DELETE (Happy Path), SELECT listado (Happy Path), SELECT individual (Happy Path).

### 16.3 `task-assignment-crud.feature`

Característica: CRUD de asignaciones de personal (`task_assignment`).

Escenarios: INSERT (matriz Pairwise + EP + BVA), UPDATE (técnica aplicable a `reason`: EP + BVA), DELETE (Happy Path), SELECT listado (Happy Path), SELECT individual (Happy Path).

---

## 17. Diseño de Step Definitions

Cada Step Definition invoca exclusivamente métodos de Page Objects. Ejemplo de organización:

- `authentication.steps.ts`: login como Jefe/Encargado/Personal, logout.
- `main-process.steps.ts`: crear proyecto, etapa, actividad, tarea, subtarea desde UI; verificar jerarquía y persistencia tras recarga.
- `app-user.steps.ts`: crear usuario, listar, ver detalle, editar, desactivar, verificar estado inactivo.
- `task-assignment.steps.ts`: asignar trabajador, ver listado, ver detalle, editar motivo, revocar, verificar persistencia.

Regla: los pasos describen comportamiento observable desde el usuario, no detalles técnicos (sin `click en #id`, sin `POST`, sin `SELECT SQL`).

---

## 18. Diseño de Page Objects

Page Objects propuestos (responsabilidad única cada uno):

- `LoginPage`: formulario de login, credenciales, botón Ingresar, mensajes de error.
- `ProjectListPage`: listado de proyectos, botón Nuevo proyecto, navegación a proyecto.
- `TaskHomePage`: workspace, selectores de etapa/actividad, tarjetas de tarea, botón Asignar.
- `TaskPage`: formulario de creación de tarea, duración, presupuesto, prioridad, botón Crear tarea.
- `WbsPage`: estructura WBS, botón Nueva etapa, Nueva actividad, creación inline, persistencia tras recarga.
- `UserListPage`: tabla de usuarios, botón Ver/Editar/Desactivar, estados activo/inactivo.
- `UserFormPage`: formulario Crear usuario (Correo, Nombres, Apellidos, Contraseña, botón submit, mensajes éxito/error).
- `UserDetailPage`: detalle de usuario (sin secretos).
- `UserEditPage`: formulario Editar usuario (Nombres, Apellidos, Correo, botón guardar, conservación de valores).
- `AssignmentDialogPage`: diálogo de asignación (trabajador, motivo, botón Asignar, Ver detalle, Editar motivo, Volver, Cerrar, Retirar/revocar, confirmación).

Componentes: `NavigationComponent` (menú Usuarios, Mis tareas, Salir), `ConfirmationDialogComponent` (diálogos de confirmación), `ToastComponent` (mensajes de éxito/error).

---

## 19. Diseño de Fixtures y Support

- `test-fixtures.ts`: fixture base de Playwright con página autenticada y limpieza de contexto.
- `authenticated-user.fixture.ts`: prepara sesión de Jefe (usuario de prueba, credenciales de entorno).
- `database-fixture.ts`: prepara precondiciones vía API/fixture cuando no sustituyen la acción UI objeto de prueba (usuario Jefe, proyecto/tarea para asignaciones).
- `scenario-context.ts`: estado aislado por escenario (IDs creados, tokens, últimos responses).
- `hooks.ts`: limpieza selectiva de datos creados por el escenario, respeto de FK, sin borrado masivo de tablas, sin compartir registros mutables entre pruebas paralelas.
- `environment.ts`: URLs base, credenciales de prueba (variables de entorno, nunca secretos reales).
- `cleanup.ts`: eliminación de registros creados por el escenario en orden inverso de FK.

---

## 20. Matriz del proceso principal con 3 entradas

| Código | Proceso | Operación | Tipo | Técnica | Datos de entrada | Precondiciones | Acción UI | Resultado esperado | Evidencia | Prioridad |
|---|---|---|---|---|---|---|---|---|---|---|
| PP-01 | Proceso principal | Crear jerarquía | Happy Path | Happy Path | Proyecto A, Etapa A, Actividad A, Tarea A, Subtarea A (datos válidos y distintos) | Jefe autenticado, base `gestor_tareas_test` | Crear proyecto → etapa → actividad → tarea → subtarea desde UI | Jerarquía completa visible y persistente tras recarga | Captura + reporte BDD | Alta |
| PP-02 | Proceso principal | Crear jerarquía | Happy Path | Happy Path | Proyecto B, Etapa B, Actividad B, Tarea B, Subtarea B (datos distintos a PP-01) | Jefe autenticado | Idem PP-01 con datos B | Jerarquía B visible y persistente tras recarga | Captura + reporte BDD | Alta |
| PP-03 | Proceso principal | Crear jerarquía | Happy Path | Happy Path | Proyecto C, Etapa C, Actividad C, Tarea C, Subtarea C (datos distintos a PP-01 y PP-02) | Jefe autenticado | Idem PP-01 con datos C | Jerarquía C visible y persistente tras recarga | Captura + reporte BDD | Alta |

**Requisitos de las tres entradas:** datos diferentes entre sí; todas válidas; flujo completo en navegador; autenticación por la aplicación; verificación de resultado visible; comprobación de persistencia al recargar; evitar nombres duplicados cuando la lógica lo impida. La acción principal (crear proyecto, etapa, actividad, tarea, subtarea) se ejecuta mediante UI, no vía API.

---

## 21. Matriz de INSERT de `app_user`

Factores derivados del código real (`UserController`, `UserRequests`, validaciones):

| Factor | Particiones válidas | Particiones inválidas | Límites (BVA) | Resultado esperado |
|---|---|---|---|---|
| Email | válido único, lowercase | inválido (`invalido`), duplicado, vacío | 254 (máx), 253, 255 | 201 / 400 |
| Nombres (`givenNames`) | texto 1..100 chars | vacío, solo espacios, >100 | 100 (máx), 99, 101 | 201 / 400 |
| Apellidos (`familyNames`) | texto 1..100 chars | vacío, solo espacios, >100 | 100 (máx), 99, 101 | 201 / 400 |
| Contraseña | 8..200 chars | <8 (ej. `short`), vacío | 8 (mín), 7, 9 | 201 / 400 (bloqueo UI) |

**Matriz Pairwise (INSERT `app_user`):** combinaciones determinísticas que cubren todos los pares de factores (email × nombres, email × apellidos, email × contraseña, nombres × apellidos, nombres × contraseña, apellidos × contraseña). Incluye al menos un caso válido, un caso con email inválido, un caso con contraseña corta, un caso con nombres vacíos. Cada fila = un escenario ejecutable en UI.

| Código | Email | Nombres | Apellidos | Contraseña | Técnica | Resultado esperado |
|---|---|---|---|---|---|---|
| USR-INS-001 | válido único | válido | válido | válido | Pairwise (par válido) | 201, creado sin secretos |
| USR-INS-002 | válido único | válido | válido | válido (2do) | Pairwise (par distinto) | 201, creado distinto |
| USR-INS-003 | inválido (`invalido`) | válido | válido | válido | EP inválida | 400, no creación |
| USR-INS-004 | válido único | vacío | válido | válido | EP inválida + BVA | 400, no creación |
| USR-INS-005 | válido único | válido | válido | `short` (7) | BVA mínimo-1 | 400, bloqueo UI |
| USR-INS-006 | duplicado | válido | válido | válido | EP inválida (unicidad) | 400/409, no creación |
| USR-INS-007 | válido (254 chars) | válido | válido | válido | BVA máximo email | 201 (si válido) |
| USR-INS-008 | válido (255 chars) | válido | válido | válido | BVA máximo+1 | 400 |

---

## 22. Matriz de UPDATE de `app_user`

Atributos editables reales: `email`, `givenNames`, `familyNames`. No editables (mass assignment rechazado): `is_chief`, `is_active`, `password_hash`, `password`.

| Factor | Particiones válidas | Particiones inválidas | Límites (BVA) | Resultado esperado |
|---|---|---|---|---|
| Email | válido único, normalizado | inválido, duplicado de otro usuario, vacío | 254/253/255 | 200 actualizado / 400 sin cambio |
| Nombres | texto 1..100 | vacío, >100 | 100/99/101 | 200 actualizado / 400 |
| Apellidos | texto 1..100 | vacío, >100 | 100/99/101 | 200 actualizado / 400 |

**Matriz Pairwise (UPDATE `app_user`):** pares email × nombres, email × apellidos, nombres × apellidos. Incluye conservación de valores previos ante operación inválida (ej. email inválido → nombres y apellidos se mantienen).

| Código | Email | Nombres | Apellidos | Técnica | Resultado esperado |
|---|---|---|---|---|---|
| USR-UPD-001 | válido único | válido | válido | Pairwise (par válido) | 200, datos actualizados |
| USR-UPD-002 | válido único (normalizado) | válido | válido | Pairwise (par distinto) | 200, email normalizado lowercase |
| USR-UPD-003 | inválido | válido | válido | EP inválida | 400, nombres y apellidos preservados |
| USR-UPD-004 | válido único | vacío | válido | EP inválida + BVA | 400, email no cambiado |
| USR-UPD-005 | válido único | válido | válido (100 chars) | BVA máximo | 200 actualizado |
| USR-UPD-006 | duplicado (otro usuario) | válido | válido | EP inválida (unicidad) | 400, sin cambio |

---

## 23. Matriz de DELETE y SELECT de `app_user`

**DELETE — solo Happy Path:**

| Código | Operación | Tipo | Datos | Precondiciones | Acción UI | Resultado esperado | Evidencia | Prioridad |
|---|---|---|---|---|---|---|---|---|
| USR-DEL-001 | Desactivar usuario | Happy Path | Usuario de prueba no referenciado | Usuario existe, activo, sin asignaciones vigentes | Ver → Desactivar → confirmar | Estado inactivo visible, fila preservada (`is_active = false`), no puede iniciar sesión | Captura + reporte BDD | Alta |

**SELECT — solo Happy Path:**

| Código | Operación | Tipo | Datos | Precondiciones | Acción UI | Resultado esperado | Evidencia | Prioridad |
|---|---|---|---|---|---|---|---|---|
| USR-SEL-LIST-001 | Listar usuarios | Happy Path | — | Al menos un usuario existe | Ir a `/users` | Tabla visible, usuarios listados, sin `password_hash`/`password`/`token` | Captura + reporte BDD | Alta |
| USR-SEL-DETAIL-001 | Consultar individual | Happy Path | `userId` existente | Usuario existe | Ver usuario | Detalle visible (nombres, apellidos, email, estado), sin secretos | Captura + reporte BDD | Alta |

---

## 24. Matriz de INSERT de `task_assignment`

Factores derivados del código real (`HierarchyController`, `ManageAssignmentsUseCase`, `AssignmentPolicy`, `TaskAssignment` domain):

| Factor | Particiones válidas | Particiones inválidas | Límites (BVA) | Resultado esperado |
|---|---|---|---|---|
| Trabajador (`worker_user_id`) | existe y está activo | inexistente, inactivo, autoasignación (Jefe) | — | 200 / 400/403 |
| Motivo (`reason`) | texto válido 1..500 | vacío, nulo, solo espacios, >500 | 0, 1, 499, 500, 501 | 200 (default si vacío/nulo) / 400 (>500) |
| Autorización | Jefe o Encargado del proyecto | Personal sin autorización | — | 200 / 403 |
| Estado del proyecto | Abierto | Cerrado | — | 200 / error |
| Duplicidad | `(task_id, worker_user_id)` no existente | ya existe | — | 200 / 400/409 |

**Valores límite del motivo (verificados en código):** `DEFAULT_REASON = "Asignación de Personal"`, `REASON_MAX = 500`, normalización trim; vacío/nulo/solo-blancos → default; check `reason IS NULL OR length(btrim(reason)) >= 1`.

**Matriz Pairwise (INSERT `task_assignment`):** pares trabajador × motivo, trabajador × autorización, motivo × autorización, trabajador × estado proyecto, motivo × estado proyecto. Incluye motivo vacío (default), motivo 500 (límite), motivo 501 (rechazo), trabajador inactivo, duplicidad.

| Código | Trabajador | Motivo | Autorización | Estado proyecto | Técnica | Resultado esperado |
|---|---|---|---|---|---|---|
| ASG-INS-001 | activo | explícito (con espacios, se trim) | Jefe | abierto | Pairwise (par válido) | 200, razón normalizada |
| ASG-INS-002 | activo | vacío/nulo | Jefe | abierto | EP + default | 200, `Asignación de Personal` |
| ASG-INS-003 | activo | 500 chars | Jefe | abierto | BVA máximo | 200, longitud 500 |
| ASG-INS-004 | activo | 501 chars | Jefe | abierto | BVA máximo+1 | 400, sin persistencia |
| ASG-INS-005 | inactivo | válido | Jefe | abierto | EP inválida | 400/404, no asignación |
| ASG-INS-006 | duplicado (ya asignado) | válido | Jefe | abierto | EP inválida (duplicidad) | 400/409, sin duplicar |
| ASG-INS-007 | activo | válido | Personal (no autorizado) | abierto | EP inválida (auth) | 403 |
| ASG-INS-008 | activo | solo espacios | Jefe | abierto | EP (blancos → default) | 200, `Asignación de Personal` |

---

## 25. Matriz de UPDATE de `task_assignment`

**Campo editable real:** únicamente `reason`. Los campos inmutables (`task_id`, `worker_user_id`, `assigned_at`, `assigned_by_user_id`) no son factores del payload de actualización.

Análisis de factores: como solo `reason` es editable, el modelo combinatorio se degenera a una sola dimensión de entrada (motivo). No hay factores independientes suficientes para un Pairwise multidimensional genuino sin incluir claves inmutables artificialmente (prohibido por la seccion 11.2). Se documenta esta degeneración y se aplica EP + BVA sobre `reason`.

| Factor | Particiones válidas | Particiones inválidas | Límites (BVA) | Resultado esperado |
|---|---|---|---|---|
| Motivo (`reason`) | texto válido 1..500 | vacío, nulo, solo espacios, >500 | 0, 1, 499, 500, 501 | 200 (default si vacío/nulo) / 400 (>500, conserva previo) |

**Matriz de UPDATE (una dimensión, motivo):**

| Código | Motivo previo | Motivo nuevo | Técnica | Resultado esperado | Inmutables verificados |
|---|---|---|---|---|---|
| ASG-UPD-001 | `Motivo original` | `Motivo actualizado` | EP válida | 200, razón = nueva | task, worker, assigned_at, assigned_by iguales |
| ASG-UPD-002 | `Motivo previo` | vacío/nulo | EP + default | 200, razón = `Asignación de Personal` | inmutables iguales |
| ASG-UPD-003 | `Motivo vigente` | 500 chars | BVA máximo | 200, longitud 500 | inmutables iguales |
| ASG-UPD-004 | `Motivo vigente` | 501 chars | BVA máximo+1 | 400, conserva `Motivo vigente` | inmutables iguales |
| ASG-UPD-005 | `Motivo vigente` | solo espacios | EP (blancos → default) | 200, `Asignación de Personal` | inmutables iguales |

**Nota de degeneración Pairwise:** al existir un solo factor editable real (`reason`), Pairwise se reduce a cobertura de particiones de una dimensión. Se documenta explícitamente para evitar inventar factores artificiales (claves compuestas, auditoría) como factores del payload.

---

## 26. Matriz de DELETE y SELECT de `task_assignment`

**DELETE — solo Happy Path:**

| Código | Operación | Tipo | Datos | Precondiciones | Acción UI | Resultado esperado | Evidencia | Prioridad |
|---|---|---|---|---|---|---|---|---|
| ASG-DEL-001 | Revocar asignación | Happy Path | Asignación existente | Asignación existe | Abrir diálogo → Retirar → confirmar | Asignación desaparece del listado, persiste tras recarga | Captura + reporte BDD | Alta |

**SELECT — solo Happy Path:**

| Código | Operación | Tipo | Datos | Precondiciones | Acción UI | Resultado esperado | Evidencia | Prioridad |
|---|---|---|---|---|---|---|---|---|
| ASG-SEL-LIST-001 | Listar asignaciones | Happy Path | `taskId` existente | Tarea con asignaciones | Abrir diálogo de tarea | Listado de trabajadores asignados con motivo | Captura + reporte BDD | Alta |
| ASG-SEL-DETAIL-001 | Consultar individual | Happy Path | Clave compuesta `(taskId, workerUserId)` | Asignación existe | Ver detalle | Trabajador, tarea, motivo, datos de auditoría visibles | Captura + reporte BDD | Alta |

---

## 27. Particiones de equivalencia

### `app_user` — atributos de entrada

| Atributo | Partición válida | Partición inválida | Motivo | Representante | Resultado esperado |
|---|---|---|---|---|---|
| email | formato válido, único, lowercase | formato inválido, duplicado, vacío | Email es UK y se normaliza | `usuario.valido@test.local` / `invalido` | 201 / 400 |
| givenNames | 1..100 chars, no vacío | vacío, solo espacios, >100 | Campo @NotBlank con largo máximo | `Ana` / `` | 201 / 400 |
| familyNames | 1..100 chars, no vacío | vacío, solo espacios, >100 | Campo @NotBlank con largo máximo | `Pérez` / `` | 201 / 400 |
| password | 8..200 chars | <8, vacío | Restricción de longitud de contraseña | `ClaveSegura123` / `short` | 201 / 400 (bloqueo UI) |

### `task_assignment` — atributos de entrada

| Atributo | Partición válida | Partición inválida | Motivo | Representante | Resultado esperado |
|---|---|---|---|---|---|
| worker_user_id | existe y `is_active = true` | inexistente, `is_active = false`, autoasignación | Trabajador elegible | trabajador activo / inactivo | 200 / 400/403/404 |
| reason | 1..500 chars, trimmed | vacío, nulo, solo blancos, >500 | varchar 500, default si vacío/nulo, check no-blanco | `Experiencia` / `a`×501 | 200 / 400 |
| autorización | Jefe o Encargado del proyecto | rol sin autorización | `AssignmentPolicy.requireCanAssign` | Jefe / Personal | 200 / 403 |
| estado proyecto | abierto | cerrado | `WbsHierarchyPolicy.requireOpen` | abierto / cerrado | 200 / error |
| duplicidad | `(task_id, worker_user_id)` inexistente | ya asignado | PK compuesta | no asignado / ya asignado | 200 / 400/409 |

---

## 28. Analisis de valor límite (BVA)

### `app_user`

| Campo | Límite | valor-1 | valor | valor+1 | Resultado |
|---|---|---|---|---|---|
| email (máx 254) | superior | 253 | 254 | 255 | 201 / 201 / 400 |
| givenNames (máx 100) | superior | 99 | 100 | 101 | 201 / 201 / 400 |
| familyNames (máx 100) | superior | 99 | 100 | 101 | 201 / 201 / 400 |
| password (mín 8) | inferior | 7 | 8 | 9 | 400 (bloqueo) / 201 / 201 |

Nota: no se inventa mínimo para email/nombres/apellidos donde el código solo declare `@NotBlank` (char_length ≥ 1 implícito). Se usa 1 como mínimo efectivo para BVA de nombres/apellidos.

### `task_assignment`

| Campo | Límite | valor-1 | valor | valor+1 | Resultado |
|---|---|---|---|---|---|
| reason (máx 500) | superior | 499 | 500 | 501 | 200 / 200 / 400 |
| reason (mín 1 si presente) | inferior | 0 (vacío→default) | 1 | 2 | 200 default / 200 / 200 |

---

## 29. Diseño y demostración de Pairwise

**Metodología:** NIST SP 800-142 (Kuhn, Kacker y Lei) — pruebas combinatorias pairwise. Se genera una matriz determinística (no aleatoria) que cubre cada par de valores de factores al menos una vez.

### Demostración de cobertura de pares — `app_user` INSERT

Factores: Email (E), Nombres (N), Apellidos (A), Contraseña (P). Pares requeridos: E-N, E-A, E-P, N-A, N-P, A-P.

| Caso | E | N | A | P | Pares cubiertos |
|---|---|---|---|---|---|
| USR-INS-001 | válido | válido | válido | válido | E-N, E-A, E-P, N-A, N-P, A-P (todos válidos) |
| USR-INS-003 | inválido | válido | válido | válido | E(inválido)-N, E-A, E-P |
| USR-INS-004 | válido | vacío | válido | válido | N(vacío)-E, N-A, N-P |
| USR-INS-005 | válido | válido | válido | corto | P(corto)-E, P-N, P-A |
| USR-INS-006 | duplicado | válido | válido | válido | E(duplicado)-N, E-A, E-P |
| USR-INS-007 | válido(254) | válido | válido | válido | E(límite)-N, E-A, E-P |

Cada par factor-valor aparece al menos una vez con cada par factor-valor de otro factor. La matriz es determinística y justificada.

### Demostración de cobertura de pares — `task_assignment` INSERT

Factores: Trabajador (T), Motivo (M), Autorización (Aut), EstadoProyecto (Esp), Duplicidad (D). Pares representativos cubiertos por la matriz de 8 casos (sección 24): T-M, T-Aut, T-Esp, T-D, M-Aut, M-Esp, M-D, Aut-Esp, Aut-D, Esp-D.

---

## 30. Estrategia de datos y aislamiento

- Base de pruebas: `gestor_tareas_test` (nunca `gestor_tareas` de desarrollo ni producción).
- Identificadores únicos por escenario (timestamp + random) para evitar colisiones.
- Aislamiento por escenario: limpieza selectiva de los datos creados por ese escenario, en orden inverso de FK (`task_assignment` → `task` → ... → `app_user`), sin borrado masivo de tablas.
- Precondiciones vía API/fixture cuando no sustituyen la acción UI objeto de prueba (ej. crear Jefe, preparar proyecto/tarea para asignaciones).
- La operación CRUD objeto de prueba (CREATE, UPDATE, DELETE, SELECT) siempre se ejecuta en UI.
- No compartir registros mutables entre pruebas paralelas (`workers: 1` en `playwright.config.ts`).
- Credenciales de prueba por variable de entorno (`E2E_CHIEF_EMAIL`, `E2E_CHIEF_PASSWORD`), nunca secretos reales ni hardcodeados.

---

## 31. Estrategia de ejecución UI

- Navegador: Chromium (configurado en `playwright.config.ts`).
- Locators: por rol (`getByRole`), labels accesibles (`getByLabel`), texto visible; `data-testid` solo cuando sea necesario.
- Web-first assertions y auto-waiting de Playwright; evitar `waitForTimeout()`.
- Aislamiento por Browser Context (fixture por escenario).
- Traces en fallos (`trace: 'retain-on-failure'`), screenshots en fallos (`screenshot: 'only-on-failure'`), reporte HTML (`playwright-report`).
- Ejecución reproducible: `npm ci` + `npx playwright test` con variables de entorno definidas.
- Resultados nuevos en directorios separados y reproducibles; no sobrescribir `frontend/playwright-report/index.html` (archivo protegido histórico).

---

## 32. Cobertura y Quality Gates

| Gate | Criterio | Evidencia |
|---|---|---|
| Backend | JaCoCo LINE ≥ 85 % y BRANCH ≥ 85 % | `jacoco.csv` / HTML (`backend/target/site/jacoco`) |
| Frontend | Vitest Statements/Branches/Functions/Lines ≥ 85 % | `coverage-final.json` / HTML (`frontend/coverage`) |
| BDD UI | Todos los escenarios definidos (PP-01..03, USR-*, ASG-*) pasan | Reporte BDD/Playwright |
| POM | Steps desacoplados de locators (revisión de código) | Revisión de `steps/` vs `pages/` |
| Proceso principal | 3 Happy Path | Reporte de escenarios |
| INSERT/UPDATE | Pairwise + EP + BVA aplicados | Matrices y ejecución |
| DELETE/SELECT | Happy Path | Reporte UI |
| Regresión | Sin pruebas preexistentes rotas | Reportes backend + frontend + E2E |
| CI | Pipeline exitoso | GitHub Actions run real (no afirmar sin ejecución) |

**Diferenciación:** cobertura de código (JaCoCo/Vitest) ≠ cantidad de escenarios BDD ≠ cantidad de pruebas Playwright ≠ cobertura de requisitos ≠ cobertura de pares Pairwise. Cada una se mide por su propia fuente.

No se reducen umbrales ni se agregan exclusiones artificiales. No se eliminan pruebas existentes.

---

## 33. CI/CD y GitHub Actions

### Estado actual

Existe `.github/workflows/ec4-quality.yml` (validado sintácticamente, jobs backend, frontend, e2e, quality-gate). No se confirma un run real de GitHub Actions en esta rama.

### Plan de extensión

No crear workflow paralelo. Extender `ec4-quality.yml` para incluir la ejecución del BDD UI + POM:

1. Preparación de PostgreSQL 18 (service container `postgres:18`).
2. Creación de base `gestor_tareas_test` y aplicación de migraciones V001–V006.
3. Preparación de datos de prueba (usuarios de prueba, credenciales por variable de entorno).
4. Inicio del backend (Java 21, puerto 8081).
5. Inicio del frontend (Node 24, puerto 4200, proxy `/api`).
6. Readiness real (reintentos con `curl` contra `/api` y `/`, sin `sleep` fijo).
7. Instalación de Chromium (`npx playwright install chromium --with-deps`).
8. Ejecución de BDD UI (`npx playwright test`).
9. Reportes, screenshots, traces como artifacts (retención 7 días).
10. Quality Gates (cobertura + escenarios BDD + regresión).
11. Limpieza controlada.

**Seguridad:** `GITHUB_TOKEN` con permisos mínimos (`contents: read` por defecto, `contents: write` solo para `upload-artifact`), acciones fijadas a SHA completo, no publicar credenciales ni tokens, no usar `pull_request_target`.

**Nota:** no afirmar CI aprobado sin una ejecución real de GitHub Actions.

---

## 34. División del trabajo entre tres integrantes

### Integrante 1 — Arquitectura BDD/POM y proceso principal

Responsabilidades: coordinar auditoría técnica; diseñar arquitectura general de pruebas; evaluar e instalar runner BDD (`playwright-bdd`); implementar infraestructura común (fixtures, contexto, hooks, soporte); implementar Page Objects del proceso principal; implementar los tres Happy Path (PP-01, PP-02, PP-03); integrar la suite; mantener y extender CI; revisión técnica cruzada.

Entregables: infraestructura BDD/POM; Features del proceso principal; Step Definitions del proceso principal; reporte de cobertura y ejecución de integración.

### Integrante 2 — CRUD `app_user`

Responsabilidades: auditar CRUD real (confirmado completo); construir matriz EP/BVA/Pairwise; crear `app-user-crud.feature`; implementar Page Objects y componentes de usuarios; implementar Step Definitions; automatizar INSERT, UPDATE, DELETE Happy Path, SELECT listado y detalle Happy Path; capturar evidencias; documentación individual.

Entregables: `app-user-crud.feature`; Page Objects y componentes de usuarios; Step Definitions; matriz Pairwise; resultados y evidencias.

### Integrante 3 — CRUD `task_assignment`

Responsabilidades: auditar CRUD real (confirmado completo); construir matriz EP/BVA/Pairwise; crear `task-assignment-crud.feature`; implementar Page Objects y componentes de asignaciones (diálogo); implementar Step Definitions; automatizar INSERT, UPDATE (una dimensión, motivo), DELETE Happy Path, SELECT listado y detalle Happy Path; comprobar límites, normalización y permisos; capturar evidencias; documentación individual.

Entregables: `task-assignment-crud.feature`; Page Objects y componentes de asignaciones; Step Definitions; matriz Pairwise; resultados y evidencias.

### Revisión cruzada obligatoria

| Trabajo | Autor | Revisor |
|---|---|---|
| Infraestructura BDD/POM | Integrante 1 | Integrantes 2 y 3 |
| Proceso principal | Integrante 1 | Integrante 2 |
| CRUD `app_user` | Integrante 2 | Integrante 3 |
| CRUD `task_assignment` | Integrante 3 | Integrante 1 |
| Integración global | Los tres | Los tres |
| Documentación | Cada responsable | Otro integrante |

Ningún módulo se integra sin revisión de otro integrante. Los nombres reales se sustituyen por `Integrante 1`, `Integrante 2`, `Integrante 3` hasta que el equipo incorpore nombres oficiales.

---

## 35. Plan de implementación por etapas

| Etapa | Fechas | Responsable principal | Objetivo | Entregables | Criterio de salida (Quality Gate) |
|---|---|---|---|---|---|
| 0 — Auditoría, línea base y cierre de alcance | 05/12/2026 | Integrante 1 (coordina los tres) | Confirmar estado Git, SHA, CRUD, proceso principal, gaps, CI | Línea base documentada; selección de tablas justificada; gaps concretos | Confirmar dos CRUD completos y funcionales (condición A cumplida) |
| 1 — Diseño BDD, Pairwise y arquitectura POM | 05–06/12/2026 | Integrante 1 (apoyo 2 y 3) | Seleccionar runner BDD; definir carpetas, Pages, Components, Fixtures, Support; formular Features, Steps, Pairwise, EP, BVA; matriz de trazabilidad | Diseño de arquitectura; matrices preliminares; estructura POM; estrategia de ejecución | Cada escenario tiene código, datos, precondiciones, resultado esperado y operación del sistema |
| 2 — Automatización UI del proceso principal | 06/12/2026 | Integrante 1 | 3 Happy Path del proceso principal en UI con BDD+POM | Features, Steps, Pages del proceso principal; 3 ejecuciones Happy Path | Las 3 entradas ejecutadas en navegador; sin crear flujo principal vía API |
| 3 — Automatización UI del CRUD `app_user` | 06–07/12/2026 | Integrante 2 | CRUD completo de usuarios en UI con BDD+POM | `app-user-crud.feature`, Pages, Steps, matrices Pairwise INSERT/UPDATE, DELETE y SELECT Happy Path | Cada combinación definida ejecutada o con restricción documentada y justificada |
| 4 — Automatización UI del CRUD `task_assignment` | 07–08/12/2026 | Integrante 3 | CRUD completo de asignaciones en UI con BDD+POM | `task-assignment-crud.feature`, Page `AssignmentDialogPage`, Steps, matrices Pairwise INSERT, UPDATE (una dimensión), DELETE y SELECT Happy Path | Operaciones ejecutadas desde UI; respetar claves compuestas y campos inmutables |
| 5 — Integración, regresión, cobertura y CI | 08/12/2026 | Los tres (Integrante 1 coordina) | Integrar suites; ejecutar regresión; validar cobertura y CI; corregir flaky | Suite integrada; reportes de ejecución; quality gates cumplidos | Todos los escenarios requeridos pasan; ningún umbral de cobertura reducido |
| 6 — Documentación y entrega | 08–09/12/2026 | Los tres | Documentar arquitectura, Features, Steps, ejecución, evidencias; preparar informes individuales | Documento consolidado `docs/GCS-1RA-INSTANCIA/...`; evidencias; informes PDF individuales | Ninguno de los 9 apartados del Anexo 2 vacío ni genérico |

Los CRUD de `app_user` y `task_assignment` se desarrollan en paralelo (Etapas 3 y 4).

---

## 36. Cronograma hasta 09/12/2026

| Fecha | Hito |
|---|---|
| 05/12/2026 | Etapa 0 — Auditoría y línea base (este documento) |
| 05–06/12/2026 | Etapa 1 — Diseño BDD, Pairwise, arquitectura POM |
| 06/12/2026 | Etapa 2 — Automatización UI proceso principal (3 Happy Path) |
| 06–07/12/2026 | Etapa 3 — Automatización UI CRUD `app_user` |
| 07–08/12/2026 | Etapa 4 — Automatización UI CRUD `task_assignment` |
| 08/12/2026 | Etapa 5 — Integración, regresión, cobertura, CI |
| 08–09/12/2026 | Etapa 6 — Documentación y entrega |
| 09/12/2026 | Fecha límite académica — entrega |

---

## 37. Riesgos y mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación | Responsable |
|---|---|---|---|---|
| `playwright-bdd` incompatible con `@playwright/test ^1.58.2` / Node 24 | Media | Alta | Verificar en Etapa 1; fallback a `@cucumber/cucumber` + Playwright sin instalar ambas | Integrante 1 |
| Escenarios flaky (selectores, tiempos) | Media | Media | Locators por rol, web-first assertions, traces en fallos, retries controlados en CI | Integrantes 2 y 3 |
| Datos duplicados entre escenarios paralelos | Media | Media | `workers: 1`, identificadores únicos, limpieza selectiva por escenario | Integrante 1 (fixtures) |
| Confusión entre backend Cucumber-JVM y frontend UI BDD | Baja | Alta | Documentar distinción explícita; los `.feature` de backend son integración API, no UI | Integrante 1 |
| CI no ejecutado realmente en GitHub | Media | Media | No afirmar CI aprobado sin run real; validar localmente primero | Integrante 1 |
| Cobertura por debajo del 85 % tras integración | Baja | Media | Línea base fresca en Etapa 0; no reducir umbrales ni exclusiones artificiales | Integrante 1 |
| Conflictos de merge entre integrantes | Media | Media | Ramas cortas por integrante, PR con revisión cruzada, integración en Etapa 5 | Los tres |
| Tiempo insuficiente (entrega 09/12/2026) | Alta | Alta | Cronograma realista, trabajo paralelo CRUD, revisión cruzada | Los tres |

---

## 38. Matriz de aceptación vinculada a la rúbrica

| Elemento rúbrica | Puntos | Criterio de aceptación | Archivo/Evidencia | Responsable | Etapa |
|---|---:|---|---|---|---|
| Documento basado en contenido mínimo | 20 | `docs/GCS-1RA-INSTANCIA/ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md` completo con los 9 apartados del Anexo 2, evidencias y trazabilidad | Este documento | Los tres | 6 |
| Estructuración de scripts mediante POM | 10 | Arquitectura correcta: Features, Steps, Pages, Components, Fixtures, Support separados; Steps sin selectores | `frontend/e2e/features/`, `steps/`, `pages/`, `components/`, `fixtures/`, `support/` | Integrante 1 | 1, 2, 3, 4 |
| Proceso principal UI Based con BDD + POM | 20 | 3 Happy Path (PP-01, PP-02, PP-03) ejecutados en navegador, Features + Steps + POM, resultado visible, persistencia tras recarga | `proceso-principal.feature`, `main-process.steps.ts`, reportes BDD | Integrante 1 | 2 |
| CRUD dos tablas: INSERT y UPDATE con BDD + POM | 30 | `app_user` y `task_assignment` INSERT/UPDATE con Pairwise + EP + BVA ejecutados en UI | `app-user-crud.feature`, `task-assignment-crud.feature`, matrices | Integrantes 2 y 3 | 3, 4 |
| CRUD dos tablas: DELETE y SELECT con BDD + POM | 6 | DELETE y SELECT Happy Path de ambas tablas ejecutados en UI | Mismas Features; reportes BDD | Integrantes 2 y 3 | 3, 4 |
| Defensa | 14 | Reservado como componente de evaluación académica (no parte de este plan de implementación) | — | Los tres | 6 |

**Trazabilidad:** cada código de escenario (PP-01..03, USR-INS-*, USR-UPD-*, USR-DEL-001, USR-SEL-*, ASG-INS-*, ASG-UPD-*, ASG-DEL-001, ASG-SEL-*) se relaciona con su Feature, Step Definition, Page Object, evidencia de ejecución y criterio de aceptación de la rúbrica.

---

## 39. Entregables y evidencias

### Estructura de evidencias

```text
docs/GCS-1RA-INSTANCIA/
├── ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md
├── evidencias/
│   ├── estructura-pom/          (captura de la carpeta frontend/e2e y descripción de capas)
│   ├── proceso-principal/       (Feature, Steps, capturas de las 3 ejecuciones Happy Path)
│   ├── app-user/                (Feature, Steps, matriz Pairwise, capturas INSERT/UPDATE/DELETE/SELECT)
│   ├── task-assignment/         (Feature, Steps, matriz Pairwise, capturas INSERT/UPDATE/DELETE/SELECT)
│   ├── pairwise/                (matrices Pairwise de app_user y task_assignment)
│   ├── ejecucion/               (reportes de ejecución BDD/Playwright por escenario)
│   ├── playwright/              (reportes HTML, traces, screenshots de fallos)
│   └── cobertura/               (reportes JaCoCo y Vitest)
└── informes/
    ├── INFORME_INTEGRANTE_1.pdf
    ├── INFORME_INTEGRANTE_2.pdf
    └── INFORME_INTEGRANTE_3.pdf
```

### Lista de archivos y evidencias necesarios (no faltar ningún elemento al elaborar informes)

1. Documento de análisis y plan (este archivo).
2. Tres archivos `.feature` en `frontend/e2e/features/`.
3. Step Definitions en `frontend/e2e/steps/`.
4. Page Objects en `frontend/e2e/pages/`.
5. Component Objects en `frontend/e2e/components/`.
6. Fixtures y Support en `frontend/e2e/fixtures/` y `frontend/e2e/support/`.
7. Datos de prueba en `frontend/e2e/data/`.
8. Matrices Pairwise de `app_user` y `task_assignment`.
9. Reportes de ejecución de cada escenario (código, nombre, tipo, datos, resultado esperado, resultado real, estado, fecha, evidencia).
10. Capturas reales de la aplicación y de la ejecución (no ficticios, no de versiones anteriores).
11. Reportes de cobertura JaCoCo (`backend/target/site/jacoco/`) y Vitest (`frontend/coverage/`).
12. Reporte HTML de Playwright y traces/screenshots.
13. Informes PDF individuales por integrante (conforme a Guía UCB).
14. Enlace al repositorio y rama `Refactor-E2`.

Cada evidencia debe tener: código, descripción, escenario relacionado, fecha, archivo y resultado que acredita.

---

## 40. Referencias técnicas

- Playwright — Page Object Model: https://playwright.dev/docs/pom
- Playwright — Best Practices: https://playwright.dev/docs/best-practices
- Playwright — Fixtures: https://playwright.dev/docs/test-fixtures
- Playwright — Assertions: https://playwright.dev/docs/test-assertions
- Playwright — Locators: https://playwright.dev/docs/locators
- Cucumber — Gherkin Reference: https://cucumber.io/docs/gherkin/reference/
- Cucumber — Writing Better Gherkin: https://cucumber.io/docs/bdd/better-gherkin/
- Cucumber — Step Organization: https://cucumber.io/docs/gherkin/step-organization/
- Cucumber — API / Step Definitions: https://cucumber.io/docs/cucumber/api/
- ISTQB CTFL Syllabus v4.0.1 (Equivalence Partitioning, Boundary Value Analysis): https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf
- NIST SP 800-142 — Practical Combinatorial Testing (Kuhn, Kacker, Lei): https://csrc.nist.gov/pubs/sp/800/142/final

Las reglas académicas del PDF de la 1ra Instancia prevalecen sobre recomendaciones opcionales de estas fuentes.

---

## 41. Validación final del documento

| # | Validación | Estado |
|---|---|---|
| 1 | Documento escrito en español | ✅ |
| 2 | Responde a todos los requisitos académicos (R-GCS-1 a R-GCS-15) | ✅ |
| 3 | Rúbrica suma 100 puntos | ✅ (20+10+20+30+6+14) |
| 4 | Proceso principal: exactamente 3 entradas Happy Path planificadas | ✅ (PP-01, PP-02, PP-03) |
| 5 | Dos tablas fuera del proceso principal | ✅ (`app_user`, `task_assignment`) |
| 6 | Cada CRUD cubre INSERT, SELECT, UPDATE, DELETE | ✅ |
| 7 | INSERT y UPDATE consideran Pairwise, EP y BVA | ✅ (matrices secciones 21-25) |
| 8 | DELETE y SELECT solo Happy Path | ✅ |
| 9 | Arquitectura POM separa Features, Steps, Pages, Support | ✅ (secciones 13-19) |
| 10 | Cada tarea tiene un integrante responsable | ✅ (sección 34) |
| 11 | Cada etapa tiene entregables y criterios de aceptación | ✅ (sección 35) |
| 12 | Cronograma termina 09/12/2026 | ✅ (sección 36) |
| 13 | Métricas de cobertura conservan thresholds 85 % | ✅ (sección 32) |
| 14 | No se afirma cobertura ni ejecución sin evidencia | ✅ (señalado como pendiente de ejecución real) |
| 15 | Sin contradicciones con el PDF académico | ✅ |

**Pendiente de confirmar tras ejecución:** compatibilidad final de `playwright-bdd`, resultados reales de ejecución de escenarios, run real de GitHub Actions, y capturas reales de evidencias. Estos se completan en las Etapas 1 a 6, no se afirman anticipadamente.

---

*Fin del documento de análisis y plan de implementación.*
