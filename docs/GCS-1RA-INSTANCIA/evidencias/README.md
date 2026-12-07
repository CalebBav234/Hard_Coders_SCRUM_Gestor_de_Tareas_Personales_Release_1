# Índice de evidencias — GCS 1ra Instancia (Etapa 6)

**Ejecución de referencia:** Ejecución LOCAL (no GitHub Actions), 05/12/2026, Playwright 22:56–22:59 (-04:00)  
**Commits:** backend y Vitest sobre `8ceee4b47b5dcd43960a68e801c8725879d99193`; corrida UI sobre `68591931aba910bb1cf7849fc63a797b0f8dbbda` (rama `Refactor-E2`). El código ejecutado en la corrida UI es el del commit 6859193 («Parte 6», 05/12/2026 23:06 -04:00), hijo de 8ceee4b. Ese commit reestructura los tres .feature (escenarios con los mismos pasos unidos en Esquemas del escenario, con bloques Ejemplos etiquetados @pairwise/@ep/@bva), regenera sus specs en frontend/.features-gen, elimina 4 Step Definitions sin uso, retira las trazas con credenciales de frontend/docs y añade la documentación de la Etapa 6. No modifica backend/, frontend/src, playwright.config.ts ni las dependencias. La corrida (22:56) se hizo con esos cambios ya en el árbol de trabajo, antes del commit; los archivos de frontend/e2e no cambiaron entre la corrida y el commit.  
**Entorno:** Linux; Node 22.22.3; JDK Temurin 25.0.2; PostgreSQL 18.6 (contenedor Docker desechable con migraciones V001–V006 y usuarios semilla del workflow ec4-quality.yml); Playwright 1.58.2; playwright-bdd 9.2.1; Chromium (Desktop Chrome); 1 worker; retries 0  
**CI (GitHub Actions):** PENDIENTE (no verificado; ver `../REPORTE_INTEGRACION_REGRESION_CI.md` §5)

Las rutas son relativas a esta carpeta. Este índice lo genera `../informes/fuente/generar_indice_evidencias.py`, que comprueba la existencia de cada archivo.

> La corrida UI se hizo con `trace: off`, así que no hay trazas con datos de login. En la corrida previa, los `trace.zip` de los 2 tests fallidos se retiraron de las evidencias porque contenían la contraseña de prueba tecleada en el login. El reporte HTML conserva el error y la captura; el botón "View Trace" de esos dos tests no abre.

## 1. Evidencias por escenario (UI BDD + POM)

| Código evidencia | Escenario | Descripción | Fecha | SHA | Archivo | Requisito que acredita |
|---|---|---|---|---|---|---|
| CAP-USR-INS-001 | USR-INS-001 | Captura al finalizar «Crear usuario con combinación válida de atributos (Pairwise)» (Ejemplos #1): **FAIL**. Error: `Error: expect(page).not.toHaveURL(expected) failed` | 05/12/2026 | `6859193` | `app-user/USR-INS-001_FAIL.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CTX-USR-INS-001 | USR-INS-001 | Snapshot de accesibilidad de la página en el momento del fallo | 05/12/2026 | `6859193` | `playwright/test-results/e2e-features-app-user-crud-88b07-ributos-Pairwise-Ejemplos-1-bdd/error-context.md` | Análisis del fallo |
| CAP-USR-INS-002 | USR-INS-002 | Captura al finalizar «Crear usuario con combinación válida de atributos (Pairwise)» (Ejemplos #2): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-002.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-003 | USR-INS-003 | Captura al finalizar «Crear usuario con combinación válida de atributos (Pairwise)» (Ejemplos #3): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-003.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-004 | USR-INS-004 | Captura al finalizar «Crear usuario con combinación válida de atributos (Pairwise)» (Ejemplos #4): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-004.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-005 | USR-INS-005 | Captura al finalizar «Crear usuario con combinación válida de atributos (Pairwise)» (Ejemplos #5): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-005.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-006 | USR-INS-006 | Captura al finalizar «Crear usuario con combinación válida de atributos (Pairwise)» (Ejemplos #6): **FAIL**. Error: `Error: expect(page).not.toHaveURL(expected) failed` | 05/12/2026 | `6859193` | `app-user/USR-INS-006_FAIL.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CTX-USR-INS-006 | USR-INS-006 | Snapshot de accesibilidad de la página en el momento del fallo | 05/12/2026 | `6859193` | `playwright/test-results/e2e-features-app-user-crud-7861d-ributos-Pairwise-Ejemplos-6-bdd/error-context.md` | Análisis del fallo |
| CAP-USR-INS-007 | USR-INS-007 | Captura al finalizar «Crear usuario con combinación válida de atributos (Pairwise)» (Ejemplos #7): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-007.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-008 | USR-INS-008 | Captura al finalizar «Dato inválido en la creación es rechazado (EP/BVA)» (Ejemplos #1): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-008.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-010 | USR-INS-010 | Captura al finalizar «Dato inválido en la creación es rechazado (EP/BVA)» (Ejemplos #2): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-010.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-011 | USR-INS-011 | Captura al finalizar «Dato inválido en la creación es rechazado (EP/BVA)» (Ejemplos #3): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-011.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-012 | USR-INS-012 | Captura al finalizar «Dato inválido en la creación es rechazado (EP/BVA)» (Ejemplos #4): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-012.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-013 | USR-INS-013 | Captura al finalizar «Dato inválido en la creación es rechazado (EP/BVA)» (Ejemplos #5): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-013.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-014 | USR-INS-014 | Captura al finalizar «Dato inválido en la creación es rechazado (EP/BVA)» (Ejemplos #6): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-014.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-INS-009 | USR-INS-009 | Captura al finalizar «Correo duplicado no se crea (precondición: cuenta existente)»: **PASS** | 05/12/2026 | `6859193` | `app-user/USR-INS-009.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-001 | USR-UPD-001 | Captura al finalizar «Editar perfil con combinación válida de campos (Pairwise)» (Ejemplos #1): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-001.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-002 | USR-UPD-002 | Captura al finalizar «Editar perfil con combinación válida de campos (Pairwise)» (Ejemplos #2): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-002.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-003 | USR-UPD-003 | Captura al finalizar «Editar perfil con combinación válida de campos (Pairwise)» (Ejemplos #3): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-003.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-004 | USR-UPD-004 | Captura al finalizar «Editar perfil con combinación válida de campos (Pairwise)» (Ejemplos #4): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-004.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-005 | USR-UPD-005 | Captura al finalizar «Correo inválido en edición no modifica y conserva valores previos»: **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-005.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-006 | USR-UPD-006 | Captura al finalizar «Correo duplicado de otro usuario no modifica y conserva valores previos»: **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-006.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-007 | USR-UPD-007 | Captura al finalizar «Campo obligatorio vacío en edición no modifica y conserva valores previos» (Ejemplos #1): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-007.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-008 | USR-UPD-008 | Captura al finalizar «Campo obligatorio vacío en edición no modifica y conserva valores previos» (Ejemplos #2): **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-008.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-009 | USR-UPD-009 | Captura al finalizar «Correo al máximo válido (254) se actualiza»: **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-009.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-UPD-010 | USR-UPD-010 | Captura al finalizar «El formulario de edición no expone campos protegidos (sin mass assignment)»: **PASS** | 05/12/2026 | `6859193` | `app-user/USR-UPD-010.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-DEL-001 | USR-DEL-001 | Captura al finalizar «Desactivar un usuario activo desde la UI (desactivación lógica)»: **PASS** | 05/12/2026 | `6859193` | `app-user/USR-DEL-001.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-SEL-LIST-001 | USR-SEL-LIST-001 | Captura al finalizar «Listado de usuarios visible con nombres, apellidos, correo y estado»: **PASS** | 05/12/2026 | `6859193` | `app-user/USR-SEL-LIST-001.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-USR-SEL-DETAIL-001 | USR-SEL-DETAIL-001 | Captura al finalizar «Detalle de un usuario existente desde la UI»: **PASS** | 05/12/2026 | `6859193` | `app-user/USR-SEL-DETAIL-001.png` | Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path) |
| CAP-PP-01 | PP-01 | Captura al finalizar «Crear una jerarquía de trabajo completa mediante la interfaz» (Ejemplos #1): **PASS** | 05/12/2026 | `6859193` | `proceso-principal/PP-01.png` | Rúbrica R3: proceso principal UI BDD+POM (3 entradas Happy Path) |
| CAP-PP-02 | PP-02 | Captura al finalizar «Crear una jerarquía de trabajo completa mediante la interfaz» (Ejemplos #2): **PASS** | 05/12/2026 | `6859193` | `proceso-principal/PP-02.png` | Rúbrica R3: proceso principal UI BDD+POM (3 entradas Happy Path) |
| CAP-PP-03 | PP-03 | Captura al finalizar «Crear una jerarquía de trabajo completa mediante la interfaz» (Ejemplos #3): **PASS** | 05/12/2026 | `6859193` | `proceso-principal/PP-03.png` | Rúbrica R3: proceso principal UI BDD+POM (3 entradas Happy Path) |
| CAP-SMOKE-01 | SMOKE-01 | Captura al finalizar «La página de login se carga y muestra el formulario de ingreso»: **PASS** | 05/12/2026 | `6859193` | `smoke/SMOKE-01.png` | R2: arquitectura BDD+POM operativa (humo) |
| CAP-ASG-INS-001 | ASG-INS-001 | Captura al finalizar «Asignar Personal con motivo válido (Pairwise + BVA)» (Ejemplos #1): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-INS-001.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-INS-002 | ASG-INS-002 | Captura al finalizar «Asignar Personal con motivo válido (Pairwise + BVA)» (Ejemplos #2): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-INS-002.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-INS-003 | ASG-INS-003 | Captura al finalizar «Asignar Personal con motivo válido (Pairwise + BVA)» (Ejemplos #3): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-INS-003.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-INS-008 | ASG-INS-008 | Captura al finalizar «Asignar Personal con motivo válido (Pairwise + BVA)» (Ejemplos #4): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-INS-008.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-INS-009 | ASG-INS-009 | Captura al finalizar «Asignar Personal con motivo válido (Pairwise + BVA)» (Ejemplos #5): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-INS-009.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-INS-010 | ASG-INS-010 | Captura al finalizar «Asignar Personal con motivo válido (Pairwise + BVA)» (Ejemplos #6): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-INS-010.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-INS-004 | ASG-INS-004 | Captura al finalizar «Motivo de 501 caracteres es rechazado (BVA máximo + 1)»: **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-INS-004.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-INS-007 | ASG-INS-007 | Captura al finalizar «Personal sin autorización no puede asignar»: **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-INS-007.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-UPD-001 | ASG-UPD-001 | Captura al finalizar «Actualizar el motivo con un valor válido (EP + BVA)» (Ejemplos #1): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-UPD-001.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-UPD-006 | ASG-UPD-006 | Captura al finalizar «Actualizar el motivo con un valor válido (EP + BVA)» (Ejemplos #2): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-UPD-006.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-UPD-007 | ASG-UPD-007 | Captura al finalizar «Actualizar el motivo con un valor válido (EP + BVA)» (Ejemplos #3): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-UPD-007.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-UPD-003 | ASG-UPD-003 | Captura al finalizar «Actualizar el motivo con un valor válido (EP + BVA)» (Ejemplos #4): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-UPD-003.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-UPD-002 | ASG-UPD-002 | Captura al finalizar «Motivo vacío o en blanco se normaliza al valor predeterminado al actualizar» (Ejemplos #1): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-UPD-002.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-UPD-005 | ASG-UPD-005 | Captura al finalizar «Motivo vacío o en blanco se normaliza al valor predeterminado al actualizar» (Ejemplos #2): **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-UPD-005.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-UPD-004 | ASG-UPD-004 | Captura al finalizar «Motivo de 501 caracteres es rechazado y se conserva el previo (BVA máximo + 1)»: **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-UPD-004.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-DEL-001 | ASG-DEL-001 | Captura al finalizar «Revocar una asignación existente desde la UI»: **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-DEL-001.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-SEL-LIST-001 | ASG-SEL-LIST-001 | Captura al finalizar «Visualizar listado de asignaciones de una tarea»: **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-SEL-LIST-001.png` | Rúbrica R4/R5: CRUD task_assignment |
| CAP-ASG-SEL-DETAIL-001 | ASG-SEL-DETAIL-001 | Captura al finalizar «Abrir detalle individual de una asignación existente»: **PASS** | 05/12/2026 | `6859193` | `task-assignment/ASG-SEL-DETAIL-001.png` | Rúbrica R4/R5: CRUD task_assignment |

## 2. Estructura, Pairwise, reportes, logs y cobertura

| Código evidencia | Escenario(s) | Descripción | Fecha | SHA | Archivo | Requisito que acredita |
|---|---|---|---|---|---|---|
| EST-01 | Estructura POM | Árbol real de `frontend/e2e` (salida de `tree -a`) renderizado a imagen | 05/12/2026 | `8ceee4b` | `estructura-pom/EST-01_arbol_frontend_e2e.png` | Anexo 2 §5: captura de la estructura de scripts POM |
| EST-02 | USR-INS-001..007 | Extracto real del Feature app_user (Esquema Pairwise, líneas 24-43) | 05/12/2026 | `8ceee4b` | `estructura-pom/EST-02_feature_app_user_pairwise.png` | Anexo 2 §4/§5: Feature Gherkin |
| EST-03 | USR-INS-001..007 | Extracto real de la Step Definition de INSERT (app-user.steps.ts:126-152) | 05/12/2026 | `8ceee4b` | `estructura-pom/EST-03_step_app_user_insert.png` | Anexo 2 §6: Step Definitions |
| EST-04 | app_user | Extracto real del Page Object UserFormPage | 05/12/2026 | `8ceee4b` | `estructura-pom/EST-04_page_UserFormPage.png` | Anexo 2 §5: capa Pages |
| EST-05 | USR-DEL-001 | Extracto real del componente ConfirmationDialogComponent | 05/12/2026 | `8ceee4b` | `estructura-pom/EST-05_component_ConfirmationDialog.png` | Anexo 2 §5: capa Components |
| EST-06 | Todos | Fixtures de Page Objects (test-fixtures.ts completo) | 05/12/2026 | `8ceee4b` | `estructura-pom/EST-06_fixtures_test_fixtures.png` | Anexo 2 §5: capa Fixtures |
| EST-07 | Todos | Contexto por escenario (scenario-context.ts:1-40) | 05/12/2026 | `8ceee4b` | `estructura-pom/EST-07_support_scenario_context.png` | Anexo 2 §5: capa Support |
| EST-08 | USR-INS-008, 010..014 | Extracto real del esquema EP/BVA de INSERT con bloques Ejemplos @ep y @bva (app-user-crud.feature:48-68, commit 6859193) | 05/12/2026 | `6859193` | `estructura-pom/EST-08_feature_app_user_esquema_ep_bva.png` | Esquemas del escenario por técnica (rúbrica R4) |
| EST-09 | ASG-UPD-001..007 | Extracto real de los esquemas de UPDATE de task_assignment (task-assignment-crud.feature:86-123, commit 6859193) | 05/12/2026 | `6859193` | `estructura-pom/EST-09_feature_task_assignment_esquemas_update.png` | Esquemas del escenario por técnica (rúbrica R4) |
| PAR-01 | USR-INS-001..007, USR-UPD-001..004, ASG-INS-001..008 | Verificación 2-way calculada sobre las tablas Ejemplos reales (repetida sobre 6859193: salida idéntica) | 05/12/2026 | `8ceee4b` | `pairwise/verificacion-pares_2026-12-05.txt` | Pairwise demostrado (rúbrica R4) |
| PAR-02 | idem | Script verificador de pares | 05/12/2026 | `8ceee4b` | `pairwise/verificar_pares.py` | Reproducibilidad del Pairwise |
| PAR-03 | USR-INS-001..007 | Verificación previa de pares INSERT (histórica, sin fecha/SHA) | sin fecha | desconocido | `pairwise/cobertura-parejas.txt` | Histórico |
| PW-01 | Todos | Resumen del reporte HTML Playwright: 74 total, 72 passed, 2 failed, 0 flaky, 0 skipped | 05/12/2026 | `6859193` | `playwright/PW-01_resumen_reporte_html.png` | Anexo 2 §7 |
| PW-02 | Todos (BDD) | Listado completo del proyecto bdd (49 casos) | 05/12/2026 | `6859193` | `playwright/PW-02_proyecto_bdd.png` | Anexo 2 §7 |
| PW-03 | USR-INS-001, USR-INS-006 | Filtro de fallidos en el reporte HTML | 05/12/2026 | `6859193` | `playwright/PW-03_fallidos.png` | Anexo 2 §7: fallos no ocultos |
| PW-04 | Regresión e2e heredada | Listado del proyecto e2e (25 tests imperativos) | 05/12/2026 | `6859193` | `playwright/PW-04_proyecto_e2e_legacy.png` | Regresión (no BDD) |
| PW-05 | Todos | Reporte HTML interactivo de la corrida | 05/12/2026 | `6859193` | `playwright/report-html/index.html` | Anexo 2 §7 |
| PW-06 | Todos | Reporter JSON de Playwright (fuente de las tablas de los informes) | 05/12/2026 | `6859193` | `playwright/resultados.json` | Trazabilidad de resultados |
| EJE-01 | Todos | Log de consola de la corrida Playwright BDD + e2e | 05/12/2026 | `6859193` | `ejecucion/playwright-bdd-e2e_2026-12-05_2256.log` | Anexo 2 §7 |
| EJE-02 | USR-INS-001, USR-INS-006 | Log de la repetición x3 de los dos fallos (6/6 passed) | 05/12/2026 | `6859193` | `ejecucion/playwright-repeticion-USR-INS-001-006_2026-12-05_2256.log` | Análisis de flakiness |
| EJE-03 | — | Log de generación bddgen (Features reestructurados en esquemas) | 05/12/2026 | `6859193` | `ejecucion/bddgen_2026-12-05_2256.log` | Generación de specs desde Features |
| EJE-04 | — (API/BD, no UI) | Log de mvn -B clean verify: 412 tests, Cucumber 19/19, JaCoCo check OK | 05/12/2026 | `8ceee4b` | `ejecucion/backend-mvn-verify_2026-12-05.log` | Regresión backend + cobertura |
| EJE-05 | — (unitarias, no UI) | Log de ng test --coverage: 377 tests, resumen de cobertura | 05/12/2026 | `8ceee4b` | `ejecucion/vitest-coverage_2026-12-05.log` | Regresión frontend + cobertura |
| COV-01 | — | Captura del índice JaCoCo (LINE 95,14 % / BRANCH 85,26 %) | 05/12/2026 | `8ceee4b` | `cobertura/COV-01_jacoco_index.png` | Cobertura ≥85 % |
| COV-02 | — | Captura del índice Vitest coverage-v8 | 05/12/2026 | `8ceee4b` | `cobertura/COV-02_vitest_index.png` | Cobertura ≥85 % |
| COV-03 | — | Reporte JaCoCo HTML/CSV/XML | 05/12/2026 | `8ceee4b` | `cobertura/jacoco/index.html` | Cobertura backend |
| COV-04 | — | Reporte Vitest HTML + coverage-final.json | 05/12/2026 | `8ceee4b` | `cobertura/vitest/index.html` | Cobertura frontend |

## 3. Evidencias históricas (no atribuibles a `8ceee4b`)

| Código | Archivo | Observación |
|---|---|---|
| HIS-0A | `ejecucion/corrida-intermedia-2242/` | Corrida local 22:42–22:45 con los Features ya reestructurados y antes de borrar 4 Step Definitions sin uso: 72/74, fallos USR-INS-001/006; repetición 5/6. Logs y JSON de resultados |
| HIS-00 | `ejecucion/corrida-previa-8ceee4b-2209/` | Corrida local 22:09–22:11 sobre 8ceee4b sin cambios (35 definiciones de escenario): 72/74, fallos USR-INS-005/006; repetición 5/6. Logs y JSON de resultados |
| HIS-01 | `bdd-ui-run.log` | Log truncado en 33/49, sin veredictos (UTF-16, Windows) |
| HIS-02 | `bdd-ui-full.log` | Log truncado en 19/49, sin veredictos |
| HIS-03 | `proceso-principal/report-html/.last-run.json` | `{"status":"passed"}` sin fecha ni SHA |
| HIS-04 | `app-user/screenshots/` | 27 capturas app_user previas a 8ceee4b (≈05/12 08:51) |
| HIS-05 | `app-user/README.md` | Índice de la Etapa 3 (con adenda de la Etapa 6) |
| HIS-06 | `../../../frontend/playwright-report/index.html` | Corrida 05/12 21:03 (74/74 passed), anterior al commit 8ceee4b |
| HIS-07 | `../../../frontend/docs/GCS-1RA-INSTANCIA/evidencias/task-assignment/playwright-report/` | Carpetas de resultados (test-failed-1.png, error-context.md, trace.zip) de task-assignment (≈05/12 10:35), ruta equivocada |

## 4. Evidencia faltante

| Elemento | Estado |
|---|---|
| Run real de GitHub Actions del commit `8ceee4b` | **PENDIENTE**: no verificado desde este entorno |
| ASG-INS-005 (trabajador inactivo), ASG-INS-006 (duplicado) | **NO EJECUTADO** desde la UI (restricción: el select no los ofrece) |
| BVA máx+1 de correo (255) y nombres/apellidos (101) | **NO EJECUTADO** desde la UI (`maxlength`) |
| Nombres reales de los integrantes | Pendiente de completar en los informes |
