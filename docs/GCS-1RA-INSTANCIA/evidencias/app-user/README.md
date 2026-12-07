# Evidencias — Etapa 3: CRUD `app_user` (UI)

**Etapa:** Automatización UI del CRUD `app_user` (Gherkin + Playwright + POM)  
**Rama:** `Refactor-E2` | **Fecha:** 05/12/2026 | **Entorno:** `gestor_tareas_test`, backend `localhost:8081`, frontend `localhost:4200`  
**Resultado:** 27 / 27 escenarios PASS (100 %) | **Regresión:** smoke + pruebas de usuario existentes PASS

## Estructura

| Ruta | Contenido |
|---|---|
| `screenshots/` | 27 capturas de éxito (una por escenario de `app-user-crud.feature`) |
| `traces/` | trazas de Playwright (`retain-on-failure`; sin fallos, por lo tanto sin trazas de error) |
| `../../pairwise/cobertura-parejas.txt` | matriz Pairwise determinista + verificación mecánica de pares (30/30 INSERT, 12/12 UPDATE) |
| `../../IMPLEMENTACION_ETAPA_3_APP_USER.md` | documentación completa de la etapa (auditoría, matrices, escenarios, resultados, calidad, riesgos) |
| `frontend/e2e/features/app-user-crud.feature` | feature Gherkin fuente |
| `frontend/e2e/steps/app-user.steps.ts` | step definitions fuente (sin locators) |
| `frontend/e2e/pages/` | Page Objects (`UserListPage`, `UserFormPage`, `UserDetailPage`, `UserEditPage`) |
| `frontend/e2e/components/ConfirmationDialogComponent.ts` | componente de diálogo de desactivación |

## Capturas de éxito (escenarios académicos clave)

| Escenario | Código | Técnica | Captura |
|---|---|---|---|
| Crear usuario (Pairwise) | USR-INS-001..007 | Pairwise | `screenshots/e2e-features-app-user-crud-*-ributos-Pairwise-Ejemplos-*-bdd.png` |
| Correo formato inválido | USR-INS-008 | EP | `...-formato-inválido-no-se-crea-bdd.png` |
| Correo duplicado | USR-INS-009 | EP | `...-condición-cuenta-existente--bdd.png` |
| Correo vacío | USR-INS-010 | EP | `...-ión-Correo-vacío-no-se-crea-bdd.png` |
| Nombres vacíos | USR-INS-011 | EP | `...-íos-o-en-blanco-no-se-crean-bdd.png` |
| Apellidos vacíos | USR-INS-012 | EP | `...-íos-o-en-blanco-no-se-crean-bdd.png` |
| Contraseña < 8 | USR-INS-013 | BVA | `...-o-del-mínimo-7-8-no-se-crea-bdd.png` |
| Contraseña > 72 bytes | USR-INS-014 | BVA | `...-e-de-bytes-73-72-no-se-crea-bdd.png` |
| Editar (Pairwise) | USR-UPD-001..004 | Pairwise | `screenshots/e2e-features-app-user-crud-*-campos-Pairwise-Ejemplos-*-bdd.png` |
| Correo inválido edición | USR-UPD-005 | EP | `...-y-conserva-valores-previos-bdd.png` |
| Correo duplicado edición | USR-UPD-006 | EP | `...-y-conserva-valores-previos-bdd.png` |
| Nombres vacíos edición | USR-UPD-007 | EP | `...-y-conservan-valores-previos-bdd.png` |
| Apellidos vacíos edición | USR-UPD-008 | EP | `...-y-conservan-valores-previos-bdd.png` |
| Correo máx 254 edición | USR-UPD-009 | BVA | `...-imo-válido-254-se-actualiza-bdd.png` |
| Campos protegidos | USR-UPD-010 | seguridad | `...-egidos-sin-mass-assignment--bdd.png` |
| Desactivar (lógico) | USR-DEL-001 | Happy Path | `...-la-UI-desactivación-lógica--bdd.png` |
| Listado | USR-SEL-LIST-001 | Happy Path | `...-s-apellidos-correo-y-estado-bdd.png` |
| Detalle | USR-SEL-DETAIL-001 | Happy Path | `...-uario-existente-desde-la-UI-bdd.png` |

## Comandos de ejecución

Desde `frontend/`:

```bash
npx bddgen                                                     # genera specs desde los .feature
E2E_CHIEF_EMAIL=<jefe-e2e> E2E_CHIEF_PASSWORD=<secreto> \
E2E_BASE_URL=http://localhost:4200 E2E_API_URL=http://localhost:8081/api \
npx playwright test bdd --grep '@app_user'                     # ejecuta el CRUD de app_user
```

**Importante:** ninguna contraseña, token ni `password_hash` aparece en capturas, traces, reportes ni este índice. Las credenciales viajan solo por variables de entorno.

## Cobertura Pairwise

- INSERT: 7 casos, 30/30 pares cubiertos (100 %).
- UPDATE: 4 casos, 12/12 pares cubiertos (100 %).
- Verificado mecánicamente con script determinista (ver `../../pairwise/cobertura-parejas.txt`).

## Estado del Quality Gate

Todos los criterios del Quality Gate de la Etapa 3 están APROBADOS (ver sección 10 de `IMPLEMENTACION_ETAPA_3_APP_USER.md`).

---

## Adenda Etapa 6 (05/12/2026)

- **Capturas.** Las capturas de `screenshots/` son anteriores al commit `8ceee4b`: los correos con marca de tiempo las sitúan hacia las 08:51 del 05/12. Las vigentes, una por código, son `../app-user/<CÓDIGO>.png`, de la corrida local del 05/12 22:56 con el código del commit `6859193` (Features reestructurados en esquemas y Step Definitions sin uso eliminadas).
- **Rutas citadas.** La carpeta `traces/` citada arriba no existe. La ruta correcta de Pairwise es `../pairwise/`.
- **Resultado vigente.** 25/27 PASS y 2 FAIL intermitentes (USR-INS-001 y USR-INS-006). Repetidas por separado: 6/6. En la corrida de 22:09 fallaron USR-INS-005 y USR-INS-006. Ver `../README.md` y `../../REPORTE_INTEGRACION_REGRESION_CI.md`. **07/12/2026:** la causa se corrigió en `db597f3` (27/27 en la corrida oficial del 07/12); ver `../../ANALISIS_ALINEACION_RUBRICA.md` §9.
