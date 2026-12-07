"""Genera docs/GCS-1RA-INSTANCIA/evidencias/README.md desde datos.json y verifica que cada archivo exista.

Uso: python3 -I generar_indice_evidencias.py <raiz_repositorio>
"""
import json
import sys
from pathlib import Path

ROOT = Path(sys.argv[1]).resolve()
DOC = ROOT / 'docs' / 'GCS-1RA-INSTANCIA'
EVI = DOC / 'evidencias'
d = json.loads((DOC / 'informes' / 'fuente' / 'datos.json').read_text(encoding='utf-8'))
run = d['run']
SHA = run['sha_corto']

REQ = {
    'proceso_principal': 'Rúbrica R3: proceso principal UI BDD+POM (3 entradas Happy Path)',
    'app_user': 'Rúbrica R4/R5: CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA; DELETE/SELECT Happy Path)',
    'task_assignment': 'Rúbrica R4/R5: CRUD task_assignment',
    'smoke': 'R2: arquitectura BDD+POM operativa (humo)',
}

static = [
    ('EST-01', 'Estructura POM', 'Árbol real de `frontend/e2e` (salida de `tree -a`) renderizado a imagen', 'estructura-pom/EST-01_arbol_frontend_e2e.png', 'Anexo 2 §5: captura de la estructura de scripts POM'),
    ('EST-02', 'USR-INS-001..007', 'Extracto real del Feature app_user (Esquema Pairwise, líneas 24-43)', 'estructura-pom/EST-02_feature_app_user_pairwise.png', 'Anexo 2 §4/§5: Feature Gherkin'),
    ('EST-03', 'USR-INS-001..007', 'Extracto real de la Step Definition de INSERT (app-user.steps.ts:145-177, commit db597f3)', 'estructura-pom/EST-03_step_app_user_insert.png', 'Anexo 2 §6: Step Definitions'),
    ('EST-04', 'app_user', 'Extracto real del Page Object UserFormPage', 'estructura-pom/EST-04_page_UserFormPage.png', 'Anexo 2 §5: capa Pages'),
    ('EST-05', 'USR-DEL-001', 'Extracto real del componente ConfirmationDialogComponent', 'estructura-pom/EST-05_component_ConfirmationDialog.png', 'Anexo 2 §5: capa Components'),
    ('EST-06', 'Todos', 'Fixtures de Page Objects (test-fixtures.ts completo)', 'estructura-pom/EST-06_fixtures_test_fixtures.png', 'Anexo 2 §5: capa Fixtures'),
    ('EST-07', 'Todos', 'Contexto por escenario (scenario-context.ts:1-40)', 'estructura-pom/EST-07_support_scenario_context.png', 'Anexo 2 §5: capa Support'),
    ('EST-08', 'USR-INS-008, 010..014', 'Extracto real del esquema EP/BVA de INSERT con bloques Ejemplos @ep y @bva (app-user-crud.feature:48-68, commit 6859193)', 'estructura-pom/EST-08_feature_app_user_esquema_ep_bva.png', 'Esquemas del escenario por técnica (rúbrica R4)'),
    ('EST-09', 'ASG-UPD-001..007', 'Extracto real de los esquemas de UPDATE de task_assignment (task-assignment-crud.feature:98-135, commit db597f3)', 'estructura-pom/EST-09_feature_task_assignment_esquemas_update.png', 'Esquemas del escenario por técnica (rúbrica R4)'),
    ('EST-10', 'ASG-INS-001..018', 'Extracto real del esquema Pairwise de 4 factores de task_assignment INSERT (task-assignment-crud.feature:21-71, commit db597f3)', 'estructura-pom/EST-10_feature_task_assignment_pairwise_4_factores.png', 'Pairwise de la 2.ª tabla (rúbrica R4)'),
    ('EST-11', 'PP-01..03', 'Extracto real del esquema del proceso principal con los datos de cada entrada (proceso-principal.feature:9-27, commit db597f3)', 'estructura-pom/EST-11_feature_proceso_principal_ejemplos.png', '3 entradas Happy Path (rúbrica R3)'),
    ('PAR-01', 'USR-INS-001..007, USR-UPD-001..004, ASG-INS-001..018', 'Verificación 2-way calculada sobre las tablas Ejemplos reales: USR-INS 30/30, USR-UPD 12/12, ASG-INS 44/44', 'pairwise/verificacion-pares_2026-12-07.txt', 'Pairwise demostrado (rúbrica R4)'),
    ('PAR-02', 'idem', 'Script verificador de pares', 'pairwise/verificar_pares.py', 'Reproducibilidad del Pairwise'),
    ('PAR-03', 'USR-INS-001..007', 'Verificación previa de pares INSERT (histórica, sin fecha/SHA)', 'pairwise/cobertura-parejas.txt', 'Histórico'),
    ('PW-01', 'Todos', 'Resumen del reporte HTML Playwright: 82 total, 82 passed, 0 failed, 0 flaky, 0 skipped', 'playwright/PW-01_resumen_reporte_html.png', 'Anexo 2 §7'),
    ('PW-02', 'Todos (BDD)', 'Listado completo del proyecto bdd (57 casos)', 'playwright/PW-02_proyecto_bdd.png', 'Anexo 2 §7'),
    ('PW-03', 'Todos', 'Filtro de fallidos en el reporte HTML: vacío (0 fallos)', 'playwright/PW-03_fallidos.png', 'Anexo 2 §7: fallos no ocultos'),
    ('PW-04', 'Regresión e2e heredada', 'Listado del proyecto e2e (25 tests imperativos)', 'playwright/PW-04_proyecto_e2e_legacy.png', 'Regresión (no BDD)'),
    ('PW-05', 'Todos', 'Reporte HTML interactivo de la corrida', 'playwright/report-html/index.html', 'Anexo 2 §7'),
    ('PW-06', 'Todos', 'Reporter JSON de Playwright (fuente de las tablas de los informes)', 'playwright/resultados.json', 'Trazabilidad de resultados'),
    ('EJE-01', 'Todos', 'Log de consola de la corrida Playwright BDD + e2e', 'ejecucion/playwright-bdd-e2e_2026-12-07_0823.log', 'Anexo 2 §7'),
    ('EJE-02', 'USR-INS-001..007, ASG-UPD-001/003/006/007, ASG-INS-001..018', 'Log de la repetición x5 de los casos que fueron intermitentes (125/125 passed)', 'ejecucion/playwright-repeticion-x5_2026-12-07_0823.log', 'Estabilidad: sin flakiness'),
    ('EJE-03', '—', 'Log de generación bddgen', 'ejecucion/bddgen_2026-12-07_0823.log', 'Generación de specs desde Features'),
    ('EJE-04', '— (API/BD, no UI)', 'Log de mvn -B clean verify: 412 tests, Cucumber 19/19, JaCoCo check OK', 'ejecucion/backend-mvn-verify_2026-12-05.log', 'Regresión backend + cobertura'),
    ('EJE-05', '— (unitarias, no UI)', 'Log de ng test --coverage: 377 tests, resumen de cobertura', 'ejecucion/vitest-coverage_2026-12-05.log', 'Regresión frontend + cobertura'),
    ('COV-01', '—', 'Captura del índice JaCoCo (LINE 95,14 % / BRANCH 85,26 %)', 'cobertura/COV-01_jacoco_index.png', 'Cobertura ≥85 %'),
    ('COV-02', '—', 'Captura del índice Vitest coverage-v8', 'cobertura/COV-02_vitest_index.png', 'Cobertura ≥85 %'),
    ('COV-03', '—', 'Reporte JaCoCo HTML/CSV/XML', 'cobertura/jacoco/index.html', 'Cobertura backend'),
    ('COV-04', '—', 'Reporte Vitest HTML + coverage-final.json', 'cobertura/vitest/index.html', 'Cobertura frontend'),
]
historic = [
    ('HIS-0B', 'ejecucion/corrida-6859193-2256/', 'Corrida oficial anterior (05/12 22:56–22:59) sobre 6859193, antes de corregir PW-01/04/08 y PP-OBS-1: 72/74, fallos USR-INS-001/006; repetición 6/6. Logs, JSON de resultados y verificación de pares (ASG-INS con un solo factor)'),
    ('HIS-0A', 'ejecucion/corrida-intermedia-2242/', 'Corrida local 22:42–22:45 con los Features ya reestructurados y antes de borrar 4 Step Definitions sin uso: 72/74, fallos USR-INS-001/006; repetición 5/6. Logs y JSON de resultados'),
    ('HIS-00', 'ejecucion/corrida-previa-8ceee4b-2209/', 'Corrida local 22:09–22:11 sobre 8ceee4b sin cambios (35 definiciones de escenario): 72/74, fallos USR-INS-005/006; repetición 5/6. Logs y JSON de resultados'),
    ('HIS-01', 'bdd-ui-run.log', 'Log truncado en 33/49, sin veredictos (UTF-16, Windows)'),
    ('HIS-02', 'bdd-ui-full.log', 'Log truncado en 19/49, sin veredictos'),
    ('HIS-03', 'proceso-principal/report-html/.last-run.json', '`{"status":"passed"}` sin fecha ni SHA'),
    ('HIS-04', 'app-user/screenshots/', '27 capturas app_user previas a 8ceee4b (≈05/12 08:51)'),
    ('HIS-05', 'app-user/README.md', 'Índice de la Etapa 3 (con adenda de la Etapa 6)'),
    ('HIS-06', '../../../frontend/playwright-report/index.html', 'Corrida 05/12 21:03 (74/74 passed), anterior al commit 8ceee4b'),
    ('HIS-07', '../../../frontend/docs/GCS-1RA-INSTANCIA/evidencias/task-assignment/playwright-report/', 'Carpetas de resultados (test-failed-1.png, error-context.md, trace.zip) de task-assignment (≈05/12 10:35), ruta equivocada'),
]

missing = []
def chk(p):
    ok = (EVI / p).exists()
    if not ok:
        missing.append(p)
    return p if ok else p + ' **(NO EXISTE)**'

L = ['# Índice de evidencias — GCS 1ra Instancia (Etapa 6)', '',
     f"**Ejecución de referencia:** {run['tipo']}, {run['fecha']}, Playwright {run['playwright']['inicio'][11:16]}–{run['playwright']['fin'][11:16]} (-04:00)  ",
     f"**Commits:** backend y Vitest sobre `{run['sha']}`; corrida UI sobre `{run['sha_ui']}` (rama `{run['rama']}`). {run['arbol_ui']}  ",
     f"**Entorno:** {run['entorno']}  ",
     '**CI (GitHub Actions):** PENDIENTE (no verificado; ver `../REPORTE_INTEGRACION_REGRESION_CI.md` §5)', '',
     'Las rutas son relativas a esta carpeta. Este índice lo genera `../informes/fuente/generar_indice_evidencias.py`, que comprueba la existencia de cada archivo.', '',
     '> La corrida UI se hizo con `trace: off`, así que no hay trazas con datos de login.', '',
     '## 1. Evidencias por escenario (UI BDD + POM)', '',
     '| Código evidencia | Escenario | Descripción | Fecha | SHA | Archivo | Requisito que acredita |', '|---|---|---|---|---|---|---|']
for c in d['cases']:
    shot = c['screenshot'].split('evidencias/')[1] if c['screenshot'] else None
    desc = f"Captura al finalizar «{c['title']}»" + (f" (Ejemplos #{c['example_index']})" if c['example_index'] else '') + f": **{c['status']}**"
    if c['status'] != 'PASS':
        desc += f". Error: `{c['error'].splitlines()[0][:110]}`"
    L.append(f"| CAP-{c['code']} | {c['code']} | {desc} | {run['fecha']} | `{run['sha_ui_corto']}` | {('`' + chk(shot) + '`') if shot else 'SIN CAPTURA'} | {REQ[c['table']]} |")
    if c['status'] != 'PASS':
        folder = Path(c['screenshot']).name  # noqa
        ctx = [p for p in (EVI / 'playwright' / 'test-results').iterdir() if (p / 'error-context.md').exists() and f"Ejemplos-{c['example_index']}-" in p.name and 'app-user' in p.name]
        for p in ctx:
            rp = str((p / 'error-context.md').relative_to(EVI))
            L.append(f"| CTX-{c['code']} | {c['code']} | Snapshot de accesibilidad de la página en el momento del fallo | {run['fecha']} | `{run['sha_ui_corto']}` | `{chk(rp)}` | Análisis del fallo |")
L += ['', '## 2. Estructura, Pairwise, reportes, logs y cobertura', '',
      '| Código evidencia | Escenario(s) | Descripción | Fecha | SHA | Archivo | Requisito que acredita |', '|---|---|---|---|---|---|---|']
for code, sc, desc, path, req in static:
    fecha = 'sin fecha' if code == 'PAR-03' else run['fecha']
    sha = 'desconocido' if code == 'PAR-03' else (f"`{run['sha_ui_corto']}`" if code.startswith(('PW', 'EJE-01', 'EJE-02', 'EJE-03', 'EST-03', 'EST-08', 'EST-09', 'EST-10', 'EST-11', 'PAR-01')) else f'`{SHA}`')
    L.append(f'| {code} | {sc} | {desc} | {fecha} | {sha} | `{chk(path)}` | {req} |')
L += ['', f"## 3. Evidencias históricas (no atribuibles a `{run['sha_ui_corto']}`)", '',
      '| Código | Archivo | Observación |', '|---|---|---|']
for code, path, obs in historic:
    L.append(f'| {code} | `{chk(path)}` | {obs} |')
L += ['', '## 4. Evidencia faltante', '',
      '| Elemento | Estado |', '|---|---|',
      f"| Run real de GitHub Actions del commit `{run['sha_ui_corto']}` | **PENDIENTE**: no verificado desde este entorno |",
      '| ASG-INS-005 (trabajador inactivo), ASG-INS-006 (duplicado) | **NO EJECUTADO** desde la UI (restricción: el select no los ofrece) |',
      '| BVA máx+1 de correo (255) y nombres/apellidos (101) | **NO EJECUTADO** desde la UI (`maxlength`) |',
      '| Nombres reales de los integrantes | Pendiente de completar en los informes |']
(EVI / 'README.md').write_text('\n'.join(L) + '\n', encoding='utf-8')
print('filas escenario:', len(d['cases']), '| faltantes:', missing)
