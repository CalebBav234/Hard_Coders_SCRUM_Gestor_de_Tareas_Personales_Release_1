# Arquitectura BDD + Gherkin + Playwright + POM

**Gestion de Calidad — 1ra Instancia — Etapa 1: Diseño BDD, Pairwise y arquitectura POM**  
**Proyecto:** Gestor de Tareas Personales — Release 1  
**Rama:** `Refactor-E2`  
**Fecha:** 05/12/2026  
**Idioma:** Espanol  

---

## 1. Resumen de la arquitectura

Se implementa una capa de automatización de pruebas UI Based sobre el frontend Angular existente, estructurada con Behavior Driven Development (BDD), Gherkin localizado en espanol y Page Object Model (POM). El runner BDD es `playwright-bdd`, que convierte archivos `.feature` en pruebas nativas de Playwright Test, reutilizando el runner, fixtures, reportes y configuracion ya instalados (`@playwright/test ^1.58.2`).

No se introduce un segundo runner BDD competidor. Las pruebas existentes de `frontend/e2e/` (imperativas, Playwright) continúan disponibles en un proyecto separado de la configuracion.

---

## 2. Decision del runner BDD

| Opcion | Decisión | Justificacion |
|---|---|---|
| `playwright-bdd` v9.2.1 | SELECCIONADO | Release estable; engines Node >=20; peerDependency `@playwright/test >=1.44`; compatible con Node 24.15.0 y Playwright 1.58.2 instalados. Reutiliza el runner actual sin introducir dependencia competidora. |
| `@cucumber/cucumber` + Playwright | FALLBACK (no instalado) | Solo se usaría si `playwright-bdd` fallara una comprobacion esencial de compatibilidad. No se instalan ambos runners. |

**Evidencia de compatibilidad:**
- `npm view playwright-bdd version engines peerDependencies` → `version: 9.2.1`, `engines: { node: '>=20' }`, `peerDependencies: { '@playwright/test': '>=1.44' }`.
- Entorno real: Node v24.15.0, `@playwright/test` 1.58.2.

**Instalacion:**
```
cd frontend
npm i -D --save-exact playwright-bdd@9.2.1
```

---

## 3. Estructura de carpetas

Toda la automatizacion UI Based vive bajo `frontend/e2e/`. Las carpetas nuevas creadas en la Etapa 1:

```text
frontend/e2e/
  features/
    smoke/
      smoke.feature
  steps/
    smoke.steps.ts
  pages/
    LoginPage.ts
  components/
    (vacio - lista para componentes compartidos)
  fixtures/
    test-fixtures.ts
  support/
    scenario-context.ts
    environment.ts
    hooks.ts
  data/
    process/
    app-user/
    task-assignment/
  generated/
    .gitignore               # ignora salida del generador bddgen
    .features-gen/           # salida de bddgen (no editar manualmente)
    playwright-report-smoke/ # reportes temporales de ejecucion local (no sobrescribir historico)
```

**Regla:** `generated/` y `.features-gen/` son salida del generador `bddgen`; no se editan manualmente y se añaden a `.gitignore`.

---

## 4. Responsabilidades de las capas

| Capa | Responsabilidad | Archivo ejemplo |
|---|---|---|
| `features/` | Definir comportamiento esperado con Gherkin (`# language: es`), vocabulario de negocio, escenarios declarativos. | `features/smoke/smoke.feature` |
| `steps/` | Vincular expresiones Gherkin con metodos de Page Objects. Sin locators, sin `page.locator`, sin `click`/`fill` directos. | `steps/smoke.steps.ts` |
| `pages/` | Encapsular una pagina/area funcional y centralizar sus locators. Un Page Object por area funcional real. | `pages/LoginPage.ts` |
| `components/` | Widgets compartidos reales con reutilización comprobada (navegacion, confirmacion, toast). No crear abstracciones innecesarias. | (vacio en Etapa 1) |
| `fixtures/` | Crear contexto de navegador aislado por escenario, autenticación y dependencias de cada escenario. | `fixtures/test-fixtures.ts` |
| `support/` | Contexto tipado del escenario, variables de entorno, hooks de ciclo de vida. | `support/scenario-context.ts`, `environment.ts`, `hooks.ts` |
| `data/` | Entradas deterministas, particiones y matrices Pairwise/EP/BVA. | `data/process/`, `data/app-user/`, `data/task-assignment/` |
| `generated/` | Artefactos del generador bddgen y reportes temporales. No editar manualmente. | `generated/.features-gen/` |

---

## 5. Reglas estrictas de POM

- Los Steps **no** contienen selectores CSS/XPath ni logica directa de interaccion DOM (`page.locator`, `getByRole`, `click`, `fill`).
- Los Steps invocan exclusivamente metodos de Page Objects.
- Los Page Objects centralizan los locators y las acciones de la pagina.
- No duplicar selectores en distintos escenarios.
- Evitar clases gigantes y un `BasePage` que concentre toda la aplicacion.
- TypeScript estricto, tipos explicitos; no `any` salvo justificacion concreta.
- No mezclar preparacion de datos con interaccion UI.
- Los fixtures crean un Browser Context aislado por escenario (nuevo `browserContext` + `page` por test).
- No guardar credenciales reales en codigo ni reportes (uso de variables de entorno `E2E_CHIEF_EMAIL`, `E2E_CHIEF_PASSWORD`).

---

## 6. Configuracion de Playwright (`frontend/playwright.config.ts`)

La configuracion define dos proyectos:

1. **`bdd`**: ejecuta pruebas generadas desde `.feature` mediante `defineBddProject` de `playwright-bdd`.
   - `features: 'e2e/features/**/*.feature'`
   - `steps: ['e2e/steps/**/*.ts', 'e2e/fixtures/test-fixtures.ts']`
   - `language: 'es'`
   - `outputDir: '.features-gen/bdd'` (fuera de `e2e/` para no solaparse con specs existentes)
   - `importTestFrom` no necesario (v9 detecta el `test` extendido incluido en `steps`).
2. **`e2e`**: ejecuta los specs E2E imperativos existentes (`testDir: './e2e'`), sin modificarlos.

Ambos proyectos usan `workers: 1`, `trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'`, `baseURL` desde `E2E_BASE_URL` (default `http://localhost:4200`).

El reporte HTML se escribe en `playwright-report/`. Para ejecuciones locales de la Etapa 1 se usa `--output e2e/generated/playwright-report-smoke` para no sobrescribir el reporte historico protegido (`frontend/playwright-report/index.html`).

---

## 7. Scripts de ejecución (`frontend/package.json`)

```json
"test:bdd:gen": "npx bddgen",
"test:bdd": "npx bddgen && npx playwright test bdd",
"test:bdd:smoke": "npx bddgen && npx playwright test bdd --output e2e/generated/playwright-report-smoke"
```

Secuencia de ejecucion:
1. `npm run test:bdd:gen` — genera pruebas Playwright desde los `.feature`.
2. `npm run test:bdd` — genera y ejecuta el proyecto BDD.
3. `npm run test:bdd:smoke` — genera y ejecuta el smoke con reporte en directorio temporal.

---

## 8. Prueba smoke de arquitectura

- **Feature:** `frontend/e2e/features/smoke/smoke.feature` (`# language: es`).
- **Page Object:** `frontend/e2e/pages/LoginPage.ts` (encapsula `/login`, campos Correo/Contraseña, botón Ingresar).
- **Step Definitions:** `frontend/e2e/steps/smoke.steps.ts` (invoca `LoginPage`; sin locators directos).
- **Resultado:** `1 passed` en Chromium real, navegando a `http://localhost:4200/login` y verificando visibilidad del formulario y habilitación del botón.

El smoke **no sustituye** los 3 Happy Path del proceso principal, ni el CRUD `app_user`, ni el CRUD `task_assignment` (implementados en Etapas 2, 3 y 4).

---

## 9. Fixtures, contexto y aislamiento

- `test-fixtures.ts`: fixture de Playwright por escenario con `browser.newContext()` + `context.newPage()` propio (aislamiento de Browser Context).
- `scenario-context.ts`: contexto tipado (`ScenarioContext`) con IDs creados (`projectId`, `stageId`, `activityId`, `taskId`, `subtaskId`, `workerUserId`, `createdUserId`, `authToken`, `chiefEmail`) y `reset()` en teardown.
- `environment.ts`: configuración central de URLs y credenciales mediante variables de entorno (`E2E_BASE_URL`, `E2E_API_URL`, `E2E_CHIEF_EMAIL`, `E2E_CHIEF_PASSWORD`).
- `workers: 1` para evitar colisiones de datos; paralelizarse solo despues de demostrar aislamiento.
- Limpieza por escenario (reset del contexto); no borrado masivo de tablas; respeto de claves foraneas.

---

## 10. Gherkin en espanol

Cada Feature inicia con `# language: es`. Se usan las palabras oficiales de Gherkin en espanol: `Caracteristica`, `Antecedentes`, `Regla`, `Escenario`, `Esquema del escenario`, `Ejemplos`, `Dado`, `Cuando`, `Entonces`, `Y`, `Pero`. Los escenarios describen comportamiento observable desde el usuario, sin detalles tecnicos (sin clics, IDs CSS, endpoints ni SQL).

---

## 11. Verificaciones realizadas en Etapa 1

| Verificacion | Resultado | Evidencia |
|---|---|---|
| `playwright-bdd` v9.2.1 compatible con Node 24.15.0 y @playwright/test 1.58.2 | PASS | `npm view playwright-bdd version engines peerDependencies` |
| Instalacion reproducible (`npm i -D --save-exact playwright-bdd@9.2.1`) | PASS | `frontend/package.json` devDependencies |
| TypeScript typecheck (`tsc --noEmit`) | PASS | sin errores |
| Generacion BDD (`bddgen`) | PASS | `frontend/.features-gen/bdd/` generado |
| Smoke BDD en Chromium real | PASS | `1 passed` (Feature → Step → Page Object → UI real) |
| Steps sin locators ni interaccion directa | PASS | `smoke.steps.ts` solo invoca `LoginPage` |
| Fixture aísla escenario sin secretos | PASS | `test-fixtures.ts` usa variables de entorno |
| No runner BDD duplicado | PASS | solo `playwright-bdd` |
| Tests preexistentes disponibles | PASS | proyecto `e2e` con specs existentes intacto |
| Ninguna logica de negocio ni DB modificada | PASS | solo archivos de infraestructura de tests |

---

## 12. Limitaciones y pasos pendientes

- El smoke solo valida la pagina de login (vista pública). No autentica como Jefe (requiere credenciales de prueba en variables de entorno y backend levantado).
- Las tres Features academicas (proceso principal, `app_user`, `task_assignment`) se implementan en Etapas 2, 3 y 4.
- La cobertura frontend Vitest no se pudo medir fresca en Etapa 0 (configuracion incluye specs de E2E); se resuelve en Etapa 5.
