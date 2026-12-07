# Reporte de integración, regresión, cobertura y CI — GCS 1ra Instancia

**Proyecto:** Gestor de Tareas Personales — Release 1
**Rama:** `Refactor-E2`
**Commit ejecutado:** `8ceee4b47b5dcd43960a68e801c8725879d99193` (`8ceee4b`, "feat:etapas 0-5 completadas", 05/12/2026 21:17 -04:00)
**Commit de la corrida UI:** `68591931aba910bb1cf7849fc63a797b0f8dbbda` (`6859193`, «Parte 6», 05/12/2026 23:06 -04:00), hijo de `8ceee4b`. Añade la reestructuración de los tres `.feature` y de sus specs en `frontend/.features-gen/`. Los escenarios con los mismos pasos se unieron en Esquemas del escenario con bloques `Ejemplos` etiquetados `@pairwise`, `@ep` o `@bva`, y se eliminaron 4 Step Definitions sin uso. No cambió el código de producto ni los Page Objects. La corrida (22:56) se hizo con estos cambios en el árbol de trabajo justo antes del commit; los archivos de `frontend/e2e` no cambiaron entre la corrida y el commit. El commit no toca `backend/`, `frontend/src`, `playwright.config.ts` ni las dependencias.
**Fecha de ejecución:** 05/12/2026: backend y Vitest de 22:04 a 22:06; suite UI de 22:56 a 22:59 (-04:00)
**Tipo de ejecución:** **local** (no es una ejecución de GitHub Actions)
**Elaborado en:** Etapa 6. Este documento era la salida esperada de la Etapa 5 y no existía en el repositorio.

---

> **Nota 07/12/2026:** después de esta corrida se corrigieron PW-01, PW-04, PW-08 y PP-OBS-1 (ver `ANALISIS_ALINEACION_RUBRICA.md` §9). En la verificación local hubo 57/57 BDD y 25/25 e2e, sin fallos. Este reporte se actualizará con la corrida oficial sobre el commit que incluya esos cambios; hasta entonces sus cifras describen `6859193`.

## 1. Entorno de la ejecución local

| Elemento | Valor |
|---|---|
| Sistema | Linux |
| Node | 22.22.3 (`npm ci` según `frontend/package-lock.json`) |
| JDK | Temurin 25.0.2. El `pom.xml` declara Java 21; CI usa Java 21. |
| Base de datos | PostgreSQL 18.6 en un contenedor Docker desechable, puerto 5432. BD `gestor_tareas_test` con las migraciones V001–V006 y los usuarios semilla, con **los mismos comandos** del job `e2e` de `.github/workflows/ec4-quality.yml`. No se usó la BD de desarrollo. |
| Backend | `target/gestor-tareas-backend-0.0.1-SNAPSHOT.jar --server.port=8081` contra `gestor_tareas_test` |
| Frontend | `ng serve --port 4200 --proxy-config proxy.conf.json` |
| Playwright | 1.58.2, playwright-bdd 9.2.1, Chromium "Desktop Chrome", `workers: 1`, `retries: 0` (local) |
| Credenciales | Por variables de entorno `E2E_*`; no se imprimen en logs ni evidencias |

**Configuración de evidencias:**
- Para guardar una captura por escenario se usó una configuración temporal (`frontend/playwright.evidence.config.ts`, ya **eliminada**). Importa `playwright.config.ts` sin cambios y solo sobrescribe:
  - `screenshot: 'on'` y `trace: 'off'`, para que no se guarden trazas con el login tecleado
  - los reporters `json` y `html`
  - `outputDir`, que apunta a `docs/GCS-1RA-INSTANCIA/evidencias/playwright/`
- El reporte histórico `frontend/playwright-report/index.html` **no se tocó**.
- `npx bddgen` regeneró los archivos versionados de `.features-gen/`:
  - los de `app-user-crud`, `task-assignment-crud` y `proceso-principal` cambian de verdad por la reestructuración de los Features y se dejaron regenerados;
  - en `smoke` la única diferencia era el separador de ruta (`\` → `/`, Windows → Linux), así que se restauró a HEAD con `git restore`.

**Incidencia con el reporte histórico (corregida):**
- Un `npx playwright test --list` lanzado con la configuración por defecto sobrescribió `frontend/playwright-report/index.html`.
- Se restauró de inmediato con `git restore`. Desde entonces los listados se lanzan con `--reporter=list`, y `git diff` confirma que el reporte histórico no cambió.

**Incidencia del entorno (corregida antes de la corrida oficial):**
- Un primer intento de UI falló en el login del Jefe. La causa: `mvn verify` (pruebas de integración del backend) vacía `app_user` en la misma BD.
- En CI no ocurre, porque cada job tiene su propio servicio PostgreSQL.
- Se recreó la BD con el procedimiento del job `e2e` y se repitió la corrida completa. Los artefactos de ese intento se eliminaron.

---

## 2. Matriz de integración: resultados

| Capa | Comando | Inicio–fin | Resultado | Evidencia |
|---|---|---|---|---|
| Backend: unitarias + integración API/BD + Cucumber-JVM | `mvn -B clean verify` | 22:05:01–22:05:44 | **412 tests, 0 fallos, 0 errores, 0 omitidos**. Cucumber: `19 Scenarios (19 passed)`. JaCoCo check: `All coverage checks have been met`. `BUILD SUCCESS`. | `evidencias/ejecucion/backend-mvn-verify_2026-12-05.log` |
| Frontend: unitarias Vitest + coverage-v8 | `npx ng test --watch=false --coverage` | 22:04:56–22:05:04 | **24 archivos, 377 tests PASS** | `evidencias/ejecucion/vitest-coverage_2026-12-05.log` |
| UI BDD (playwright-bdd, proyecto `bdd`), commit `6859193` | `npx bddgen && npx playwright test -c <config evidencias>` | 22:56:49–22:59:03 | **49 casos: 47 PASS, 2 FAIL** (USR-INS-001 y USR-INS-006), 0 skipped, 0 retries | `evidencias/playwright/resultados.json`, `report-html/`, `ejecucion/playwright-bdd-e2e_2026-12-05_2256.log` |
| UI E2E heredadas (proyecto `e2e`, imperativas, no BDD) | misma corrida | ídem | **25/25 PASS** | ídem |
| Repetición de los 2 fallos | `--repeat-each=3 -g "Ejemplos: #[16] @app_user @insert @pairwise"` | 22:59:20–22:59:31 | **6 ejecuciones: 6 PASS** | `evidencias/ejecucion/playwright-repeticion-USR-INS-001-006_2026-12-05_2256.log` |
| Corrida intermedia (Features reestructurados, antes de borrar 4 steps sin uso) | ídem | 22:42:56–22:45:09 y repetición 22:45 | 72/74; FAIL USR-INS-001 y USR-INS-006; repetición 5/6 | `evidencias/ejecucion/corrida-intermedia-2242/` |
| Corrida previa (`8ceee4b` sin cambios, 35 definiciones de escenario) | ídem | 22:09:07–22:11:36 y repetición 22:12 | 72/74; FAIL USR-INS-005 y USR-INS-006; repetición 5/6 | `evidencias/ejecucion/corrida-previa-8ceee4b-2209/` |

**Totales de Playwright** (`stats` del reporter JSON): `expected 72`, `unexpected 2`, `flaky 0`, `skipped 0`, duración 132,7 s.

> Las 412 pruebas del backend y las 377 de Vitest **no son pruebas UI BDD**. Se reportan como regresión y no se suman a los escenarios BDD.

### 2.1 UI BDD por tabla y operación

| Tabla / proceso | Operación | Casos | PASS | FAIL | NO EJECUTADO |
|---|---|---|---|---|---|
| Proceso principal | Crear jerarquía (PP-01..03) | 3 | 3 | 0 | 0 |
| `app_user` | INSERT | 14 | 12 | 2 | 0 |
| `app_user` | UPDATE | 10 | 10 | 0 | 0 |
| `app_user` | DELETE | 1 | 1 | 0 | 0 |
| `app_user` | SELECT listado / individual | 2 | 2 | 0 | 0 |
| `task_assignment` | INSERT | 8 | 8 | 0 | 0 (ASG-INS-005/006 del plan: no automatizables desde la UI, ver §4) |
| `task_assignment` | UPDATE | 7 | 7 | 0 | 0 |
| `task_assignment` | DELETE | 1 | 1 | 0 | 0 |
| `task_assignment` | SELECT listado / individual | 2 | 2 | 0 | 0 |
| Smoke de arquitectura | Login visible | 1 | 1 | 0 | 0 |
| **Total** | | **49** | **47** | **2** | **0** |

El detalle por escenario (código, datos, esperado, real, SHA, captura) está en el apartado 7 de cada informe individual (`informes/`) y en `evidencias/README.md`.

### 2.2 Fallos: análisis

| Código | Paso que falla | Error real | Diagnóstico | Clasificación |
|---|---|---|---|---|
| USR-INS-001 (Ejemplos #1) | `el nuevo usuario puede iniciar sesión…` → `LoginPage.login` (`pages/LoginPage.ts:28`) | `expect(page).not.toHaveURL(/\/login/)`: la página sigue en `/login` tras 10 s | El usuario se creó (pasos anteriores en verde). Después de "Salir", el ingreso con el usuario nuevo no salió de `/login`: el formulario se volvía a pintar mientras se escribía el correo. | Defecto del script (carrera en el login) |
| USR-INS-006 (Ejemplos #6) | ídem | ídem | Mismo síntoma que USR-INS-001 | Defecto del script (carrera en el login) |

**Repetición y comparación con la corrida previa:**
- Repetidas por separado 3 veces, las dos filas pasaron 6/6. En la corrida intermedia fallaron las mismas filas y la repetición dio 5/6.
- En la corrida previa sobre `8ceee4b` sin cambios fallaron otras filas del mismo esquema: USR-INS-005, por la lectura del cuerpo HTTP (`response.json: … No data found for resource`), y USR-INS-006, por el mismo login.
- Los fallos se reproducen en la corrida completa pero no por separado, y las filas afectadas no son siempre las mismas. El esquema Pairwise de INSERT no se modificó en la reestructuración. No hay evidencia de un defecto del producto (el usuario se crea en todos los casos) ni de un efecto de la reestructuración. La causa raíz no se investigó.
- El estado oficial de ambos casos en la corrida vigente es **FAIL**.
- Corrección recomendada: `ANALISIS_ALINEACION_RUBRICA.md`, hallazgo PW-08.

---

## 3. Cobertura

Las cifras salen de los reportes generados el 05/12/2026 sobre el commit `8ceee4b` (backend y Vitest; la reestructuración de los `.feature` no afecta a estas suites). Desde el 01/12/2026 (`bfbcfef`) no hubo cambios en `backend/src` ni en `frontend/src`.

### 3.1 Backend: JaCoCo 0.8.15 (`mvn -B clean verify`)

| Métrica | Cubiertas | Perdidas | % | Umbral (`backend/pom.xml`) | Estado |
|---|---|---|---|---|---|
| LINE | 2820 | 144 | **95,14 %** | ≥ 85 % | Cumple |
| BRANCH | 642 | 111 | **85,26 %** | ≥ 85 % | Cumple (margen estrecho: 0,26 pp) |
| INSTRUCTION | 13784 | 1078 | 92,75 % | — | Informativo |
| METHOD | 954 | 76 | 92,62 % | — | Informativo |

- **Fuente:** `evidencias/cobertura/jacoco/jacoco.csv` e `index.html` (copia de `backend/target/site/jacoco/`). Captura: `evidencias/cobertura/COV-01_jacoco_index.png`.
- Se usó `clean` para que `jacoco.exec` corresponda a **una sola** sesión. El reporte local anterior (01/12) acumulaba 7 sesiones.

### 3.2 Frontend: Vitest 4.1.12 + coverage-v8

| Métrica | Cubiertas / total | % | Umbral (`frontend/vitest.config.ts`) | Estado |
|---|---|---|---|---|
| Statements | 3979 / 4274 | **93,09 %** | ≥ 85 % | Cumple |
| Branches | 1207 / 1356 | **89,01 %** | ≥ 85 % | Cumple |
| Functions | 598 / 683 | **87,55 %** | ≥ 85 % | Cumple |
| Lines | 3090 / 3275 | **94,35 %** | ≥ 85 % | Cumple |

**Fuente:** `evidencias/cobertura/vitest/index.html`, `coverage-final.json` y el resumen `text-summary` del log. Captura: `evidencias/cobertura/COV-02_vitest_index.png`.

> La cobertura mide el código de producción ejercitado por las pruebas **unitarias y de integración** (JaCoCo y Vitest). Las pruebas UI BDD no generan cobertura instrumentada en este proyecto. El número de escenarios BDD no equivale a cobertura.

---

## 4. Casos del plan no ejecutables desde la UI

| Código (plan) | Motivo | Cobertura alternativa (no UI) | Estado UI |
|---|---|---|---|
| ASG-INS-005: trabajador inactivo | El `<select>` solo lista trabajadores activos | Reglas de `AssignmentPolicy` en las pruebas del backend (parte de las 412) | NO EJECUTADO (restricción UI) |
| ASG-INS-006: duplicado | El trabajador ya asignado desaparece del `<select>` | Clave compuesta `(task_id, worker_user_id)` y pruebas del backend | NO EJECUTADO (restricción UI) |
| `app_user`: correo de 255 / nombres de 101 caracteres | `maxlength` del input | Validaciones de backend (`@Size`) | NO EJECUTADO (restricción UI) |

---

## 5. GitHub Actions: `ec4-quality.yml`

| Aspecto | Estado verificado en el archivo |
|---|---|
| Disparadores | `push` y `pull_request` sobre `Refactor-E2`, y `workflow_dispatch` |
| Jobs | `backend` (Postgres 18, migraciones, `mvn -B verify` con JaCoCo check); `frontend` (Node 24, `ng test --coverage` con umbrales y build de producción); `e2e` (seed, jar, Chromium, `npx bddgen` + `npx playwright test` con todos los proyectos, artefactos); `quality-gate` (falla si algún job falla o se cancela) |
| BDD en CI | Sí, desde el commit `8ceee4b` (pasos "Generate BDD tests" y "Run Playwright BDD UI + E2E regression") |
| Reintentos en CI | `retries: process.env.CI ? 1 : 0`. Un fallo intermitente como los de §2.2 aparecería en CI como *flaky*. |
| Secretos | Las credenciales de prueba y el secreto JWT están en claro en el YAML. Recomendación SEC-01 en `ANALISIS_ALINEACION_RUBRICA.md`. |
| **Run real de GitHub Actions** | **PENDIENTE**: no se pudo consultar ningún run desde este entorno (no hay `gh` CLI ni acceso autenticado). **No se afirma CI verde.** El commit `8ceee4b` coincide con `origin/Refactor-E2` según la copia local, así que el push habría disparado el workflow, pero su resultado no está verificado. |

Para cerrar este punto, un integrante con acceso debe abrir `Actions → EC4 Quality Gate` en GitHub, localizar el run del commit `8ceee4b` y registrar aquí la conclusión de cada job y sus artefactos.

---

## 6. Ejecuciones históricas (no son la corrida oficial)

| Artefacto | Fecha | Resultado | Por qué no se usa como resultado oficial |
|---|---|---|---|
| `frontend/playwright-report/index.html` | 05/12/2026 21:03:25 | 74/74 passed (49 BDD + 25 e2e), en el equipo Windows de un integrante | Se generó **antes** del commit `8ceee4b` (21:17); no se puede atribuir a ese SHA |
| `frontend/docs/GCS-1RA-INSTANCIA/evidencias/task-assignment/playwright-report/` | 05/12/2026, ≈10:30–10:40 | 8 fallos de task-assignment (estado "Selecciona un proyecto") | Intento anterior a la corrección. Se guardó en una ruta relativa equivocada (`frontend/docs/...`). Se conservan `error-context.md` y `test-failed-1.png`. Sus 8 `trace.zip` y la carpeta `.playwright-artifacts-8/traces/` (84 archivos) contenían la contraseña de prueba: se retiraron en el commit `6859193`. Siguen en el historial de git (`8ceee4b`). |
| `evidencias/ejecucion/corrida-previa-8ceee4b-2209/` | 05/12/2026 22:09–22:12 | 72/74 (USR-INS-005/006 FAIL); repetición 5/6 | Válida para `8ceee4b` sin cambios; quedó sustituida por la corrida sobre los Features reestructurados |
| `evidencias/ejecucion/corrida-intermedia-2242/` | 05/12/2026 22:42–22:46 | 72/74 (USR-INS-001/006 FAIL); repetición 5/6 | Features ya reestructurados, pero con 4 Step Definitions sin uso que después se borraron |
| `docs/GCS-1RA-INSTANCIA/evidencias/bdd-ui-run.log`, `bdd-ui-full.log` | 05/12/2026 | Truncados en 33/49 y 19/49; sin veredictos | No contienen resultados |
| `docs/GCS-1RA-INSTANCIA/evidencias/app-user/screenshots/*.png` | 05/12/2026 ≈08:51 (según los correos con marca de tiempo) | 27 capturas de app_user | Anteriores a `8ceee4b`. Se conservan como históricas; las vigentes están en `evidencias/app-user/<CÓDIGO>.png`. |

---

## 7. Veredicto de la Etapa 5 (reconstruido en la Etapa 6)

| Criterio | Estado |
|---|---|
| Suite BDD completa ejecutada sobre un SHA identificado | Cumple (local, commit `6859193`; backend y Vitest sobre `8ceee4b`, sin cambios en su código) |
| Todos los escenarios con resultado explícito | Cumple (47 PASS, 2 FAIL) |
| Sin fallos | **No cumple**: 2 FAIL intermitentes por defectos de script (PW-08) |
| JaCoCo LINE/BRANCH ≥ 85 % | Cumple (95,14 / 85,26) |
| Vitest St/Br/Fn/Li ≥ 85 % | Cumple (93,09 / 89,01 / 87,55 / 94,35) |
| Run real de CI verde | **PENDIENTE** |

**Resultado: APROBADO CON OBSERVACIONES.** Pendientes:
- la flakiness PW-08;
- hacer push del commit `6859193`;
- la verificación del run de GitHub Actions.
