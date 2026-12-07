# Reporte de integración, regresión, cobertura y CI — GCS 1ra Instancia

**Proyecto:** Gestor de Tareas Personales — Release 1
**Rama:** `Refactor-E2`
**Commit de la corrida UI (oficial):** `db597f31bda20736ec58eeb92690126c33a18abf` (`db597f3`, «errores corregidos en PAIRWISEE2E,BVA», 07/12/2026 08:21 -04:00), sobre `50ff7ce` y `6859193`. Respecto de `6859193` cambia solo el código de pruebas UI (`frontend/e2e/**`, sus specs en `frontend/.features-gen/`, `verificar_pares.py`) y la documentación: Pairwise de `task_assignment` INSERT con 4 factores (PW-01), datos de `Ejemplos` usados en el proceso principal (PP-OBS-1/3), verificación real de «no se crea ningún usuario adicional» (PW-04) y eliminación de las causas de intermitencia (PW-08, PW-08b). No toca `backend/`, `frontend/src`, `playwright.config.ts` ni las dependencias. La corrida se hizo con el árbol de trabajo **limpio** en ese commit.
**Commit de backend y Vitest:** `8ceee4b` (05/12/2026). Su código de producto es idéntico en `db597f3` (ver §3).
**Fecha de ejecución:** suite UI el 07/12/2026 de 08:23:41 a 08:25:43; repetición de 08:25:54 a 08:29:44 (-04:00). Backend y Vitest el 05/12/2026 de 22:04 a 22:06.
**Tipo de ejecución:** **local** (no es una ejecución de GitHub Actions)
**Elaborado en:** Etapa 6; actualizado el 07/12/2026 con la corrida sobre `db597f3`. La corrida oficial anterior (05/12, `6859193`) se conserva como histórica (§6).

---

## 1. Entorno de la ejecución local

| Elemento | Valor |
|---|---|
| Sistema | Linux |
| Node | 22.22.3 (`npm ci` según `frontend/package-lock.json`) |
| JDK | Temurin 25.0.2. El `pom.xml` declara Java 21; CI usa Java 21. |
| Base de datos | PostgreSQL 18.6 en el contenedor Docker `gcs-e2e-pg`, puerto 5432, BD `gestor_tareas_test`. El contenedor se creó el 05/12 con las migraciones V001–V006 y los usuarios semilla, con **los mismos comandos** del job `e2e` de `.github/workflows/ec4-quality.yml`. Se reutilizó, así que contiene datos de corridas anteriores; las pruebas crean sus datos con sufijos únicos y no dependen de una BD vacía. No se usó la BD de desarrollo. |
| Backend | `mvn spring-boot:run` (puerto 8081) contra `gestor_tareas_test` con el rol `gestor_tareas_owner` |
| Frontend | `npm run start` (`ng serve` en el puerto 4200 con `proxy.conf.json`) |
| Playwright | 1.58.2, playwright-bdd 9.2.1, Chromium "Desktop Chrome", `workers: 1`, `retries: 0` (local), `E2E_SKIP_WEBSERVER=1` |
| Credenciales | Por variables de entorno `E2E_*`; no se imprimen en logs ni evidencias |

**Configuración de evidencias:**
- Para guardar una captura por escenario se usó una configuración temporal (`frontend/playwright.evidence.config.ts`, ya **eliminada**). Importa `playwright.config.ts` sin cambios y solo sobrescribe:
  - `screenshot: 'on'` y `trace: 'off'`, para que no se guarden trazas con el login tecleado
  - los reporters `json` y `html`
  - `outputDir`, que apunta a `docs/GCS-1RA-INSTANCIA/evidencias/playwright/`
- El reporte histórico `frontend/playwright-report/index.html` **no se tocó**: los listados se lanzan con `--reporter=list`.
- `npx bddgen` no modificó ningún archivo versionado: `git status frontend` quedó limpio tras la corrida.

**Incidencia del entorno (antes de la corrida, sin efecto en los resultados):**
- Tras un reinicio del equipo se arrancó por error el PostgreSQL del sistema, que ocupaba el puerto 5432 y no tiene la BD del proyecto (el backend fallaba con `password authentication failed`). Se detuvo y se arrancó `gcs-e2e-pg`.

---

## 2. Matriz de integración: resultados

| Capa | Comando | Inicio–fin | Resultado | Evidencia |
|---|---|---|---|---|
| Backend: unitarias + integración API/BD + Cucumber-JVM (05/12, `8ceee4b`) | `mvn -B clean verify` | 22:05:01–22:05:44 | **412 tests, 0 fallos, 0 errores, 0 omitidos**. Cucumber: `19 Scenarios (19 passed)`. JaCoCo check: `All coverage checks have been met`. `BUILD SUCCESS`. | `evidencias/ejecucion/backend-mvn-verify_2026-12-05.log` |
| Frontend: unitarias Vitest + coverage-v8 (05/12, `8ceee4b`) | `npx ng test --watch=false --coverage` | 22:04:56–22:05:04 | **24 archivos, 377 tests PASS** | `evidencias/ejecucion/vitest-coverage_2026-12-05.log` |
| UI BDD (playwright-bdd, proyecto `bdd`), commit `db597f3` | `npx bddgen && npx playwright test -c <config evidencias>` | 08:23:41–08:25:43 | **57 casos: 57 PASS, 0 FAIL**, 0 skipped, 0 retries | `evidencias/playwright/resultados.json`, `report-html/`, `ejecucion/playwright-bdd-e2e_2026-12-07_0823.log` |
| UI E2E heredadas (proyecto `e2e`, imperativas, no BDD) | misma corrida | ídem | **25/25 PASS** | ídem |
| Repetición de estabilidad: los esquemas que tuvieron fallos intermitentes | `npx playwright test --project=bdd --repeat-each=5 --grep "USR-INS-001\|USR-INS-006\|ASG-UPD-001\|ASG-INS-001"` | 08:25:54–08:29:44 | **125 ejecuciones (25 casos × 5): 125 PASS** | `evidencias/ejecucion/playwright-repeticion-x5_2026-12-07_0823.log` |
| Cobertura Pairwise | `python3 -I docs/GCS-1RA-INSTANCIA/evidencias/pairwise/verificar_pares.py frontend/e2e/features` | 07/12 | USR-INS 30/30, USR-UPD 12/12, **ASG-INS 44/44** pares | `evidencias/pairwise/verificacion-pares_2026-12-07.txt` |

**Totales de Playwright** (`stats` del reporter JSON): `expected 82`, `unexpected 0`, `flaky 0`, `skipped 0`, duración 122,0 s.

> Las 412 pruebas del backend y las 377 de Vitest **no son pruebas UI BDD**. Se reportan como regresión y no se suman a los escenarios BDD.

### 2.1 UI BDD por tabla y operación

| Tabla / proceso | Operación | Casos | PASS | FAIL | NO EJECUTADO |
|---|---|---|---|---|---|
| Proceso principal | Crear jerarquía (PP-01..03) | 3 | 3 | 0 | 0 |
| `app_user` | INSERT | 14 | 14 | 0 | 0 |
| `app_user` | UPDATE | 10 | 10 | 0 | 0 |
| `app_user` | DELETE | 1 | 1 | 0 | 0 |
| `app_user` | SELECT listado / individual | 2 | 2 | 0 | 0 |
| `task_assignment` | INSERT | 16 | 16 | 0 | 0 (ASG-INS-005/006 del plan: no automatizables desde la UI, ver §4) |
| `task_assignment` | UPDATE | 7 | 7 | 0 | 0 |
| `task_assignment` | DELETE | 1 | 1 | 0 | 0 |
| `task_assignment` | SELECT listado / individual | 2 | 2 | 0 | 0 |
| Smoke de arquitectura | Login visible | 1 | 1 | 0 | 0 |
| **Total** | | **57** | **57** | **0** | **0** |

`task_assignment` INSERT pasó de 8 a 16 casos: el esquema `@ASG-INS-001` tiene ahora 12 filas Pairwise (ASG-INS-001, 002, 003, 008 y las nuevas 011..018) y 2 BVA (009, 010), más ASG-INS-004 (501) y ASG-INS-007 (sin autorización). Las definiciones de escenario siguen siendo 23 y las Step Definitions son 97, todas usadas (`npx bddgen export --unused-steps`: 0).

El detalle por escenario (código, datos, esperado, real, SHA, captura) está en `evidencias/README.md` y en `informes/fuente/datos.json`.

### 2.2 Fallos de la corrida anterior y su corrección

La corrida oficial anterior (05/12, `6859193`) tuvo 2 FAIL intermitentes, USR-INS-001 y USR-INS-006 (el login del usuario nuevo tras «Salir» se quedaba en `/login`), y en la corrida previa del mismo día falló además USR-INS-005 (`response.json: … No data found for resource`). Durante la verificación del 07/12 apareció un tercer fallo esporádico en ASG-UPD-001. Las tres causas eran defectos del script, no del producto:

| ID | Causa | Corrección (`db597f3`) |
|---|---|---|
| PW-08 (login) | Tras «Salir», las peticiones en vuelo vuelven con 401 y el interceptor re-navega a `/login?returnUrl=…`, lo que recrea el formulario y borra lo tecleado | `LoginPage.login` comprueba los valores antes de enviar y reintenta el envío completo (`expect(...).toPass`); `logout` espera a que la red quede inactiva |
| PW-08 (cuerpo HTTP) | El cuerpo de la respuesta del alta se leía después de la navegación, cuando el navegador ya lo había descartado | Se lee en cuanto llega la respuesta; si falta, se consulta el usuario en la API |
| PW-08b (`assignedAt`) | El backend responde al POST con `Instant.now()` (nanosegundos) y PostgreSQL guarda microsegundos; si el redondeo cruza un milisegundo, el valor «previo» tomado del POST no coincide con el del PUT | El valor previo se toma de lo persistido (GET). La diferencia del backend no afecta a la UI y no se modificó |

Resultado: 57/57 en la corrida oficial y 125/125 en la repetición ×5 de los esquemas afectados.

---

## 3. Cobertura

Las cifras salen de los reportes generados el 05/12/2026 sobre el commit `8ceee4b`. Siguen vigentes para `db597f3`: `git diff --stat 8ceee4b db597f3 -- backend frontend/src` está vacío (los commits posteriores solo cambian pruebas UI y documentación). Desde el 01/12/2026 (`bfbcfef`) no hubo cambios en `backend/src` ni en `frontend/src`.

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

---

## 5. GitHub Actions: `ec4-quality.yml`

| Aspecto | Estado verificado en el archivo |
|---|---|
| Disparadores | `push` y `pull_request` sobre `Refactor-E2`, y `workflow_dispatch` |
| Jobs | `backend` (Postgres 18, migraciones, `mvn -B verify` con JaCoCo check); `frontend` (Node 24, `ng test --coverage` con umbrales y build de producción); `e2e` (seed, jar, Chromium, `npx bddgen` + `npx playwright test` con todos los proyectos, artefactos); `quality-gate` (falla si algún job falla o se cancela) |
| BDD en CI | Sí, desde el commit `8ceee4b` (pasos "Generate BDD tests" y "Run Playwright BDD UI + E2E regression") |
| Reintentos en CI | `retries: process.env.CI ? 1 : 0`. Un fallo intermitente aparecería en CI como *flaky*; en la corrida local de `db597f3` no hubo ninguno. |
| Secretos | Las credenciales de prueba y el secreto JWT están en claro en el YAML. Recomendación SEC-01 en `ANALISIS_ALINEACION_RUBRICA.md`. |
| **Run real de GitHub Actions** | **PENDIENTE**: no se pudo consultar ningún run desde este entorno (no hay `gh` CLI ni acceso autenticado). **No se afirma CI verde.** Al redactar esto, `db597f3` aún no estaba en `origin/Refactor-E2` (la rama local va 3 commits por delante), así que el workflow no se ha ejecutado sobre él. |

Para cerrar este punto: hacer push de la rama, abrir `Actions → EC4 Quality Gate` en GitHub, localizar el run del commit que contenga `db597f3` y registrar aquí la conclusión de cada job y sus artefactos.

---

## 6. Ejecuciones históricas (no son la corrida oficial)

| Artefacto | Fecha | Resultado | Por qué no se usa como resultado oficial |
|---|---|---|---|
| `evidencias/ejecucion/corrida-6859193-2256/` | 05/12/2026 22:56–22:59 | 72/74 (49 BDD: USR-INS-001/006 FAIL); repetición x3 6/6. Incluye la verificación de pares de ese commit (ASG-INS con un solo factor) | Era la corrida oficial hasta el 07/12; quedó sustituida por la de `db597f3`, que corrige PW-01, PW-04, PW-08 y PP-OBS-1 |
| `frontend/playwright-report/index.html` | 05/12/2026 21:03:25 | 74/74 passed (49 BDD + 25 e2e), en el equipo Windows de un integrante | Se generó **antes** del commit `8ceee4b` (21:17); no se puede atribuir a ese SHA |
| `frontend/docs/GCS-1RA-INSTANCIA/evidencias/task-assignment/playwright-report/` | 05/12/2026, ≈10:30–10:40 | 8 fallos de task-assignment (estado "Selecciona un proyecto") | Intento anterior a la corrección. Se guardó en una ruta relativa equivocada (`frontend/docs/...`). Se conservan `error-context.md` y `test-failed-1.png`. Sus 8 `trace.zip` y la carpeta `.playwright-artifacts-8/traces/` (84 archivos) contenían la contraseña de prueba: se retiraron en el commit `6859193`. Siguen en el historial de git (`8ceee4b`). |
| `evidencias/ejecucion/corrida-previa-8ceee4b-2209/` | 05/12/2026 22:09–22:12 | 72/74 (USR-INS-005/006 FAIL); repetición 5/6 | Válida para `8ceee4b` sin cambios |
| `evidencias/ejecucion/corrida-intermedia-2242/` | 05/12/2026 22:42–22:46 | 72/74 (USR-INS-001/006 FAIL); repetición 5/6 | Features ya reestructurados, pero con 4 Step Definitions sin uso que después se borraron |
| `docs/GCS-1RA-INSTANCIA/evidencias/bdd-ui-run.log`, `bdd-ui-full.log` | 05/12/2026 | Truncados en 33/49 y 19/49; sin veredictos | No contienen resultados |
| `docs/GCS-1RA-INSTANCIA/evidencias/app-user/screenshots/*.png` | 05/12/2026 ≈08:51 (según los correos con marca de tiempo) | 27 capturas de app_user | Anteriores a `8ceee4b`. Se conservan como históricas; las vigentes están en `evidencias/app-user/<CÓDIGO>.png`. |

---

## 7. Veredicto de la Etapa 5 (actualizado el 07/12/2026)

| Criterio | Estado |
|---|---|
| Suite BDD completa ejecutada sobre un SHA identificado | Cumple (local, commit `db597f3`; backend y Vitest sobre `8ceee4b`, con el mismo código de producto) |
| Todos los escenarios con resultado explícito | Cumple (57 PASS) |
| Sin fallos | Cumple: 57/57 BDD y 25/25 e2e; repetición ×5 de los esquemas que fueron intermitentes: 125/125 |
| Pairwise verificado en las 2 tablas | Cumple: `app_user` 30/30 y 12/12; `task_assignment` 44/44 |
| JaCoCo LINE/BRANCH ≥ 85 % | Cumple (95,14 / 85,26) |
| Vitest St/Br/Fn/Li ≥ 85 % | Cumple (93,09 / 89,01 / 87,55 / 94,35) |
| Run real de CI verde | **PENDIENTE** |

**Resultado: APROBADO, con un pendiente:** hacer push de la rama y verificar el run de GitHub Actions.
