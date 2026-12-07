# Fuentes de los informes de la Etapa 6

Scripts que generan los informes, el índice de evidencias y las imágenes de `docs/GCS-1RA-INSTANCIA/`. Ningún resultado se escribe a mano: todos salen de los artefactos de la corrida.

## Archivos

| Archivo | Qué hace |
|---|---|
| `ejecucion_meta.json` | Datos de la corrida escritos a mano a partir de los logs: commits, fechas, comandos, corridas previa e intermedia y repetición de los fallos. Es el único archivo que se edita a mano. |
| `construir_datos.py` | Lee los `.feature`, las Step Definitions, `evidencias/playwright/resultados.json` y la cobertura, y escribe `datos.json`: un caso por fila de `Ejemplos`, con tags del bloque, pasos sustituidos, `archivo:línea` de cada Step Definition, estado y captura. También copia la captura de cada escenario a `evidencias/<módulo>/<CÓDIGO>.png`. |
| `datos.json` | Salida de `construir_datos.py` (no editar). |
| `generar_indice_evidencias.py` | Escribe `evidencias/README.md` y comprueba que existan todos los archivos que cita. |
| `generar_informes.py` | Escribe `informes/INFORME_GCS_INTEGRANTE_{1,2,3}.docx` con los 9 apartados del Anexo 2. |
| `herramientas/capturas.cjs` | Captura con Playwright el reporte HTML (PW-01..04) y los índices de JaCoCo y Vitest (COV-01/02). |
| `herramientas/code2png.py` | Renderiza un rango real de líneas de un archivo a PNG (figuras EST-02..09). |
| `herramientas/text2png.py` | Renderiza a PNG la salida real de un comando (EST-01, árbol de `frontend/e2e`). |

El verificador de pares está en `evidencias/pairwise/verificar_pares.py`.

## Regenerar

Requisitos: Python 3 con `python-docx`, `pygments` y `Pillow`; Node con las dependencias de `frontend/` instaladas; LibreOffice (`soffice`).

```bash
REPO=$(git rev-parse --show-toplevel)
D=$REPO/docs/GCS-1RA-INSTANCIA
# 1. Tras una corrida nueva, actualizar ejecucion_meta.json (sha_ui, sha_ui_corto, horas, logs).
python3 -I $D/informes/fuente/construir_datos.py $REPO
# 2. Capturas del reporte y de la cobertura (luego se recortan los márgenes vacíos).
node $D/informes/fuente/herramientas/capturas.cjs $REPO/frontend $D/evidencias
# 3. Índice de evidencias e informes.
python3 -I $D/informes/fuente/generar_indice_evidencias.py $REPO
python3 -I $D/informes/fuente/generar_informes.py $REPO
cd $D/informes && soffice --headless --convert-to pdf INFORME_GCS_INTEGRANTE_*.docx
```

Ejemplo de figura de código:

```bash
python3 -I herramientas/code2png.py $REPO/frontend/e2e/features/app-user-crud.feature 48 68 \
  $D/evidencias/estructura-pom/EST-08_feature_app_user_esquema_ep_bva.png \
  "frontend/e2e/features/app-user-crud.feature  (líneas 48-68, commit 6859193)" gherkin
```

## Para la corrida de evidencias

Se usa una configuración temporal `frontend/playwright.evidence.config.ts` que importa `playwright.config.ts` y solo cambia `screenshot: 'on'`, `trace: 'off'`, los reporters `json`/`html` y `outputDir` hacia `docs/GCS-1RA-INSTANCIA/evidencias/playwright/`. Se borra al terminar y no se versiona. No lanzar `npx playwright test --list` sin `--reporter=list`: sobrescribe el reporte histórico `frontend/playwright-report/`.
