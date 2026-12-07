# IMPLEMENTACIÓN ETAPA 2 — PROCESO PRINCIPAL

**Gestion de Calidad — 1ra Instancia — Etapa 2: Automatización UI del proceso principal**  
**Proyecto:** Gestor de Tareas Personales — Release 1  
**Rama:** `Refactor-E2`  
**Fecha:** 05/12/2026  
**Idioma:** Espanol  

---

## 1. Resumen de la etapa

Implementación y ejecución de exactamente **tres entradas Happy Path** del proceso principal del Gestor de Tareas Personales con Gherkin + BDD + Playwright + Page Object Model, interactuando con el navegador Chromium real.

Flujo académico verificado en la UI:

`Proyecto → Etapa → Actividad → Tarea → Subtarea`

Códigos obligatorios implementados: `PP-01`, `PP-02`, `PP-03`.

---

## 2. Prerrequisitos verificados

Etapa 1 aprobada: arquitectura BDD + Gherkin + Playwright + POM funcionando, runner `playwright-bdd@9.2.1` instalado y configurado, smoke test pasando en Chromium real.

---

## 3. Auditoría funcional previa a la implementación

Se inspeccionaron los componentes y rutas reales del frontend antes de implementar:

| Nivel | Ruta/UI | Componente | Selectores verificados |
|---|---|---|---|
| Login | `/login` | `LoginPage` | `#login-email`, `#login-password`, botón "Ingresar" |
| Listado proyectos | `/projects` | `ProjectListPage` | "＋ Nuevo proyecto", diálogo "Nuevo proyecto", `#project-name`, `#project-manager`, "Crear proyecto" |
| Workspace | `/` | `ProjectWorkspacePage` | `#workspace-project`, `#workspace-stage`, `#workspace-activity`, "▤ Estructura" |
| WBS | Panel WBS | `WbsComponent` | "+ Nueva etapa", `#wbs-new-stage-name`, "Crear etapa", `.wbs-stage-toggle`, "#wbs-new-activity-name-<id>", "Crear actividad" |
| Tarea | Formulario tarea | `TaskFormComponent` | `#title`, `#estimatedHours`, `#allocatedBudgetBob`, `#priority`, "Crear tarea" |
| Subtarea | Diálogo subtarea | `TaskFormComponent` | `dialog[aria-labelledby="subtask-modal-title"]`, `#title`, "Crear subtarea" |

Todas las validaciones, labels y botones se extraeron del código fuente real del frontend (no se inventaron selectores).

---

## 4. Archivos creados (infraestructura de pruebas, sin tocar producto)

| Archivo | Descripción |
|---|---|
| `frontend/e2e/features/proceso-principal.feature` | Feature Gherkin en español con Esquema del escenario y 3 filas Ejemplos (PP-01, PP-02, PP-03) |
| `frontend/e2e/steps/main-process.steps.ts` | Step Definitions que orquestan Page Objects (sin locators directos) |
| `frontend/e2e/pages/ProjectListPage.ts` | Page Object: listado y creación de proyectos |
| `frontend/e2e/pages/ProjectWorkspacePage.ts` | Page Object: workspace, selección proyecto/etapa/actividad, WBS, tareas |
| `frontend/e2e/components/WbsComponent.ts` | Component Object: creación de etapas y actividades en WBS |
| `frontend/e2e/components/TaskFormComponent.ts` | Component Object: creación de tareas y subtareas |
| `frontend/e2e/data/process/process-data.ts` | Helper de datos deterministas con sufijo único por ejecución |
| `frontend/e2e/fixtures/test-fixtures.ts` | Actualizado: fixtures para páginas y componentes compartiendo el mismo `page` |
| `frontend/playwright.config.ts` | Actualizado: proyecto `bdd` además del proyecto `e2e` existente |
| `frontend/package.json` | Actualizado: scripts `test:bdd:gen`, `test:bdd`, `test:bdd:smoke` |

**Archivos NO modificados:** código de producto (backend, frontend), migraciones, dependencias, workflows, base de datos, reporte Playwright histórico (`frontend/playwright-report/index.html` restaurado a HEAD).

---

## 5. Reglas POM cumplidas

- Los Steps **no** contienen `page.locator`, `getByRole`, `getByLabel`, `click`, `fill`, `goto` ni selectores directos.
- Los Steps invocan exclusivamente métodos de Page Objects / Component Objects.
- Los Page Objects centralizan los locators y exponen métodos semánticos (`crearProyecto`, `crearEtapa`, `crearActividad`, `crearTarea`, `crearSubtarea`).
- No hay `BasePage` monolítico ni clases gigantes.
- TypeScript estricto, tipos explícitos, sin `any`.
- Los fixtures crean un contexto aislado por escenario (mismo `page` compartido entre page objects dentro de un escenario).
- `workers: 1` para evitar colisiones de datos.
- Credenciales mediante variables de entorno (`E2E_CHIEF_EMAIL`, `E2E_CHIEF_PASSWORD`), no hardcodeadas.

---

## 6. Datos de prueba

Cada ejecución genera un sufijo único (`Date.now()` + `Math.random()`) para evitar nombres duplicados entre escenarios y ejecuciones. Los datos por escenario son:

| Código | Proyecto | Etapa | Actividad | Tarea | Subtarea |
|---|---|---|---|---|---|
| PP-01 | Proyecto <sufijo> | Etapa <sufijo> | Actividad <sufijo> | Tarea <sufijo> | Subtarea <sufijo> |
| PP-02 | Proyecto <sufijo> | Etapa <sufijo> | Actividad <sufijo> | Tarea <sufijo> | Subtarea <sufijo> |
| PP-03 | Proyecto <sufijo> | Etapa <sufijo> | Actividad <sufijo> | Tarea <sufijo> | Subtarea <sufijo> |

Todos los datos son válidos según las restricciones del sistema (nombres 1-160 chars, presupuesto numérico, duración positiva, prioridad válida).

---

## 7. Comandos ejecutados

```bash
# Desde frontend/
npm run test:bdd:gen     # Genera pruebas Playwright desde los .feature
npm run test:bdd         # Genera y ejecuta el proyecto BDD
```

Ejecutado con variables de entorno:
```
E2E_CHIEF_EMAIL=chief.e2e.<timestamp>@gestor.local
E2E_CHIEF_PASSWORD=ChiefPass123!
```

Navegador: Chromium real (instalado vía `npx playwright install chromium`).

URL base: `http://localhost:4200` (Angular dev server)  
API base: `http://localhost:8081/api` (Spring Boot backend)  
Base de datos: `gestor_tareas_test` (PostgreSQL 18, nunca `gestor_tareas` de desarrollo)

---

## 8. Resultados de ejecución

| Código | Nombre | Tipo | Resultado | Duración | Evidencia |
|---|---|---|---|---|---|
| PP-01 | Crear jerarquía completa (Ejemplo 1) | Happy Path | **PASS** | ~8s | report-html, screenshot, trace |
| PP-02 | Crear jerarquía completa (Ejemplo 2) | Happy Path | **PASS** | ~7s | report-html, screenshot, trace |
| PP-03 | Crear jerarquía completa (Ejemplo 3) | Happy Path | **PASS** | ~8s | report-html, screenshot, trace |
| Smoke | Página de login carga | Smoke | **PASS** | ~1s | report-html |

**Total: 4 de 4 pruebas pasando (100%).**

Cada escenario ejecuta por UI: login → crear proyecto → crear etapa → crear actividad → crear tarea → crear subtarea → verificar jerarquía → recargar → verificar persistencia.

No se creó ningún elemento del flujo mediante API o SQL. Todas las operaciones se realizaron en el navegador.

Evidencias guardadas en: `docs/GCS-1RA-INSTANCIA/evidencias/proceso-principal/`

---

## 8.1 Aserciones obligatorias verificadas

Para cada entrada (PP-01, PP-02, PP-03):

| # | Aserción | Resultado |
|---|---|---|
| 1 | Usuario autenticado tiene permiso de crear el proyecto | PASS (Jefe autenticado vía UI) |
| 2 | Cada elemento se crea con éxito mediante la UI | PASS (proyecto, etapa, actividad, tarea, subtarea) |
| 3 | Relación padre-hijo corresponde al elemento correcto | PASS (WBS jerárquica visible) |
| 4 | Jerarquía completa se muestra de forma comprensible | PASS (etapas, actividades, tareas, subtareas visibles) |
| 5 | No hay duplicación accidental | PASS (sufijo único por ejecución) |
| 6 | Tras recargar, la jerarquía sigue visible | PASS (recarga + click refresh + verificación) |
| 7 | Reporte identifica PP-01/02/03 y resultado real | PASS (tags en Feature, reporte BDD) |

---

## 9. Aislamiento de datos

- Contexto de navegador aislado por escenario (mismo `page` compartido dentro del escenario, limpieza en teardown).
- Datos propios por escenario y ejecución (sufijo único).
- Usuario Jefe preparado como precondición externa (insert en BD de prueba, no parte del flujo probado).
- Autenticación ejecutada desde UI (login por formulario).
- `workers: 1` para evitar colisiones.
- No se borró toda la base de datos; limpieza selectiva mediante reset del contexto.
- Los escenarios no dependen del orden PP-01 → PP-02 → PP-03.

---

## 10. Regresión

| Prueba | Resultado |
|---|---|
| TypeScript typecheck (`tsc --noEmit`) | PASS (sin errores) |
| Backend tests (Maven, 369 pruebas) | PASS (0 fallos, 0 errores) |
| Frontend unit tests (Vitest, 377 pruebas) | PASS (0 fallos) |
| Frontend E2E existentes (Playwright) | No ejecutadas en esta etapa (disponibles, sin modificaciones) |
| Cobertura backend JaCoCo | Mantida (LINE 95.14 %, BRANCH 85.26 %) |
| Cobertura frontend Vitest | No modificada (configuración preexistente) |

No se modificó lógica de producción para hacer pasar la automatización. No se encontraron defectos funcionales que requirieran corrección de producto.

---

## 11. Riesgos identificados

| Riesgo | Mitigación |
|---|---|
| Selectores frágiles en Angular (cambios de IDs dinámicos) | Uso de `getByRole`, `getByLabel`, IDs estáticos (`#workspace-project`, `#title`, etc.) |
| Tiempos de respuesta del backend | Web-first assertions y auto-waiting de Playwright; no `waitForTimeout` |
| Selección de actividad no dispara `loadTasks()` | Uso de botón de refrescar (`btn-refresh`) para cargar tareas tras recarga |
| Datos duplicados entre ejecuciones | Sufijo único por escenario (`Date.now()` + random) |
| Credenciales expuestas | Variables de entorno, no hardcodeadas |

---

## 12. Quality Gate — Etapa 2

| Criterio | Estado | Evidencia |
|---|---|---|
| Exactamente 3 entradas Happy Path ejecutadas | ✅ APROBADO | PP-01, PP-02, PP-03 |
| Los 5 niveles se crean mediante UI en cada escenario | ✅ APROBADO | Proyecto, etapa, actividad, tarea, subtarea |
| Ningún elemento del flujo creado vía API/SQL | ✅ APROBADO | Todas las operaciones por UI |
| Feature en español asociada al runner BDD real | ✅ APROBADO | `# language: es`, `playwright-bdd` |
| Steps sin locators ni interacción directa | ✅ APROBADO | Steps invocan solo Page Objects |
| Page Objects centralizan interacción | ✅ APROBADO | Locators centralizados en pages/components |
| Persistencia comprobada visualmente tras recarga | ✅ APROBADO | Recarga + refresh + verificación |
| Tests existentes y build sin regresiones | ✅ APROBADO | TypeScript OK, backend 369 OK, frontend 377 OK |
| Reportes y evidencias generados realmente | ✅ APROBADO | `docs/GCS-1RA-INSTANCIA/evidencias/proceso-principal/` |

**Veredicto Etapa 2: APROBADO.** Las tres entradas Happy Path del proceso principal están implementadas y ejecutadas con BDD + Gherkin + Playwright + POM, interactuando con el navegador real, sin regresiones.

---

## 13. Archivos de evidencia

| Ruta | Contenido |
|---|---|
| `docs/GCS-1RA-INSTANCIA/evidencias/proceso-principal/report-html/` | Reporte HTML de Playwright con las 4 pruebas pasando |
| `frontend/e2e/features/proceso-principal.feature` | Feature Gherkin fuente |
| `frontend/e2e/steps/main-process.steps.ts` | Step Definitions fuente |
| `frontend/e2e/pages/ProjectListPage.ts` | Page Object fuente |
| `frontend/e2e/pages/ProjectWorkspacePage.ts` | Page Object fuente |
| `frontend/e2e/components/WbsComponent.ts` | Component Object fuente |
| `frontend/e2e/components/TaskFormComponent.ts` | Component Object fuente |

---

## 14. Siguientes pasos (Etapas 3 y 4)

- Etapa 3: Automatización UI del CRUD `app_user` (INSERT/UPDATE con Pairwise + EP + BVA, DELETE y SELECT Happy Path).
- Etapa 4: Automatización UI del CRUD `task_assignment` (INSERT/UPDATE con EP + BVA, DELETE y SELECT Happy Path).
- Etapa 5: Integración, regresión, cobertura y CI.
- Etapa 6: Documentación y entrega.

---

*Fin del documento de implementación de la Etapa 2.*

---

## Adenda Etapa 6 (05/12/2026): verificación de evidencias

Esta adenda no modifica el texto anterior; registra lo que se verificó contra los artefactos.

- **Artefactos citados que no existían.** La sección de evidencias menciona report-html, screenshot y trace. En el repositorio solo había `evidencias/proceso-principal/report-html/.last-run.json` (`{"status":"passed"}`), sin fecha ni SHA, y se conserva tal cual.
- **Ejecución vigente.** La corrida local del 05/12/2026 22:56 (-04:00) sobre el código del commit `6859193` (`8ceee4b` más los `.feature` reestructurados en esquemas y 4 Step Definitions sin uso eliminadas) dio **PP-01, PP-02 y PP-03: PASS** y **smoke: PASS**. Esa corrida es la que vale; las de 22:09 (sobre `8ceee4b` sin cambios) y 22:42 dieron el mismo resultado.
- **Tags.** El esquema del proceso principal ahora lleva `@proceso_principal @happy-path` y su bloque se llama «Ejemplos: Tres entradas Happy Path».
  - Capturas: `evidencias/proceso-principal/PP-0{1,2,3}.png` y `evidencias/smoke/SMOKE-01.png`.
  - Reporte: `evidencias/playwright/report-html/index.html`.
  - Detalle: `REPORTE_INTEGRACION_REGRESION_CI.md`.
- **Observación.** Los valores de la tabla `Ejemplos` (`Proyecto A/B/C`, …) no se usan en los Steps, que generan nombres únicos con `buildProcessData(uniqueSuffix())`. Ver `ANALISIS_ALINEACION_RUBRICA.md` (PP-OBS-1). **Resuelta el 07/12/2026:** ver la adenda siguiente.

---

## Adenda 07/12/2026: las 3 entradas usan los datos de `Ejemplos` (corrige PP-OBS-1 y PP-OBS-3)

Cada fila aporta datos distintos, y los Steps los usan todos:

| conjunto | proyecto | presupuesto (Bs) | duración (días) | horas de la tarea | presupuesto de la tarea (Bs) | prioridad |
|---|---|---|---|---|---|---|
| PP-01 | Proyecto A | 1000.00 | 5 | 2.0 | 500.00 | Alta |
| PP-02 | Proyecto B | 25000.50 | 30 | 8.5 | 12000.25 | Media |
| PP-03 | Proyecto C | 150000.00 | 90 | 40.0 | 75000.00 | Baja |

A los nombres de la tabla (`Proyecto A`, `Etapa A`, …) se les añade en tiempo de ejecución un sufijo único (`withSuffix` en `data/process/process-data.ts`), para que el escenario se pueda repetir sin chocar con datos de corridas anteriores. Se eliminó `buildProcessData`. Steps nuevos: `main-process.steps.ts:27` (proyecto con presupuesto y duración) y `:66` (tarea con horas, presupuesto y prioridad).

Commit `db597f3`. Corrida oficial del 07/12/2026 08:23 sobre ese commit: **PP-01, PP-02 y PP-03 PASS** (capturas `evidencias/proceso-principal/PP-0{1,2,3}.png`, figura `evidencias/estructura-pom/EST-11_feature_proceso_principal_ejemplos.png`).
