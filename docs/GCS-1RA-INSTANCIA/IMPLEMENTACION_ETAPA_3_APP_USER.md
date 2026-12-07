# IMPLEMENTACIÓN ETAPA 3 — CRUD `app_user` (UI)

**Gestión de Calidad — 1ra Instancia — Etapa 3: Automatización UI del CRUD `app_user`**  
**Proyecto:** Gestor de Tareas Personales — Release 1  
**Rama:** `Refactor-E2` (no se cambió de rama)  
**Fecha:** 05/12/2026  
**Idioma:** Espanol  
**Responsable principal:** Integrante 2 — **Revisor cruzado:** Integrante 3  
**Ventana del plan:** 06–07/12/2026

---

## 0. Resumen ejecutivo

Se automatizó el CRUD completo de `app_user` desde la UI con Gherkin + Playwright + POM, ejecutado contra `gestor_tareas_test` (PostgreSQL 18, nunca `gestor_tareas` de desarrollo).

**Resultado final: 27 de 27 escenarios PASS (100 %).** No se modificó lógica de producto ni de backend para hacer pasar las pruebas. No hay regresiones en el conjunto existente (smoke + pruebas imperativas de usuario).

---

## 1. Auditoría de atributos y validaciones (revalidada en código actual)

Se auditó `UserController`, `UserRequests`, `UserResponses`, `CreateUserCommand`, `UpdateUserCommand`, `UserCommandService`, `UserAccount` y migración `V004__project_management_model.sql`.

| Atributo | Reglas reales (backend) | Límite real verificado | Editable en UPDATE |
|---|---|---|---|
| `email` | `@NotBlank`, `@Email`, `@Size(max=254)`; normalización `lower(btrim(email))`; `CHECK email = lower(btrim(email)) AND email LIKE '_%@_%'`; `uq_app_user_email` | **máximo 254** (total). Nota UI: validador de email de Angular limita parte local a 64 caracteres, por lo que un email de 254 se prueba con parte local = 64 y resto en dominio (etiquetas ≤ 63). | Sí (opcional; vacío = sin cambio) |
| `givenNames` | `@NotBlank`, `@Size(max=100)`; `requireName`: `strip`, obligatorio, `CHECK btrim ≥ 1` | **máximo 100** | Sí (opcional; vacío = sin cambio) |
| `familyNames` | `@NotBlank`, `@Size(max=100)`; idem nombres | **máximo 100** | Sí (opcional; vacío = sin cambio) |
| `password` | `@NotBlank`, `@Size(min=8, max=200)`; `requirePassword`: no vacío, `min 8`, `max 200 chars`, `max 72 bytes UTF-8` (BCrypt) | **mínimo 8**, **máximo 72 bytes** (72 ASCII). 73 bytes rechazado por backend ("no puede superar 72 bytes") | **No** (no está en `UpdateUserRequest`) |
| `is_chief`, `is_active`, `password_hash` | Atributos protegidos; no expuestos ni editables por este CRUD | — | **No** (sin mass assignment) |

**Hallazgo de auditoría:** el mensaje frontend dice "entre 8 y 200" pero el límite real aplicable es **72 bytes** (BCrypt). Se documentó como limitación en la sección 8.

Rutas auditadas: `GET/POST /users` (listado/creación), `GET/PUT /users/:userId` (detalle/edición), desactivación lógica vía `PATCH`/dialog en UI. Todas protegidas por `authGuard` + `chiefGuard`.

---

## 2. Modelo Pairwise (fuerza 2) y matrices EP/BVA

### 2.1 INSERT `app_user` — Pairwise válido

Factores válidos (derivados de reglas reales) y niveles:

| Factor | Nivel válido 1 | Nivel válido 2 | Nivel válido 3 |
|---|---|---|---|
| `email` | `válido_único` (único por ejecución) | `máximo_254` (254 chars, local=64) | — |
| `givenNames` | `válido` | `máximo_100` | — |
| `familyNames` | `válido` | `máximo_100` | — |
| `contraseña` | `nominal` | `mínimo_8` (8 chars) | `máximo_72_bytes` (72 bytes) |

Restricciones: `email_duplicado`, `email_formato_invalido`, `email_vacío`, `nombres_vacíos`, `apellidos_vacíos`, `contraseña < 8`, `contraseña > 72 bytes` se tratan como EP/BVA aislados (no se mezclan en el array válido porque el error esperado debe ser inequívoco). `email_maximo+1` (255) y `nombres_maximo+1` (101) son **imposibles desde la UI** (`maxlength` del input) y se registran como restricciones, no como casos.

### 2.2 Matriz Pairwise INSERT (strength 2)

Cobertura verificada mecánicamente: **30/30 pares (100 %)** con **7 casos** (ver `docs/GCS-1RA-INSTANCIA/evidencias/pairwise/cobertura-parejas.txt`).

| Caso | email | nombres | apellidos | contraseña | Resultado esperado |
|---|---|---|---|---|---|
| USR-INS-001 | válido_único | válido | válido | nominal | Creado (201) |
| USR-INS-002 | válido_único | máximo_100 | máximo_100 | mínimo_8 | Creado (201) |
| USR-INS-003 | máximo_254 | válido | máximo_100 | máximo_72_bytes | Creado (201) |
| USR-INS-004 | máximo_254 | máximo_100 | válido | nominal | Creado (201) |
| USR-INS-005 | válido_único | máximo_100 | válido | máximo_72_bytes | Creado (201) |
| USR-INS-006 | máximo_254 | válido | válido | mínimo_8 | Creado (201) |
| USR-INS-007 | válido_único | válido | máximo_100 | nominal | Creado (201) |

### 2.3 INSERT — EP / BVA dirigidos

| Código | Técnica | Caso | Resultado esperado |
|---|---|---|---|
| USR-INS-008 | EP | correo formato inválido | Rechazado, no se crea |
| USR-INS-009 | EP | correo duplicado (precondición: cuenta existente) | Rechazado, no se crea |
| USR-INS-010 | EP | correo vacío | Rechazado, no se crea |
| USR-INS-011 | EP | nombres vacíos/blancos | Rechazado, no se crea |
| USR-INS-012 | EP | apellidos vacíos/blancos | Rechazado, no se crea |
| USR-INS-013 | BVA | contraseña 7 (< 8) | Rechazado, no se crea |
| USR-INS-014 | BVA | contraseña 73 bytes (> 72) | Rechazado, no se crea |

Pares imposibles registrados: `email_maximo+1` (255) bloqueado por `maxlength="254"` del input; `nombres/apellidos_maximo+1` (101) bloqueado por `maxlength="100"`.

### 2.4 UPDATE `app_user` — Pairwise válido (campos editables: correo, nombres, apellidos)

| Factor | Nivel 1 | Nivel 2 |
|---|---|---|
| `email` | `válido_único` | `máximo_254` |
| `givenNames` | `válido` | `máximo_100` |
| `familyNames` | `válido` | `máximo_100` |

Cobertura: **12/12 pares (100 %)** con **4 casos**.

| Código | email | nombres | apellidos | Resultado esperado |
|---|---|---|---|---|
| USR-UPD-001 | válido_único | válido | válido | Guardado (200) |
| USR-UPD-002 | válido_único | máximo_100 | máximo_100 | Guardado (200) |
| USR-UPD-003 | máximo_254 | válido | máximo_100 | Guardado (200) |
| USR-UPD-004 | máximo_254 | máximo_100 | válido | Guardado (200) |

### 2.5 UPDATE — EP / BVA dirigidos (valores previos preservados)

| Código | Técnica | Caso | Resultado esperado |
|---|---|---|---|
| USR-UPD-005 | EP | correo inválido | Rechazado, valores previos preservados |
| USR-UPD-006 | EP | correo duplicado de otro | Rechazado, valores previos preservados |
| USR-UPD-007 | EP | nombres vacíos | Rechazado, valores previos preservados |
| USR-UPD-008 | EP | apellidos vacíos | Rechazado, valores previos preservados |
| USR-UPD-009 | BVA | correo máximo 254 | Guardado (200) |
| USR-UPD-010 | seguridad | formulario sin campos protegidos | Sin contraseña / rol Jefe / estado activo |

### 2.6 DELETE — Happy Path únicamente (desactivación lógica)

| Código | Técnica | Resultado esperado |
|---|---|---|
| USR-DEL-001 | Happy Path | Usuario activo → diálogo → confirmar → Inactivo → fila conserva → no puede iniciar sesión |

No se redactaron ni ejecutaron escenarios negativos de DELETE; no se describe como borrado físico.

### 2.7 SELECT — Happy Path únicamente

| Código | Técnica | Resultado esperado |
|---|---|---|
| USR-SEL-LIST-001 | Happy Path | Listado visible con usuarios de prueba; filas muestran nombres, apellidos, correo, estado; sin secretos |
| USR-SEL-DETAIL-001 | Happy Path | Detalle de usuario existente; muestra nombres, apellidos, correo, estado, rol; sin `password_hash`, contraseña ni token |

---

## 3. Evidencia de cobertura de pares

Verificación mecánica con script determinista (fuerza 2):

- INSERT: factores `[2 × 2 × 2 × 3]`, 30 pares requeridos, 7 casos generados, **100 % cubiertos**.
- UPDATE: factores `[2 × 2 × 2]`, 12 pares requeridos, 4 casos generados, **100 % cubiertos**.

Evidencia: `docs/GCS-1RA-INSTANCIA/evidencias/pairwise/cobertura-parejas.txt` (matriz + verificación de pares).

---

## 4. Escenarios y códigos

Total: **17 entradas Gherkin** (7 ejemplos Pairwise INSERT + 7 EP/BVA INSERT + 4 ejemplos Pairwise UPDATE + 6 EP/BVA/seguridad UPDATE + 1 DELETE + 2 SELECT) = **27 casos de ejecución** tras expansiÃ³n de los Esquemas del escenario.

Códigos: `USR-INS-001..007` (Pairwise), `USR-INS-008..014` (EP/BVA), `USR-UPD-001..004` (Pairwise), `USR-UPD-005..010` (EP/BVA/seguridad), `USR-DEL-001`, `USR-SEL-LIST-001`, `USR-SEL-DETAIL-001`.

Tags consistentes: `@app_user`, `@insert`/`@update`/`@delete`/`@select`, `@pairwise`/`@ep`/`@bva`/`@happy-path`/`@seguridad`, código individual (ej. `@USR-INS-001`).

---

## 5. Mapeo Feature → Step → Page Object

| Capa | Archivo | Responsabilidad |
|---|---|---|
| Feature | `frontend/e2e/features/app-user-crud.feature` | Gherkin en español, lenguaje de negocio, códigos y tags |
| Steps | `frontend/e2e/steps/app-user.steps.ts` | Orquestan POM; **sin locators directos** |
| Page: lista | `frontend/e2e/pages/UserListPage.ts` | `/users`, creación, editar/ver/desactivar por fila, diálogo de desactivación, toasts, estado |
| Page: formulario | `frontend/e2e/pages/UserFormPage.ts` | `/users/new`, campos correo/nombres/apellidos/contraseña, envío, toasts |
| Page: detalle | `frontend/e2e/pages/UserDetailPage.ts` | `/users/:userId`, campos visibles, verificación de no-secretos, desactivación |
| Page: edición | `frontend/e2e/pages/UserEditPage.ts` | `/users/:userId/edit`, correo/nombres/apellidos, goBack a detalle, resultado de edición |
| Componente | `frontend/e2e/components/ConfirmationDialogComponent.ts` | Diálogo "¿Desactivar a..." (confirmar/cancelar) |
| Fixtures | `frontend/e2e/fixtures/test-fixtures.ts` | `userListPage`, `userFormPage`, `userDetailPage`, `userEditPage`, `confirmationDialog` (aditivo) |
| Contexto | `frontend/e2e/support/scenario-context.ts` | Campos de usuario y edición (aditivo) |
| Auth | `frontend/e2e/pages/LoginPage.ts` | `logout()`, `attemptLogin()`, `expectRemainsOnLogin()` (aditivo) |

Todos los selectores residen en Pages/Components. Los Steps solo invocan métodos de POM.

---

## 6. Resultados reales de ejecución

Ejecución headless (Chromium), `workers: 1`, contra `gestor_tareas_test`, backend `localhost:8081`, frontend `localhost:4200`.

| Código | Nombre (resumido) | Técnica | Resultado |
|---|---|---|---|
| USR-INS-001 | Crear usuario (válido, válido, válido, nominal) | Pairwise | **PASS** |
| USR-INS-002 | Crear usuario (único, máx100, máx100, mín8) | Pairwise | **PASS** |
| USR-INS-003 | Crear usuario (máx254, válido, máx100, máx72B) | Pairwise | **PASS** |
| USR-INS-004 | Crear usuario (máx254, máx100, válido, nominal) | Pairwise | **PASS** |
| USR-INS-005 | Crear usuario (único, máx100, válido, máx72B) | Pairwise | **PASS** |
| USR-INS-006 | Crear usuario (máx254, válido, válido, mín8) | Pairwise | **PASS** |
| USR-INS-007 | Crear usuario (único, válido, máx100, nominal) | Pairwise | **PASS** |
| USR-INS-008 | Correo formato inválido | EP | **PASS** |
| USR-INS-009 | Correo duplicado (precondición) | EP | **PASS** |
| USR-INS-010 | Correo vacío | EP | **PASS** |
| USR-INS-011 | Nombres vacíos | EP | **PASS** |
| USR-INS-012 | Apellidos vacíos | EP | **PASS** |
| USR-INS-013 | Contraseña 7 (< 8) | BVA | **PASS** |
| USR-INS-014 | Contraseña 73 bytes (> 72) | BVA | **PASS** |
| USR-UPD-001 | Editar (único, válido, válido) | Pairwise | **PASS** |
| USR-UPD-002 | Editar (único, máx100, máx100) | Pairwise | **PASS** |
| USR-UPD-003 | Editar (máx254, válido, máx100) | Pairwise | **PASS** |
| USR-UPD-004 | Editar (máx254, máx100, válido) | Pairwise | **PASS** |
| USR-UPD-005 | Correo inválido en edición, conserva previos | EP | **PASS** |
| USR-UPD-006 | Correo duplicado de otro, conserva previos | EP | **PASS** |
| USR-UPD-007 | Nombres vacíos en edición, conserva previos | EP | **PASS** |
| USR-UPD-008 | Apellidos vacíos en edición, conserva previos | EP | **PASS** |
| USR-UPD-009 | Correo máximo 254 en edición | BVA | **PASS** |
| USR-UPD-010 | Sin campos protegidos en edición | seguridad | **PASS** |
| USR-DEL-001 | Desactivar usuario activo (lógico) | Happy Path | **PASS** |
| USR-SEL-LIST-001 | Listado visible con usuarios | Happy Path | **PASS** |
| USR-SEL-DETAIL-001 | Detalle de usuario existente | Happy Path | **PASS** |

**Total: 27 / 27 PASS.**

Cada escenario genera resultado identificable (código, técnica, datos/conjunto, esperado vs real, PASS/FAIL, fecha, entorno, referencia PO/Step). Capturas de éxito en `docs/GCS-1RA-INSTANCIA/evidencias/app-user/screenshots/` (27 capturas, una por escenario). Trazas en `retain-on-failure` (no hubo fallos).

---

## 7. Evidencias y enlaces

| Ruta | Contenido |
|---|---|
| `docs/GCS-1RA-INSTANCIA/evidencias/app-user/screenshots/` | 27 capturas de éxito (una por escenario) |
| `docs/GCS-1RA-INSTANCIA/evidencias/app-user/traces/` | trazas (disponibles si falla; `retain-on-failure`) |
| `docs/GCS-1RA-INSTANCIA/evidencias/pairwise/cobertura-parejas.txt` | matriz Pairwise + verificación 30/30 y 12/12 pares |
| `frontend/e2e/features/app-user-crud.feature` | Feature fuente |
| `frontend/e2e/steps/app-user.steps.ts` | Step Definitions fuente |
| `frontend/e2e/pages/UserListPage.ts`, `UserFormPage.ts`, `UserDetailPage.ts`, `UserEditPage.ts` | Page Objects fuente |
| `frontend/e2e/components/ConfirmationDialogComponent.ts` | Componente de diálogo fuente |
| `frontend/e2e/fixtures/test-fixtures.ts` | Fixtures actualizadas (aditivo) |
| `frontend/e2e/support/scenario-context.ts` | Contexto actualizado (aditivo) |
| `frontend/e2e/pages/LoginPage.ts` | LoginPage extendido (aditivo) |

Comandos de ejecución (desde `frontend/`):
```
E2E_CHIEF_EMAIL=e2e.chief.test@gestor.local E2E_CHIEF_PASSWORD=<secreto> \
E2E_BASE_URL=http://localhost:4200 E2E_API_URL=http://localhost:8081/api \
npx playwright test bdd --grep '@app_user'
```

**Nota sobre secretos:** ninguna contraseña, token ni `password_hash` se imprime en consola, traces, screenshots, reportes ni este documento. Las credenciales E2E viajan solo por variables de entorno y la cuenta de Jefe de prueba se insertó directamente en `gestor_tareas_test` (no se reutilizan cuentas reales ni de desarrollo).

---

## 8. Hallazgos, limitaciones y riesgos

| # | Hallazgo / limitación | Impacto |
|---|---|---|
| 1 | El validador de email de Angular limita la parte local a 64 caracteres; un email de 254 total solo es ingresable vía UI con parte local ≤ 64 y dominio largo (etiquetas ≤ 63). | El caso `máximo_254` se construyó con parte local = 64 y pasó validación UI + backend (254 totales). Documentado como restricción real, no como fallo. |
| 2 | Límite real de contraseña = **72 bytes** (BCrypt), aunque el mensaje frontend diga "entre 8 y 200". 73 bytes es rechazado por el backend. | BVA probó 72 bytes (OK) y 73 bytes (rechazado). Documentado como límite real sobre el plan. |
| 3 | `email_maximo+1` (255) y `nombres/apellidos_maximo+1` (101) son imposibles desde la UI por `maxlength` del input. | Registrados como restricciones de UI, no como casos de prueba. |
| 4 | El paso "el nuevo usuario puede iniciar sesión" requiere cerrar sesión del Jefe (`Salir`) antes de ir a `/login`, pues el `guestGuard` redirige a `/` si hay sesión activa. | Implementado mediante `LoginPage.logout()` + `login()`. |
| 5 | `user-create.spec.ts` (existente, imperativo) falla en este entorno porque espera el jefe `jefe@gestor.local` (seed de desarrollo), ausente en `gestor_tareas_test`. No es regresión de esta etapa; es una precarga de datos faltante en la BD de prueba. | No se insertaron cuentas sembradas compartidas (evitar reutilizar cuentas reales). Las pruebas de esta etapa usan su propio Jefe E2E. |

Riesgo: la base `gestor_tareas_test` persiste entre ejecuciones; los correos `válido_único` y `duplicado@test.local` se generan/manejan con sufijo único o idempotencia (400/409) para que los escenarios sean reproducibles y no dependan del orden.

---

## 9. Estado de regresión y Git

| Prueba | Resultado |
|---|---|
| Etapa 3 — CRUD `app_user` (27 escenarios) | **27 PASS** |
| Regresión — smoke BDD (login/navegación) | **PASS** |
| Regresión — `e2e/users/user-crud.spec.ts` (imperativo, 8 pruebas) | **8 PASS** |
| TypeScript / build del frontend | sin errores de compilación de los archivos tocados |
| Git | Rama `Refactor-E2`, sin commits ni pushes. Se preservaron todas las modificaciones preexistentes (`package.json`, `package-lock.json`, `playwright.config.ts`, `playwright-report/index.html`). |

Se ejecutó únicamente contra `gestor_tareas_test`. No se ejecutó CRUD sobre `gestor_tareas` de desarrollo ni producción. No se modificó producto de backend ni frontend.

---

## 10. Quality Gate — Etapa 3

| Criterio | Estado |
|---|---|
| CREATE, UPDATE, DELETE y SELECT probados desde UI | ✅ |
| INSERT y UPDATE con Pairwise válido (factores independientes) + EP + BVA | ✅ |
| Cobertura de pares calculada y verificada mecánicamente (no afirmada) | ✅ (100 % INSERT y UPDATE) |
| DELETE únicamente Happy Path, descrito como desactivación lógica | ✅ |
| SELECT listado y detalle Happy Path, sin secretos expuestos | ✅ |
| Sin secretos en UI/reportes; sin escalamiento de privilegios | ✅ |
| Steps libres de locators; POM centralizado | ✅ |
| Escenarios aislados, reproducibles, `workers: 1` | ✅ |
| Sin regresiones ni cambios de producto innecesarios | ✅ |

**Veredicto Etapa 3: APROBADO.** El CRUD de `app_user` está automatizado desde la UI con BDD + Playwright + POM, INSERT y UPDATE con cobertura Pairwise demostrada (100 %), DELETE y SELECT Happy Path, ejecutado contra `gestor_tareas_test`, sin regresiones y sin secretos expuestos.

---

*Fin del documento de implementación de la Etapa 3.*

---

## Adenda Etapa 6 (05/12/2026): verificación de evidencias

Esta adenda no modifica el texto anterior.

- **Pares de UPDATE.** No había un artefacto que demostrara los 12/12 pares de UPDATE: `evidencias/pairwise/cobertura-parejas.txt` solo cubre INSERT. Ahora `evidencias/pairwise/verificar_pares.py` lee las tablas `Ejemplos` reales y su salida (`evidencias/pairwise/verificacion-pares_2026-12-05.txt`) confirma **INSERT 30/30** y **UPDATE 12/12**.
- **Carpeta `traces/`.** No existe la carpeta `evidencias/app-user/traces/` citada en el README de evidencias.
- **Esquemas del escenario.** Los escenarios EP/BVA de INSERT con los mismos pasos (USR-INS-008, 010..014) se unieron en un esquema con un bloque `Ejemplos` `@ep` y otro `@bva`. USR-UPD-007/008 se unieron en otro esquema. Hay 12 definiciones de escenario y los 27 casos siguen igual, con los mismos códigos. Ver `ANALISIS_ALINEACION_RUBRICA.md` §4.3.
- **Corrida vigente.** Local, 05/12/2026 22:56, sobre el código del commit `6859193` (`8ceee4b` más los `.feature` reestructurados en esquemas y 4 Step Definitions sin uso eliminadas): **25/27 PASS y 2 FAIL** (USR-INS-001 y USR-INS-006, por la carrera en el login tras "Salir"). Repetidas por separado 3 veces, pasaron 6/6. En la corrida intermedia de 22:42 fallaron las mismas filas (repetición 5/6).
- **Corrida previa.** 22:09, sobre `8ceee4b` sin cambios: también 25/27, pero fallaron USR-INS-005 (lectura del cuerpo de la respuesta) y USR-INS-006 (login). Que cambien las filas que fallan confirma que son fallos intermitentes del script, no del producto. Detalle en `REPORTE_INTEGRACION_REGRESION_CI.md` §2.2.
- **Capturas.** Las vigentes son `evidencias/app-user/<CÓDIGO>.png`. Las de `evidencias/app-user/screenshots/` son anteriores al commit `8ceee4b` y se conservan como históricas.

---

## Adenda 07/12/2026: fallos intermitentes y PW-04 corregidos

- **Login tras «Salir» (USR-INS-001/006).** `LoginPage.login` comprueba lo tecleado antes de enviar y, si el formulario se recreó, reintenta el envío completo (`expect(...).toPass`). `logout` espera a que la red quede inactiva.
- **Cuerpo descartado (USR-INS-005).** El paso de alta lee el cuerpo en cuanto llega la respuesta y, si el navegador lo descartó, busca al usuario por la API.
- **PW-04.** «no se crea ningún usuario adicional» ahora verifica en todos los escenarios EP/BVA: mismo total de usuarios antes y después del intento, y 0 coincidencias del correo intentado (1 en USR-INS-009, donde el duplicado es la precondición).
- **Corrida oficial del 07/12/2026 sobre `db597f3`:** 27/27 PASS; el esquema USR-INS-001 (incluye USR-INS-006) repetido 5 veces, sin fallos (`evidencias/ejecucion/playwright-repeticion-x5_2026-12-07_0823.log`). Detalle en `ANALISIS_ALINEACION_RUBRICA.md` §9.
