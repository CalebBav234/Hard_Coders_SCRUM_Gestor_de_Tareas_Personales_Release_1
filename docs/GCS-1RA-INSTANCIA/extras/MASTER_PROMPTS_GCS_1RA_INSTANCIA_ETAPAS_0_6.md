# MASTER PROMPTS — GESTIÓN DE CALIDAD · 1.ª INSTANCIA
## UI-Based Testing + BDD/Gherkin + Playwright + Page Object Model

**Repositorio:** [Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1](https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1)  
**Rama objetivo:** `Refactor-E2`  
**Provider para todos los prompts:** NVIDIA — Nemotron 3.5 Super VL  
**Modo:** Kilo Code · Code Mode  
**Idioma de implementación, Gherkin, reportes y documentación:** Español  
**Fecha límite académica:** 09/12/2026  
**Equipo:** Integrante 1, Integrante 2 e Integrante 3

---

# Cómo ejecutar estos prompts

1. Ejecuta **una etapa por vez**, en orden: 0 → 1 → 2 → 3 → 4 → 5 → 6.
2. Copia únicamente el bloque completo de la etapa correspondiente en Kilo Code Code Mode con NVIDIA Nemotron 3.5 Super VL.
3. No avances si el Quality Gate de la etapa actual no está satisfecho. Una etapa bloqueada debe terminar con un informe de bloqueo, no con una declaración falsa de éxito.
4. Las Etapas 3 y 4 pueden desarrollarse en paralelo solo si cada integrante trabaja en una rama/worktree aislada y parte de la infraestructura integrada de Etapas 0–2. En un único workspace de Kilo Code, ejecútalas secuencialmente para evitar conflictos.
5. Los prompts son autónomos: cada uno contiene las reglas de seguridad, arquitectura, pruebas y entregables que necesita. No asumas que Kilo Code recuerda instrucciones de etapas anteriores.
6. No sustituyas estos prompts por una ejecución global que intente hacer las siete etapas de una sola vez.

## Estado del repositorio y control de versiones

El plan adjunto fue auditado inicialmente sobre `0938f726dc1cbffb4cfea38037029d496b47f623`, pero esa referencia quedó desactualizada. La consulta del repositorio remoto realizada el **05/12/2026** encontró `Refactor-E2` en `35b606a4b03c76731eb1c9bd52dece995e29a072`, con el documento de análisis ya incorporado. Este SHA es una fotografía remota, no una autorización para asumir que el clon local está sincronizado. **Cada prompt exige comprobar rama, HEAD, `git status` y divergencia local/remota en el momento de ejecución.** Nunca hagas reset, clean, stash, checkout destructivo, rebase ni force-push para hacer coincidir el clon.

## Alcance confirmado por el plan

- Proceso principal: **Proyecto → Etapa → Actividad → Tarea → Subtarea**.
- CRUD fuera del proceso principal 1: `app_user`.
- CRUD fuera del proceso principal 2: `task_assignment`.
- Ambos CRUD ya están completos en backend y UI según la auditoría del plan. No crear tablas ni módulos de negocio adicionales.
- Trabajo central: automatización **realmente UI Based** con BDD/Gherkin, Playwright y POM; integración, evidencia, cobertura y documentación.
- Proceso principal: exactamente tres conjuntos de datos Happy Path (`PP-01`, `PP-02`, `PP-03`).
- INSERT y UPDATE de ambas tablas: aplicar Pairwise cuando existan factores independientes, particiones de equivalencia (EP) y análisis de valor límite (BVA). DELETE y SELECT: solo Happy Path.
- UPDATE de `task_assignment` solo modifica `reason`. No inventar campos editables ni afirmar Pairwise multidimensional si el modelo no lo permite. Reexaminar únicamente si el estado previo es un factor genuino del comportamiento; justificarlo con el dominio y no con una construcción artificial.
- Cobertura mínima: backend JaCoCo LINE ≥85 % y BRANCH ≥85 %; frontend Vitest Statements, Branches, Functions y Lines ≥85 %.
- Workflow actual a extender: `.github/workflows/ec4-quality.yml`; no crear otro pipeline paralelo salvo evidencia técnica que obligue a hacerlo.
- No declarar un GitHub Actions run exitoso sin una ejecución remota verificable.

---

# PROMPT 0 — ETAPA 0: AUDITORÍA, LÍNEA BASE Y CIERRE DE ALCANCE

<details>
<summary><strong>Abrir prompt completo de Etapa 0</strong></summary>

## CONFIGURACIÓN

Actúa en Kilo Code Code Mode con provider NVIDIA — Nemotron 3.5 Super VL. Trabaja en español en el repositorio `CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1`, rama objetivo `Refactor-E2`.

## ROL

Eres Principal Software Architect, Senior QA Automation Engineer, especialista ISTQB CTFL, Playwright Engineer y Release/Quality Engineer. Debes verificar el estado real antes de decidir. No confíes ciegamente en el SHA ni en las cifras del plan histórico.

## OBJETIVO

Ejecutar la auditoría técnica y funcional de la Etapa 0, confirmar el alcance, fijar una línea base reproducible y preparar a los tres integrantes para comenzar la arquitectura BDD + Gherkin + Playwright + POM. Esta etapa **no implementa la arquitectura BDD/POM ni cambia funcionalidades de negocio**.

## CONTEXTO ACADÉMICO OBLIGATORIO

La primera instancia exige:

- Continuar con el Gestor de Tareas Personales existente y mantenerlo en Git.
- Automatizar el proceso principal con tres entradas Happy Path.
- Automatizar CRUD completo de dos tablas ajenas al proceso principal.
- Usar BDD + Gherkin + UI Based + POM.
- Para INSERT y UPDATE de ambas tablas: diseñar los datos mediante Pairwise, EP y BVA.
- Para DELETE y SELECT: solo Happy Path.
- Entregar documento con nueve apartados del Anexo 2 y evidencia de cada escenario.
- Fecha límite: 09/12/2026.

La rúbrica suma 100 puntos: documento 20; POM 10; proceso principal 20; INSERT/UPDATE de dos tablas 30; DELETE/SELECT 6; defensa 14. Este prompt no genera preguntas de defensa ni cambia la rúbrica.

## REGLAS DE SEGURIDAD Y PRESERVACIÓN

1. Antes de actuar ejecuta:

```bash
git branch --show-current
git rev-parse HEAD
git status --short --branch
git log -8 --oneline
git remote -v
```

2. Confirma que estás en `Refactor-E2`. Si estás en otra rama, detente y reporta el estado; no cambies de rama automáticamente.
3. No ejecutes `git reset --hard`, `git clean -fd`, `git stash`, `git checkout -- .`, rebase, merge automático ni force-push.
4. No sobrescribas archivos modificados por el usuario. Revisa diff antes de editar cualquier archivo.
5. No hagas commits ni pushes en esta etapa.
6. No cambies código de producto, migraciones, dependencias, configuración del backend, frontend ni workflow.
7. Las pruebas solo pueden usar `gestor_tareas_test`. Verifica la URL y perfil de conexión antes de ejecutar. Si no puedes demostrar que se usa la base aislada, no ejecutes pruebas destructivas ni E2E.
8. Nunca expongas contraseñas, tokens, JWT, hashes ni secretos en logs o documentos.

## AUDITORÍA DE ARCHIVOS

Lee el documento vigente del plan:

`docs/GCS-1RA-INSTANCIA/ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md`

Si existe diferencia entre ese documento, el clon local y el remoto, registra la diferencia y usa el código real como fuente del estado técnico. Audita además:

- `README.md`, `TESTING_GUIDE.md` y guías funcionales/API/BD relevantes.
- `backend/pom.xml`, perfiles de prueba, propiedades y configuración de datasource.
- `backend/src/main/java/**/UserController.java` y `HierarchyController.java`.
- Dominio y políticas de usuario/asignación.
- `database/migrations/V004__project_management_model.sql` y `V006__task_assignment_reason.sql`.
- `frontend/package.json`, `package-lock.json`, `playwright.config.ts`, `vitest.config.ts`.
- `frontend/src/app/app.routes.ts` y módulos de usuarios/asignaciones/proyectos/tareas.
- `frontend/e2e/**`.
- `.github/workflows/ec4-quality.yml`.
- `docs/EC4/**` y evidencias históricas, diferenciando fecha y commit.

## VALIDACIÓN DE SUFICIENCIA DE LOS DOS CRUD

Confirma operación por operación en base de datos, backend y UI:

### `app_user`

- CREATE: formulario `/users/new` y `POST /api/users`.
- READ listado: `/users` y `GET /api/users`.
- READ individual: `/users/:userId` y `GET /api/users/{userId}`.
- UPDATE: `/users/:userId/edit` y `PUT /api/users/{userId}`.
- DELETE: desactivación lógica mediante `DELETE /api/users/{userId}`; verificar el estado real (`is_active=false`), no describirlo como eliminación física.
- Revisar autorización `chiefGuard`, email único/normalizado, nombres, password y ausencia de secretos en respuestas.

### `task_assignment`

- CREATE: asignar desde `AssignmentDialog` y `POST /api/tasks/{taskId}/assignments`.
- READ listado: listado del diálogo y GET por tarea.
- READ individual: detalle de asignación y GET por clave compuesta.
- UPDATE: edición del motivo mediante PUT; comprobar que solo cambia `reason`.
- DELETE: revocación y DELETE por `(taskId, workerUserId)`.
- Revisar trabajador activo, autorización, no autoasignación, proyecto abierto, duplicidad, trim/default y límite de 500 caracteres.

**Decisión de alcance:** si ambos CRUD siguen completos, no implementar funcionalidad de negocio nueva. Si una operación realmente falta, documenta evidencia exacta y no inventes otra tabla; solicita revisión del alcance antes de una modificación de producto, porque la auditoría del plan había concluido que no hacía falta implementar nada nuevo y el enunciado prohíbe funcionalidad adicional.

## LÍNEA BASE DE CALIDAD

1. Inspecciona primero la configuración de test y confirma el datasource de cada suite.
2. Ejecuta los tests backend/frontend actuales y la cobertura si el entorno está disponible y se confirma que usa datos aislados.
3. Ejecuta las pruebas Playwright existentes solo si backend, frontend y BD de test están correctamente levantados. No sobrescribas `frontend/playwright-report/index.html`; redirige la salida nueva a un directorio temporal o dedicado.
4. Registra comandos exactos, versiones reales, fecha, duración cuando se conozca, conteos, fallos, skips y rutas de reportes.
5. Extrae JaCoCo LINE/BRANCH y Vitest Statements/Branches/Functions/Lines de los reportes generados en esta ejecución. No copies valores históricos como si fueran actuales.
6. Si una suite no se puede ejecutar, marca `BLOQUEADA` y explica la condición faltante; no marques PASS.
7. Conserva umbrales: JaCoCo LINE/BRANCH ≥85 %; Vitest Statements/Branches/Functions/Lines ≥85 %. No modifiques thresholds ni exclusiones.

## ESTADO ACTUAL QUE DEBES DIFERENCIAR

La auditoría del plan informa que los `.feature` de `backend/src/test/resources/features/ec4/` son BDD de integración API/DB, **no UI Based**. Las pruebas de `frontend/e2e/**` existentes son Playwright imperativo y no poseen aún la separación Features/Steps/Pages de POM. Confirma si esto sigue siendo cierto en el HEAD local. No presentes las pruebas backend Cucumber como pruebas UI.

## ENTREGABLE

Crear únicamente:

`docs/GCS-1RA-INSTANCIA/BASELINE_Y_CIERRE_ETAPA_0.md`

El archivo debe incluir:

1. Fecha, rama, HEAD local, HEAD remoto si se pudo leer, working tree y divergencia.
2. Inventario de archivos auditados.
3. Versiones exactas verificadas.
4. Arquitectura actual resumida.
5. Tabla de suficiencia CRUD para `app_user` y `task_assignment` por DB/API/UI.
6. Gaps reales que son relevantes para GCS.
7. Estado de pruebas existentes, separando unitarias, integración API, Playwright imperativo y BDD UI.
8. Línea base fresca de cobertura, comandos y artefactos o motivo del bloqueo.
9. Estado de GitHub Actions y ausencia/presencia de run real.
10. Confirmación de que no se necesita nuevo CRUD, salvo evidencia en contrario.
11. Riesgos y criterios de entrada para Etapa 1.

## QUALITY GATE — ETAPA 0

No declares la etapa aprobada hasta confirmar:

- Rama correcta y estado Git preservado.
- Dos CRUD existentes verificados en UI y backend.
- Proceso principal y sus páginas identificados.
- Base de pruebas separada confirmada.
- Línea base de cobertura medida o bloqueo documentado.
- Gaps de BDD UI/POM descritos con archivos concretos.
- Ninguna funcionalidad de negocio añadida.

## RESPUESTA FINAL

En español, resume estado inicial/final de Git, tablas verificadas, métricas recién medidas, pruebas ejecutadas/bloqueadas, archivos creados y veredicto del Quality Gate. No afirmes que implementaste BDD/POM en esta etapa.

</details>

---

# PROMPT 1 — ETAPA 1: DISEÑO BDD, PAIRWISE Y ARQUITECTURA POM

<details>
<summary><strong>Abrir prompt completo de Etapa 1</strong></summary>

## CONFIGURACIÓN Y ROL

Kilo Code · Code Mode · NVIDIA Nemotron 3.5 Super VL. Actúa como Principal Test Architect, Senior Playwright/TypeScript Engineer, BDD Specialist y QA Lead. Español obligatorio.

Repositorio `CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1`, rama `Refactor-E2`.

## OBJETIVO

Implementar la infraestructura de automatización BDD/Gherkin/UI Based con Playwright + POM, seleccionar un runner BDD compatible, estructurar carpetas comunes y crear una prueba smoke mínima de la arquitectura. Esta etapa prepara la infraestructura reutilizable para Etapas 2, 3 y 4; no implementa todavía las tres Features académicas completas.

## REGLAS COMUNES

- Comprobar rama, HEAD y `git status --short --branch` antes de editar.
- No cambiar de rama, no commits/push, no operaciones destructivas.
- Preservar todos los cambios previos; inspeccionar diff.
- No modificar lógica de negocio ni migraciones.
- No reducir cobertura ni eliminar tests existentes.
- Toda prueba destructiva o de UI debe usar exclusivamente `gestor_tareas_test`.
- No usar API para sustituir una acción UI que se está probando.
- No sobrescribir reportes Playwright históricos.
- No inventar ejecuciones, métricas ni evidencias.

## CONTEXTO TÉCNICO A CONFIRMAR

La auditoría del plan registra Angular 22.x, TypeScript 6.x, Node 24.x, `@playwright/test` 1.58.2, Vitest 4.x y `@vitest/coverage-v8`. Comprueba las versiones reales en `frontend/package.json`, `package-lock.json`, `node --version` y `npx playwright --version`.

La estructura E2E existente está en `frontend/e2e/` y usa `test`/`expect` imperativos. Las Features de `backend/src/test/resources/features/ec4/` son Cucumber-JVM de backend y no deben moverse ni transformarse: el nuevo BDD UI pertenece al frontend.

## 1. EVALUAR RUNNER GHERKIN

Primera opción: `playwright-bdd`, para ejecutar Gherkin mediante el runner de Playwright Test.

Antes de instalar:

1. Consulta la documentación y el repositorio oficiales actuales de `playwright-bdd`.
2. Comprueba versión estable (no prerelease por defecto), `engines`, `peerDependencies`, compatibilidad con Playwright 1.58.x, Node 24 y TypeScript 6.
3. Revisa changelog, ejemplos de configuración y modo oficial de generar tests.
4. Consulta metadatos del paquete (`npm view playwright-bdd version engines peerDependencies`) y confirma que la versión elegida es estable y compatible.
5. No uses una versión beta/next si existe una release estable compatible.
6. Instala versión exacta (`--save-exact`) y actualiza el lockfile de forma reproducible únicamente tras pasar las comprobaciones.

Fallback: `@cucumber/cucumber` + Playwright, solo si `playwright-bdd` falla una comprobación esencial. No instalar ambos runners. Documentar evidencia de la decisión.

No inventes imports, APIs ni opciones de configuración. Sigue los ejemplos oficiales correspondientes exactamente a la versión instalada.

## 2. ARQUITECTURA OBJETIVO

Implementa una estructura clara y mínima, adaptada a las convenciones ya existentes:

```text
frontend/e2e/
  features/
  steps/
  pages/
  components/
  fixtures/
  support/
  data/
    process/
    app-user/
    task-assignment/
  generated/       # solo si el runner requiere salida generada
```

Responsabilidades:

- `features/`: comportamiento en Gherkin español (`# language: es`).
- `steps/`: vincula expresiones Gherkin con métodos POM; sin locators ni lógica DOM.
- `pages/`: encapsula una página/área funcional y centraliza sus locators.
- `components/`: componentes reutilizables reales (navegación, confirmación, toast); no crear abstracciones innecesarias.
- `fixtures/`: browser/page, autenticación y preparación de precondiciones.
- `support/`: contexto de escenario, hooks, entorno y cleanup.
- `data/`: entradas deterministas, particiones y matrices.
- `generated/`: salida del generador; no editar manualmente y añadir a `.gitignore` si corresponde.

POM estricto:

- Steps nunca llaman `page.locator`, `getByRole`, `click`, `fill` ni selectores directamente.
- Los Page Objects encapsulan locators y acciones de la página.
- Los Components modelan widgets compartidos cuando existe reutilización real.
- Los fixtures crean un contexto aislado por escenario.
- Evita `BasePage` gigantes, `any`, singletons globales y helpers que oculten demasiado.
- TypeScript estricto; usa `Page`, `Locator`, tipos del dominio y retornos claros.

## 3. GHERKIN EN ESPAÑOL

Cada Feature debe iniciar con `# language: es`. Usa vocabulario de negocio, escenarios declarativos y resultados observables. No describas clics, IDs CSS, endpoints o SQL en Gherkin.

Usa las palabras oficiales en español que soporta Gherkin: `Característica`, `Antecedentes`, `Regla`, `Escenario`, `Esquema del escenario`, `Ejemplos`, `Dado`, `Cuando`, `Entonces`, `Y`, `Pero`.

No dupliques steps semánticamente idénticos con expresiones diferentes. Crea expresiones reutilizables y específicas.

## 4. FIXTURES, CONTEXTO Y AISLAMIENTO

Diseña:

- fixture de Playwright por escenario;
- autenticación UI para Jefe cuando el comportamiento implique autenticación;
- preparación de datos externos mediante API únicamente cuando sea precondición y no la operación probada;
- contexto tipado del escenario (IDs creados, datos únicos, estado necesario);
- cleanup específico y reversible;
- configuración central de URL y credenciales mediante variables de entorno.

No guardes credenciales reales en código ni reportes. No borres tablas completas. Respeta las claves foráneas y elimina únicamente registros creados por el escenario, en orden inverso de dependencias, si la limpieza por API/fixtures está autorizada.

Mantén `workers: 1` al inicio para evitar colisiones de datos; paraleliza únicamente después de demostrar aislamiento.

## 5. PRUEBA SMOKE DE ARQUITECTURA

Crea una Feature smoke pequeña y real que compruebe una vista pública estable (por ejemplo, formulario/título de login). Debe usar Gherkin → Step Definition → `LoginPage` y terminar con una assertion visible. No simules comportamiento. Debe ejecutarse por el comando configurado y generar un reporte.

La Feature smoke no sustituye:

- los 3 Happy Path del proceso principal;
- el CRUD app_user;
- el CRUD task_assignment.

Estos se implementan en etapas posteriores.

## 6. MATRICES DE PRUEBA: PREPARACIÓN DE ETAPAS 3 Y 4

Revisa los factores y matrices de las secciones 21–29 del plan `docs/GCS-1RA-INSTANCIA/ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md`.

No aceptes una tabla como Pairwise solo porque contenga varias filas. Debes demostrar que cada combinación de valores de cada par de factores del modelo aparece al menos una vez, considerando restricciones y combinaciones imposibles. Usa herramienta o script determinista y guarda modelo, restricciones, casos generados y verificador.

Separa:

- cobertura Pairwise de interacciones válidas/permitidas;
- EP para cubrir cada partición válida e inválida;
- BVA para cubrir límites y vecinos seleccionados.

No mezcles varios datos inválidos en un caso si impide identificar la causa del rechazo, salvo que exista un objetivo explícito de interacción y el resultado esperado esté definido.

Para `task_assignment` UPDATE, el plan identifica un único campo editable (`reason`). No inventes campos para producir una matriz artificial. Investiga si el estado anterior del motivo cambia el comportamiento verificable (por ejemplo, preservación ante rechazo); solo entonces puede proponerse como factor de estado independiente, con justificación funcional. Si no hay un segundo factor real, deja documentado que no existe Pairwise 2-way genuino y aplica EP+BVA de forma completa. No falsifiques cobertura Pairwise.

## 7. ENTREGABLES

Implementa infraestructura de tests, no funcionalidades de producto. Crea/actualiza:

- carpetas acordadas;
- configuración BDD + Playwright;
- `LoginPage` y componentes compartidos realmente necesarios;
- fixture/contexto/hook mínimo;
- Feature y Step Definitions smoke;
- scripts `package.json` para generar y ejecutar BDD según runner elegido;
- documentación `docs/GCS-1RA-INSTANCIA/ARQUITECTURA_BDD_POM.md` que explique capas, convenciones, comandos y decisión del runner;
- `docs/GCS-1RA-INSTANCIA/DECISIONES_PAIRWISE_EP_BVA.md` con el método y cómo se verificará la cobertura de pares.

No crees todavía las Features académicas completas ni reportes que simulen su ejecución.

## 8. VERIFICACIONES

Ejecuta, cuando el entorno esté disponible:

- instalación reproducible (`npm ci` tras actualizar lockfile);
- generación BDD;
- typecheck/build si están disponibles;
- smoke BDD en Chromium;
- tests unitarios existentes sin reducir cobertura.

Usa web-first assertions, locators accesibles y auto-waiting. Evita esperas fijas. Guarda trace/screenshot cuando falle. No uses `waitForTimeout` como solución de sincronización.

## QUALITY GATE — ETAPA 1

- Runner elegido y versión exacta justificadas.
- Comandos BDD repetibles y funcionales.
- Gherkin se interpreta en español.
- Smoke atraviesa Feature → Step → Page Object → UI real.
- Los Steps no tienen locators ni interacción directa.
- Fixtures aíslan escenarios y no exponen secretos.
- No existe runner BDD duplicado.
- Tests preexistentes continúan disponibles.
- No se modificó lógica de negocio ni DB.

Si falla la compatibilidad del runner, activa el fallback y registra por qué. No avances a Etapa 2 hasta tener smoke verde.

## RESPUESTA FINAL

Lista archivos, paquetes y versiones; explica runner y fallback si aplica; muestra comandos y resultados reales; describe la arquitectura y Quality Gate. Separa PASS, FAIL y BLOCKED. No declares las pruebas académicas completadas todavía.

</details>

---

# PROMPT 2 — ETAPA 2: AUTOMATIZACIÓN UI DEL PROCESO PRINCIPAL (PP-01..PP-03)

<details>
<summary><strong>Abrir prompt completo de Etapa 2</strong></summary>

## CONFIGURACIÓN Y ROL

Kilo Code Code Mode · NVIDIA Nemotron 3.5 Super VL. Actúa como Senior BDD Automation Engineer, Playwright/POM Specialist y QA Lead. Español obligatorio.

Repositorio: `CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1`; rama: `Refactor-E2`.

## OBJETIVO

Implementar y ejecutar **exactamente tres entradas Happy Path** del proceso principal del Gestor de Tareas Personales con Gherkin + BDD + Playwright + POM, interactuando con el navegador y realizando en UI todas las operaciones que forman parte del proceso.

Flujo académico:

`Proyecto → Etapa → Actividad → Tarea → Subtarea`

Códigos obligatorios: `PP-01`, `PP-02`, `PP-03`.

## REGLAS DE PRESERVACIÓN Y SEGURIDAD

- Verifica rama, HEAD, status y cambios locales antes de empezar. No cambies de rama.
- No uses reset, clean, stash, checkout destructivo, rebase ni force-push.
- No sobrescribas archivos ajenos; revisa diff.
- No commits/push.
- No cambies el dominio ni agregues funcionalidades de negocio.
- Solo `gestor_tareas_test`; verifica datasource antes de levantar o limpiar datos.
- No uses credenciales reales ni las escribas en reportes.
- No sobrescribas el reporte histórico `frontend/playwright-report/index.html`; usa salida nueva.

## PRERREQUISITO

Etapa 1 debe estar aprobada. Revisa `ARQUITECTURA_BDD_POM.md`, comandos del runner, estructura, `LoginPage`, fixtures y smoke. Si no están funcionando, corrige primero únicamente defectos de infraestructura bajo el alcance de Etapa 1 y documenta la desviación; no construyas encima de una base rota.

## AUDITORÍA FUNCIONAL ANTES DE IMPLEMENTAR

Inspecciona la UI real y sus componentes/rutas para entender cómo crear:

1. Proyecto.
2. Etapa dentro del proyecto.
3. Actividad dentro de la etapa.
4. Tarea dentro de la actividad.
5. Subtarea dentro de la tarea.

Revisa `frontend/src/app/app.routes.ts`, componentes de proyectos, workspace, WBS, formularios de tareas/subtareas y la prueba imperativa anterior `frontend/e2e/tasks/main-flow.spec.ts`. Usa la prueba anterior como evidencia de flujos y selectores posibles, no como sustituto del nuevo BDD/POM.

Determina las validaciones reales y el recorrido de UI. No inventes labels, botones, rutas o mensajes.

## REGLA CRÍTICA: EL FLUJO PRINCIPAL DEBE SER UI BASED

Para `PP-01`, `PP-02` y `PP-03`:

- Login mediante la UI.
- Crear Proyecto en la UI.
- Crear Etapa en la UI.
- Crear Actividad en la UI.
- Crear Tarea en la UI.
- Crear Subtarea en la UI.
- Verificar la jerarquía en la UI.
- Recargar y verificar persistencia visible.

**Prohibido crear por API/SQL cualquier entidad que sea parte de la secuencia que está probando el escenario.** No uses helpers existentes como `createProjectViaApi` para crear el proyecto probado, ni APIs de stages/activities/tasks/subtasks para reemplazar la UI. Fixtures/API se permiten únicamente para datos externos que no formen parte de ese flujo, siempre que sean necesarios y estén justificados.

## TRES ENTRADAS HAPPY PATH

Implementa preferentemente un `Esquema del escenario` con tres filas `Ejemplos`, o tres escenarios explícitos si hace más legible la trazabilidad. Debe haber exactamente tres conjuntos de datos distintos:

| Código | Proyecto | Etapa | Actividad | Tarea | Subtarea |
|---|---|---|---|---|---|
| PP-01 | Proyecto A | Etapa A | Actividad A | Tarea A | Subtarea A |
| PP-02 | Proyecto B | Etapa B | Actividad B | Tarea B | Subtarea B |
| PP-03 | Proyecto C | Etapa C | Actividad C | Tarea C | Subtarea C |

Los valores finales deben ser válidos según el sistema y únicos por ejecución. Usa un sufijo único por run (p. ej. timestamp/UUID) generado por helper tipado; no dejes datos duplicados ni escenarios acoplados.

Los tres casos son Happy Path. No agregues Unhappy Path al conjunto requerido del proceso principal.

## FEATURE EN ESPAÑOL

Crea `frontend/e2e/features/proceso-principal.feature` con `# language: es`.

La descripción debe expresar objetivo de negocio. Los pasos no deben mencionar selectores, endpoints, métodos internos ni SQL.

Cada escenario debe identificar código `PP-01`, `PP-02`, `PP-03` mediante tags, nombre o parámetro de Examples. Mantén una trazabilidad inequívoca en reportes.

## STEP DEFINITIONS Y POM

Crea `frontend/e2e/steps/main-process.steps.ts` o la convención correcta del runner seleccionado.

Los Steps solo orquestan métodos de Page Objects. No pueden contener:

- `page.locator`, `getByRole`, `getByLabel`;
- CSS/XPath/test IDs;
- `click`, `fill`, `selectOption`, `goto` directos;
- esperas o lógica de DOM.

Crea/ajusta Page Objects de responsabilidad única, según inspección real, por ejemplo:

- `ProjectListPage` / `ProjectFormPage`;
- `ProjectWorkspacePage`;
- `WbsPage`;
- `TaskPage`;
- `SubtaskPage` si existe pantalla/patrón independiente.

Reutiliza `LoginPage` y fixtures de Etapa 1. No crees clases innecesarias ni un `BasePage` monolítico.

Los Page Objects deben:

- encapsular locators;
- exponer métodos semánticos (`crearProyecto`, `crearEtapa`, etc.);
- validar postcondiciones relevantes con `expect` de Playwright cuando corresponda;
- reutilizar locators accesibles (role, label, texto); `data-testid` solo si hace falta un contrato estable;
- evitar CSS frágil y XPath.

## ASSERTIONS OBLIGATORIAS

Para cada entrada:

1. El usuario autenticado tiene permiso de crear el proyecto.
2. Cada elemento se crea con éxito mediante la UI.
3. La relación padre-hijo corresponde al elemento correcto.
4. La jerarquía completa se muestra de forma comprensible.
5. No hay duplicación accidental.
6. Tras recargar la página y reabrir el proyecto, toda la jerarquía sigue visible.
7. El reporte identifica PP-01/02/03 y el resultado real.

Espera las respuestas de red solo como corroboración diagnóstica (si hace falta), pero la aserción primaria debe ser visible y centrada en el comportamiento de usuario.

## AISLAMIENTO

- Contexto nuevo por escenario.
- Datos propios por escenario y ejecución.
- Preparación del usuario Jefe desde fixture/base de pruebas, autenticación ejecutada desde UI.
- Cleanup selectivo de datos creados por ese escenario, respetando FK, o estrategia de base efímera/restauración aprobada.
- No borrar toda la base de datos.
- No depender del orden PP-01 → PP-02 → PP-03.
- Mantén `workers: 1` mientras no se demuestre aislamiento concurrente.

## EJECUCIÓN Y EVIDENCIAS

Ejecuta los tres escenarios en Chromium de forma real. Usa la orden definida en Etapa 1. Guarda:

- reporte HTML nuevo;
- salida de consola;
- screenshots de éxito por escenario (además de screenshots automáticos en fallo);
- trace en fallos;
- IDs de datos de prueba no sensibles;
- tabla de resultados por código.

No sobrescribas `frontend/playwright-report/index.html` histórico. Guarda resultados en `docs/GCS-1RA-INSTANCIA/evidencias/proceso-principal/` o en un directorio de artefactos equivalente y estable.

## REGRESIÓN

Ejecuta además build frontend y tests relevantes existentes. No cambies lógica de producción para hacer pasar la automatización. Si encuentras un defecto funcional real, documenta el bug con evidencia y propone corrección separada; no amplíes el alcance de esta etapa sin trazabilidad.

## ENTREGABLES

- `frontend/e2e/features/proceso-principal.feature`.
- Steps del proceso principal.
- Page Objects requeridos.
- Datos/fixtures específicos si hacen falta.
- Reporte de ejecución PP-01..PP-03.
- Evidencias reales de las tres ejecuciones.
- Actualización de `docs/GCS-1RA-INSTANCIA/IMPLEMENTACION_ETAPA_2_PROCESO_PRINCIPAL.md` con decisiones, archivos, comandos, resultados, riesgos y trazabilidad.

## QUALITY GATE — ETAPA 2

- Exactamente 3 entradas Happy Path ejecutadas.
- Los cinco niveles se crean mediante UI en cada escenario.
- Ningún elemento del flujo probado se crea vía API/SQL.
- Feature en español y asociada al runner BDD real.
- Steps sin locators ni interacción directa.
- Page Objects centralizan interacción.
- Persistencia comprobada visualmente tras recarga.
- Tests existentes y build sin regresiones.
- Reportes y evidencias generados realmente.

Si falla cualquiera de los puntos, marca la etapa como `BLOQUEADA` o `PARCIAL`; no declares 3/3 aprobado.

## RESPUESTA FINAL

Indica PP-01, PP-02 y PP-03 con PASS/FAIL/BLOCKED; archivos creados; Page Objects; comandos ejecutados; resultados y evidencias; estado de Git; Quality Gate. No afirmes que las etapas CRUD ya están completadas.

</details>

---

# PROMPT 3 — ETAPA 3: AUTOMATIZACIÓN UI DEL CRUD `app_user`

<details>
<summary><strong>Abrir prompt completo de Etapa 3</strong></summary>

## CONFIGURACIÓN Y ROL

Kilo Code Code Mode · NVIDIA Nemotron 3.5 Super VL. Actúa como Senior QA Automation Engineer, ISTQB Test Analyst, Playwright-BDD/POM Engineer y especialista en seguridad de cuentas. Idioma: español.

Repositorio: `CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1`; rama `Refactor-E2`.

**Responsable principal:** Integrante 2.  
**Revisor cruzado:** Integrante 3.  
**Ventana del plan:** 06–07/12/2026.

## OBJETIVO

Automatizar desde la UI el CRUD completo de `app_user`, mediante BDD/Gherkin + Playwright + POM. INSERT y UPDATE deben aplicar Pairwise cuando los factores reales lo permitan, además de EP y BVA. DELETE y SELECT se limitan a Happy Path.

El CRUD de producto ya fue auditado como completo en backend y Angular. Esta etapa se concentra en pruebas y no debe añadir funcionalidades de negocio.

## SEGURIDAD, GIT Y DATOS

- Confirma rama, HEAD, `git status` y revisión de cambios previos. No cambies de rama.
- No reset, clean, stash, rebase, checkout destructivo, merge automático, commits ni pushes.
- Preserva toda modificación preexistente; no reemplaces pruebas ajenas.
- Ejecuta únicamente contra `gestor_tareas_test`. Verifica datasource, URL y credenciales antes de ejecutar.
- No imprimas password, password_hash, token ni secretos en consola, trace, screenshot, reportes o datos Markdown.
- Usa credenciales E2E mediante variables de entorno/fixture. No reutilices cuentas reales.
- No ejecutes CRUD sobre `gestor_tareas` de desarrollo ni producción.

## PRERREQUISITOS

- Etapa 1 aprobada (runner Gherkin, fixtures, Page Objects base).
- Etapa 2 integrada o disponible en la rama base (no sobrescribir Page Objects comunes).
- Revisa el estado real de los componentes `UserForm`, `UserList`, `UserDetail`, `UserEdit`, `UserService`, rutas y API antes de escribir pruebas.

## CONTRATO UI BASED

Para cada operación objeto de prueba, la acción CRUD debe realizarse desde la interfaz:

- CREATE: completar y enviar formulario de creación en UI.
- UPDATE: abrir el usuario, editar y guardar en UI.
- DELETE: abrir confirmación y desactivar en UI.
- SELECT: abrir listado/detalle desde UI.

Se permite preparar precondiciones mediante fixture/API (por ejemplo, crear el usuario que se va a editar o una cuenta duplicada) siempre que el CRUD que se está evaluando se ejecute realmente desde el navegador. Login debe realizarse en UI cuando el escenario evalúa un rol/autorización de interfaz.

## AUDITORÍA DE LOS CAMPOS REALES

Verifica en `UserController`, `UserRequests`, DTOs, dominio, validadores y componentes:

- `email`: obligatorio, formato, normalización lowercase, unicidad, máximo real (plan indica 254).
- `givenNames`: obligatorio, strip/trim según código y máximo real (plan indica 100).
- `familyNames`: obligatorio, strip/trim según código y máximo real (plan indica 100).
- `password`: obligatorio al crear, restricciones reales (plan indica 8–200); comprueba si es editable en UPDATE (la auditoría dice que no se actualiza por este CRUD).
- atributos protegidos: `is_chief`, `is_active`, `password_hash`, `password` no deben poder modificarse mediante mass assignment.

No uses cifras del plan sin revalidarlas en el código actual.

## FEATURE

Crea/actualiza:

`frontend/e2e/features/app-user-crud.feature`

Debe comenzar con `# language: es`. Usa lenguaje de negocio, no selectores ni endpoints. Cada escenario debe tener un código identificable y tags consistentes (`@app_user`, `@insert`, `@update`, `@delete`, `@select`, y código individual).

## PAIRWISE + EP + BVA — REGLAS DE DISEÑO

No etiquetes como Pairwise una colección de casos elegida intuitivamente. Demuestra cobertura de pares con un modelo de factores, niveles, restricciones y una matriz/verificador reproducible.

Proceso obligatorio:

1. Deriva factores y niveles desde campos y reglas reales.
2. Separa factores de entrada de precondiciones y reglas de negocio.
3. Define restricciones (por ejemplo, email duplicado requiere que ya exista una cuenta con ese email).
4. Genera un covering array determinista de strength 2 para combinaciones válidas y permitidas.
5. Verifica mecánicamente que cada par de valores permitido aparece al menos una vez.
6. Añade casos EP/BVA dirigidos para cubrir particiones inválidas y límites no cubiertos por la matriz.
7. Mantén negativos aislados cuando sea necesario para que el error esperado sea inequívoco.
8. Registra pares imposibles por restricciones y la razón; no los ocultes.

### INSERT `app_user`

Factores candidatos (ajustar a validación actual):

- email: único válido, formato inválido, duplicado, vacío, máximo y máximo+1;
- givenNames: válido típico, vacío/blancos, longitud máxima y sobre máximo;
- familyNames: válido típico, vacío/blancos, longitud máxima y sobre máximo;
- password: válida nominal, mínimo, mínimo−1, máximo y máximo+1.

El plan identifica como códigos iniciales `USR-INS-001` a `USR-INS-008`. Revalida y amplía/redistribuye filas si no ofrecen cobertura real completa. Conserva el prefijo de códigos para trazabilidad; no conserves una afirmación errónea de Pairwise solo por mantener una matriz histórica.

Diseña al menos:

- casos válidos con combinaciones de atributos y normalización;
- partición de email inválido;
- email duplicado;
- campo obligatorio vacío/blancos;
- contraseña bajo mínimo;
- valores de frontera de email/nombres/apellidos/contraseña, según límites reales.

BVA debe documentar valores vecinos apropiados. Para máximos, comprueba máximo−1, máximo y máximo+1; para mínimo, mínimo−1, mínimo y mínimo+1 cuando sean aplicables y observables desde el navegador.

### UPDATE `app_user`

Atributos editables auditados en el plan: email, givenNames, familyNames. Revalida.

Construye Pairwise real entre clases válidas de estos factores, con restricciones. Añade EP/BVA negativos específicos:

- email inválido;
- email duplicado de otro usuario;
- nombres vacíos/blancos;
- apellidos inválidos;
- longitudes máximas y máximo+1.

Al rechazar una modificación, comprueba que los valores previos siguen preservados. No supongas actualización parcial: verifica la transacción y el resultado observable real.

No incluyas `is_chief`, `is_active`, `password_hash` o password como campos editables. Añade una comprobación de seguridad mediante UI/API complementaria solo si forma parte de la verificación del contrato, nunca para alterar esos campos.

### DELETE — SOLO HAPPY PATH

Código base: `USR-DEL-001`.

El sistema realiza desactivación lógica, no borrado físico. El escenario debe comprobar:

- usuario de prueba activo y no referenciado de forma que impida la acción;
- acción de desactivar desde la UI;
- diálogo de confirmación;
- confirmar la acción;
- estado inactivo visible;
- fila preservada en BD como verificación complementaria si existe acceso de test;
- imposibilidad de iniciar sesión del usuario desactivado, usando la UI.

No redactes ni ejecutes escenarios negativos de DELETE. No describas la acción como `DELETE físico`.

### SELECT — SOLO HAPPY PATH

Crea, como mínimo:

- `USR-SEL-LIST-001`: listado visible con los usuarios de prueba;
- `USR-SEL-DETAIL-001`: detalle de un usuario existente.

Comprueba que la UI muestra nombres, apellidos, email y estado, y que no expone `password_hash`, password ni token. No diseñes Unhappy Path de SELECT.

## PAGE OBJECTS

Reutiliza/crea según la arquitectura de Etapa 1:

- `UserListPage`;
- `UserFormPage`;
- `UserDetailPage`;
- `UserEditPage`;
- `ConfirmationDialogComponent` y `ToastComponent` cuando apliquen.

Todos los selectores deben quedar dentro de Pages/Components. Los Steps solo llaman métodos de POM. Usa locators accesibles primero y `data-testid` como contrato explícito cuando no haya locator semántico estable.

## AISLAMIENTO Y DATOS

- Cada escenario crea o prepara sus propios usuarios.
- Emails únicos por ejecución; para duplicados, precrear controladamente la cuenta y luego intentar crear desde la UI.
- No depender del orden de escenarios.
- No usar cuentas sembradas compartidas para operaciones que las cambien/desactiven.
- Cleanup selectivo, seguro y en test DB.
- Concurrencia `workers: 1` hasta demostrar aislamiento.

## EVIDENCIA Y RESULTADOS

Cada escenario debe generar un resultado identificable con:

- código y nombre;
- técnica (Pairwise/EP/BVA/Happy Path);
- datos o ID de conjunto de datos (no credenciales);
- resultado esperado y real;
- PASS/FAIL/BLOCKED;
- fecha y entorno;
- screenshot real de éxito para escenarios académicos clave;
- trace/screenshot en fallo;
- referencia al Page Object y Step Definition.

Guardar en `docs/GCS-1RA-INSTANCIA/evidencias/app-user/` y actualizar un índice README.

## EJECUCIÓN

Ejecuta Feature completa y regresión relevante. Comandos exactos dependen del runner instalado en Etapa 1. Ejecuta Chromium headed al menos una vez para verificación visual y headless para automatización repetible si el entorno lo permite. No uses esperas fijas ni selectores frágiles.

## DOCUMENTACIÓN DE ETAPA

Crear/actualizar:

`docs/GCS-1RA-INSTANCIA/IMPLEMENTACION_ETAPA_3_APP_USER.md`

Debe contener:

1. Auditoría breve de atributos/validaciones.
2. Matrices EP/BVA y modelo Pairwise.
3. Evidencia de cobertura de pares.
4. Escenarios y códigos.
5. Mapeo Feature → Step → Page Object.
6. Resultados reales por escenario.
7. Evidencias y enlaces.
8. Hallazgos/limitaciones y riesgos.
9. Estado de regresión y Git.

## QUALITY GATE — ETAPA 3

- CREATE, UPDATE, DELETE y SELECT probados desde UI.
- INSERT y UPDATE cubren Pairwise válido cuando hay factores independientes, más EP+BVA.
- Cobertura de pares calculada/verificada, no afirmada informalmente.
- DELETE únicamente Happy Path, descrito como desactivación lógica.
- SELECT listado y detalle Happy Path.
- Seguridad: sin secretos en UI/reportes y sin escalamiento de privilegios.
- Steps libres de locators; POM centralizado.
- Escenarios aislados y reproducibles.
- No hay regresiones ni cambios de producto innecesarios.

## RESPUESTA FINAL

Entrega tabla de escenarios con códigos, técnicas y resultados. Lista matrices, porcentaje/cobertura Pairwise demostrable, Pages/Steps modificados, evidencias, comandos y Quality Gate. No declares PASS para ejecuciones que no ocurrieron.

</details>

---

# PROMPT 4 — ETAPA 4: AUTOMATIZACIÓN UI DEL CRUD `task_assignment`

<details>
<summary><strong>Abrir prompt completo de Etapa 4</strong></summary>

## CONFIGURACIÓN Y ROL

Kilo Code Code Mode · NVIDIA Nemotron 3.5 Super VL. Actúa como Senior QA Automation Engineer, ISTQB Test Analyst, Playwright-BDD/POM Specialist y especialista en aplicaciones web con reglas de asignación/autorización.

**Responsable principal:** Integrante 3.  
**Revisor cruzado:** Integrante 1.  
**Ventana del plan:** 07–08/12/2026.

Repositorio: `CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1`; rama `Refactor-E2`.

## OBJETIVO

Automatizar desde el navegador el CRUD completo de `task_assignment` mediante BDD/Gherkin + Playwright + POM. INSERT y UPDATE deben usar Pairwise cuando el modelo tenga factores legítimos, además de EP/BVA; DELETE y SELECT deben cubrir solamente Happy Path.

## REGLAS DE PRESERVACIÓN Y SEGURIDAD

- Comprueba rama/HEAD/status/diff antes de modificar. No cambies de rama automáticamente.
- No reset, clean, stash, rebase, checkout destructivo, merge automático, commit ni push.
- Respeta los cambios ya integrados por Etapas 1–3.
- No crees tablas, migraciones, endpoints ni capacidades de negocio nuevas: el CRUD ya existe.
- Solo `gestor_tareas_test`; confirma la conexión real.
- Credenciales por entorno; no exponer tokens/passwords.
- Reportes en directorio nuevo; no sobrescribir artefactos históricos.

## PRERREQUISITOS Y AUDITORÍA

- Etapa 1 aprobada.
- Verifica si Etapa 2 y Etapa 3 están integradas. No sobrescribas infraestructura o trabajo de `app_user`.
- Inspecciona `AssignmentDialog`, servicios/modelos WBS, `HierarchyController`, `AssignmentPolicy`, `TaskAssignment`, `V006__task_assignment_reason.sql` y E2E existente `frontend/e2e/tasks/task-assignment.spec.ts`.
- Confirma rutas/acciones exactas, roles y mensajes visibles.

## CONTRATO UI BASED

La asignación que se está evaluando debe realizarse desde UI. Se puede crear por API/fixture el proyecto, etapa, actividad y tarea como **precondición** externa, así como preparar un trabajador activo/inactivo; no se puede crear la asignación objeto del test por API.

Cuando el escenario evalúe permisos de rol, iniciar sesión mediante la UI con el rol correspondiente. No ocultar un actor no autorizado sustituyendo el navegador por un token/API call.

## REGLAS DE DOMINIO QUE DEBES REVALIDAR

El plan identifica:

- clave compuesta `(task_id, worker_user_id)`;
- `reason` varchar(500), nullable;
- motivo por defecto `Asignación de Personal`;
- trim y vacío/nulo/blancos normalizados al default;
- trabajador existente y activo;
- no autoasignación;
- actor Jefe o Encargado autorizado del proyecto;
- proyecto abierto;
- no duplicidad;
- UPDATE solo cambia `reason`;
- inmutables: `task_id`, `worker_user_id`, `assigned_at`, `assigned_by_user_id`.

Confirma todo contra el HEAD actual antes de codificar.

## FEATURE

Crear/actualizar:

`frontend/e2e/features/task-assignment-crud.feature`

Usar `# language: es`, términos de negocio y tags/códigos individuales. Gherkin no debe exponer selectors, endpoints, SQL o clases internas.

## INSERT — PAIRWISE + EP + BVA

Factores candidatos del plan:

1. Trabajador: activo/elegible, inactivo, inexistente, el propio actor si aplica.
2. Motivo: texto explícito, vacío/nulo/blancos, 1 carácter, nominal, 499, 500 y 501 caracteres.
3. Autorización: Jefe/Encargado con permiso, Personal sin permiso.
4. Estado del proyecto: abierto/cerrado.
5. Duplicidad: asignación no existente/existente.

No combines factores incompatibles o que impidan una interpretación clara. Modela restricciones explícitas y genera una matriz determinista que cubra pares factibles. Documenta pares imposibles y por qué.

Códigos existentes propuestos en el plan `ASG-INS-001` a `ASG-INS-008`:

- trabajador activo + motivo explícito normalizado;
- trabajador activo + motivo vacío/default;
- motivo de 500 caracteres aceptado;
- motivo de 501 rechazado;
- trabajador inactivo rechazado;
- asignación duplicada rechazada;
- actor Personal sin autorización rechazado;
- solo espacios normalizados al default.

Comprueba si estas filas cubren de verdad los pares requeridos. Si no, amplía la matriz y conserva trazabilidad de los códigos existentes. No afirmes Pairwise 100 % sin tabla/mecanismo que lo demuestre.

Para cada caso, la acción de asignar se hace mediante el diálogo UI y la comprobación principal es visible. API/BD pueden confirmar persistencia, no sustituir la acción de usuario.

## UPDATE — RAZONAMIENTO PAIRWISE, EP Y BVA

El plan auditó que `reason` es el único campo editable. No incluyas `task_id`, `worker_user_id`, `assigned_at` o `assigned_by_user_id` como falsos factores del payload.

Antes de decidir el modelo:

1. Verifica el contrato de UPDATE en controller, request, servicio y UI.
2. Determina si el motivo previamente persistido puede influir en un resultado observable (por ejemplo, un intento inválido debe conservar el motivo anterior).
3. Si el estado previo es una dimensión funcional genuina, puedes modelar `motivo previo` × `motivo nuevo` como factores de estado/entrada, justificarlo y comprobar cobertura de pares.
4. Si el comportamiento no depende de un factor independiente, documenta que el modelo tiene una sola dimensión editable y que Pairwise 2-way no es matemáticamente aplicable; no inventes campos ni llames Pairwise a EP+BVA.
5. Cubre íntegramente EP+BVA sobre el motivo: vacío/nulo/blancos, texto válido, 1, 499, 500 y 501; confirma comportamiento real de normalización.

Códigos base del plan `ASG-UPD-001` a `ASG-UPD-005`:

- motivo explícito válido;
- vacío/nulo → default;
- 500 caracteres aceptados;
- 501 caracteres rechazados y motivo anterior preservado;
- solo espacios → default.

Comprueba después de cada UPDATE que las claves y campos de auditoría permanecen iguales. No se puede modificar de forma colateral la identidad de la asignación.

## DELETE — SOLO HAPPY PATH

Código base: `ASG-DEL-001`.

- Preparar una asignación existente.
- Abrir diálogo desde tarea.
- Revocar desde UI.
- Confirmar cuando la interfaz lo requiera.
- Verificar que desaparece del listado y que persiste tras recargar.

No crear Unhappy Path de DELETE.

## SELECT — SOLO HAPPY PATH

Crear escenarios identificados como:

- `ASG-SEL-LIST-001`: visualizar listado de asignaciones de una tarea.
- `ASG-SEL-DETAIL-001`: abrir detalle individual de una asignación existente por tarea/trabajador.

Verificar trabajador, tarea, motivo y datos de auditoría visibles según la UI. No crear Unhappy Path de SELECT.

## PAGE OBJECTS Y STEPS

Implementar o adaptar `AssignmentDialogPage` y componentes como `ConfirmationDialogComponent`/`ToastComponent` si son necesarios.

POM debe encapsular:

- abrir asignaciones para una tarea;
- seleccionar trabajador;
- ingresar motivo;
- confirmar asignación;
- abrir detalle;
- editar/guardar motivo;
- volver al listado;
- revocar y confirmar;
- verificar mensajes/estados/lista.

Los Steps no contienen locators, CSS, XPath, `click`, `fill` ni `page.*`. Solo llaman métodos semánticos de Page Objects.

## FIXTURES Y ESTADO DE PRUEBA

- Preparar tarea/proyecto y trabajadores de prueba mediante fixture/API solo para precondiciones.
- Los usuarios deben tener roles reales y permisos verificables.
- Evitar autoasignación en Happy Paths válidos si la política lo prohíbe.
- Crear IDs únicos de escenario.
- No compartir asignaciones mutables.
- Cleanup selectivo en orden FK; nunca truncar tablas.
- `workers: 1` hasta demostrar aislamiento.

## ASSERTIONS Y EVIDENCIAS

- Verificar la respuesta visible de cada acción.
- Comprobar trim y default cuando corresponda.
- Confirmar longitud máxima y rechazo de 501.
- Confirmar ausencia de duplicados.
- Verificar permisos, estado activo y proyecto abierto.
- Verificar persistencia tras cerrar/reabrir diálogo y recargar.
- Comparar inmutables antes/después del UPDATE usando verificación complementaria autorizada.

Guardar screenshots/reportes en:

`docs/GCS-1RA-INSTANCIA/evidencias/task-assignment/`

Cada escenario debe tener código, técnica, resultado esperado/real, estado, fecha, entorno, Page Object y Step asociado. Guardar traces en fallos. No sobrescribir reportes históricos.

## DOCUMENTACIÓN DE ETAPA

Crear:

`docs/GCS-1RA-INSTANCIA/IMPLEMENTACION_ETAPA_4_TASK_ASSIGNMENT.md`

Incluir:

1. Reglas de dominio comprobadas.
2. Matriz Pairwise/EP/BVA con restricciones y cobertura demostrada.
3. Justificación de UPDATE si Pairwise 2-way no es aplicable.
4. Features y códigos de escenario.
5. Mapeo Steps → Pages → UI.
6. Resultados reales y capturas.
7. Inmutables comprobados.
8. Riesgos, defectos y regresión.
9. Estado de Git y Quality Gate.

## QUALITY GATE — ETAPA 4

- CRUD completo probado desde UI.
- INSERT: matriz Pairwise válida y demostrada + EP+BVA.
- UPDATE: Pairwise solo si existen factores reales independientes; de lo contrario explicación rigurosa + EP+BVA completa.
- DELETE/SELECT solo Happy Path.
- Campos de identidad y auditoría no se modifican en UPDATE.
- Pruebas aisladas, reproducibles y sin secretos.
- Steps desacoplados de locators.
- No hay funcionalidad de negocio innecesaria ni regresiones.

## RESPUESTA FINAL

Presenta tabla completa de códigos, técnica y resultados reales; detalla cobertura de pares y restricciones; archivos POM/Feature/Steps; evidencias; comandos; estado Git y decisión de Quality Gate.

</details>

---

# PROMPT 5 — ETAPA 5: INTEGRACIÓN, REGRESIÓN, COBERTURA Y CI

<details>
<summary><strong>Abrir prompt completo de Etapa 5</strong></summary>

## CONFIGURACIÓN Y ROL

Kilo Code Code Mode · NVIDIA Nemotron 3.5 Super VL. Actúa como Release Engineer, Principal QA, Playwright CI Specialist y especialista en seguridad de pipelines.

**Responsables:** los tres integrantes; Integrante 1 coordina.  
**Fecha planificada:** 08/12/2026.

## OBJETIVO

Integrar y estabilizar la infraestructura BDD + POM y las tres Features académicas; ejecutar regresión completa; verificar cobertura; extender el workflow existente `.github/workflows/ec4-quality.yml` para ejecutar el BDD UI; recopilar reportes y evidencias fiables.

## REGLAS DE SEGURIDAD

- Verifica rama/HEAD/status y no sobrescribas cambios locales.
- No reset, clean, stash, rebase, checkout destructivo ni force-push.
- No hagas commits, pushes ni merges sin autorización explícita.
- No crees un workflow paralelo si el existente puede ampliarse.
- No reduzcas thresholds ni añadas exclusiones artificiales.
- Solo DB `gestor_tareas_test` en ejecución local/CI.
- No muestres secretos en stdout, artifacts ni capturas.
- No reemplaces `frontend/playwright-report/index.html` histórico.

## MATRIZ DE INTEGRACIÓN OBLIGATORIA

Integra:

1. Feature `proceso-principal.feature`: PP-01, PP-02, PP-03 (3 Happy Path).
2. Feature `app-user-crud.feature`: INSERT Pairwise/EP/BVA, UPDATE Pairwise/EP/BVA, DELETE Happy Path, SELECT listado y detalle Happy Path.
3. Feature `task-assignment-crud.feature`: INSERT Pairwise/EP/BVA, UPDATE según modelo real/EP/BVA, DELETE Happy Path, SELECT listado y detalle Happy Path.

Confirma que todas las Features usan `# language: es`, que el runner ejecuta los escenarios y que cada código aparece en el reporte. No cuentes tests backend Cucumber como cobertura UI.

## REVISIÓN POM

Haz una revisión estática de la arquitectura:

- Feature contiene comportamiento y no selectores.
- Step Definitions no contienen locators, `page.*`, CSS/XPath ni interacción directa.
- Page Objects centralizan selectors y operaciones.
- Components representan widgets compartidos reales.
- Fixtures aíslan Browser Context y datos.
- Hooks/cleanup no eliminan datos externos.
- No hay duplicación innecesaria ni clase global con todo el sistema.
- TypeScript compila con `strict` configurado.

Si encuentras incumplimientos, corrígelos sin cambiar el comportamiento académico ni eliminar escenarios.

## EJECUCIÓN COMPLETA LOCAL

Verifica antes de ejecutar:

- PostgreSQL 18 y `gestor_tareas_test` disponibles;
- migraciones correctas;
- backend en perfil/test con datasource aislado;
- frontend en puerto/configuración usada por Playwright;
- usuarios/roles de prueba correctamente preparados;
- variables de entorno presentes sin imprimir sus valores.

Ejecuta, según scripts reales del proyecto:

1. backend: `mvn -B verify` (incluye tests ya configurados y JaCoCo; confirma el perfil real);
2. frontend unitario con cobertura: `npx ng test --watch=false --coverage` o script vigente;
3. build frontend: `npm run build`;
4. generación BDD (`bddgen` o comando exacto del runner);
5. toda la suite BDD UI/Playwright en Chromium;
6. pruebas E2E preexistentes que sigan siendo relevantes;
7. análisis estático/lint/typecheck configurado.

No ejecutes un comando solo porque aparece aquí: primero verifica que el script existe y que su configuración usa la DB de test. Guarda log por comando y exit code.

## COBERTURA — UMBRALES NO NEGOCIABLES

### Backend JaCoCo

- LINE ≥85 %.
- BRANCH ≥85 %.

### Frontend Vitest

- Statements ≥85 %.
- Branches ≥85 %.
- Functions ≥85 %.
- Lines ≥85 %.

Extrae cifras de reportes recién generados (`jacoco.csv`, `coverage-final.json` o HTML). Compara con baseline de Etapa 0. No confundas cobertura de código con número de escenarios, Pairwise ni cobertura de requisitos.

Si una métrica cae bajo 85 %:

- identifica clases/archivos/líneas/ramas faltantes;
- agrega pruebas unitarias o de integración pertinentes;
- no agregues tests triviales que solo ejecuten código sin validar comportamiento;
- no reduzcas thresholds;
- no excluyas código solo para elevar el porcentaje.

Las pruebas UI BDD no reemplazan las pruebas unitarias que miden cobertura de frontend mediante Vitest.

## EXTENDER GITHUB ACTIONS

Inspecciona `.github/workflows/ec4-quality.yml` línea por línea. Amplía el pipeline existente solo lo necesario para ejecutar BDD UI + POM después de levantar el stack.

Diseño esperado, adaptado al workflow actual:

1. PostgreSQL 18 como service container.
2. Crear `gestor_tareas_test` y aplicar migraciones V001–V006 con el procedimiento del repositorio.
3. Sembrar identidades de prueba solo para CI y con credenciales no productivas.
4. Iniciar backend con Java 21 y puerto/configuración real.
5. Iniciar Angular/servidor frontend en el puerto esperado por Playwright.
6. Esperar readiness con comprobaciones HTTP/reintentos; no `sleep` fijo.
7. Instalar Chromium con la versión Playwright del lockfile.
8. Generar y ejecutar escenarios BDD UI.
9. Publicar HTML report, screenshots, traces, logs y cobertura como artifacts con retención limitada.
10. Hacer fallar el workflow ante escenarios fallidos o thresholds bajos.

Seguridad:

- `permissions` mínimos por workflow/job.
- Pin de Actions de terceros por SHA completo cuando el estándar del repositorio lo permita.
- No usar `pull_request_target` para ejecutar código no confiable con secretos.
- No interpolar datos de PR directamente en shell.
- No imprimir secretos.
- No usar `write-all`.
- No subir `.env`, JWT, passwords, hashes ni data de producción.

No crees un job de deployment/CD: el alcance es CI, no existe destino de despliegue confirmado.

## VALIDAR EJECUCIÓN REAL DE CI

Después de editar workflow:

- verifica sintaxis y referencias;
- revisa triggers para `Refactor-E2`;
- si el entorno GitHub está autorizado y disponible, dispara el workflow por el mecanismo permitido o realiza push solo si el usuario lo autorizó expresamente (por defecto no push);
- consulta el run remoto, commit SHA, status de cada job, conclusión y artifacts.

Si no existe run remoto verificable, deja el gate como `PENDIENTE/BLOCKED`. Una validación local del YAML no es una ejecución CI.

## CORRECCIÓN DE FLAKINESS

- Sustituye esperas fijas por condiciones de UI/respuesta.
- Locators por role/label/text antes que CSS.
- Usa assertions web-first y auto-waiting.
- Evita dependencias entre escenarios.
- Usa IDs únicos y cleanup selectivo.
- No aumentes retries para esconder fallos. Registra primera ejecución y retries.
- Mantén trace/screenshot en fallos.

## ENTREGABLES

- Workflow existente actualizado, sin duplicado.
- Suite integrada y comandos reproducibles.
- `docs/GCS-1RA-INSTANCIA/REPORTE_INTEGRACION_REGRESION_CI.md`.
- Tabla de escenarios UI BDD con resultado por código.
- Reportes de backend, Vitest, build, Playwright y CI.
- Evidencias nuevas con fecha/commit.
- Tabla de Quality Gates con PASS/FAIL/BLOCKED.

## QUALITY GATE — ETAPA 5

- PP-01..PP-03 pasan en UI.
- CRUD app_user y task_assignment en UI pasan según matrices.
- INSERT/UPDATE tienen evidencia de Pairwise/EP/BVA según factores reales.
- DELETE/SELECT solo Happy Path.
- POM review aprobada.
- JaCoCo LINE/BRANCH ≥85 %.
- Vitest Statements/Branches/Functions/Lines ≥85 %.
- Build, tests y regresión sin fallos.
- Workflow ampliado y sintácticamente válido.
- Solo marcar CI PASS cuando exista run remoto exitoso con SHA identificable.

## RESPUESTA FINAL

Presenta resumen con conteos por Feature/escenario, resultados, cobertura fresca, workflow y link/run remoto si existe, artifacts, cambios, estado Git y Quality Gates. Separa local PASS y GitHub Actions PASS.

</details>

---

# PROMPT 6 — ETAPA 6: DOCUMENTACIÓN, EVIDENCIAS E INFORMES FINALES

<details>
<summary><strong>Abrir prompt completo de Etapa 6</strong></summary>

## CONFIGURACIÓN Y ROL

Kilo Code Code Mode · NVIDIA Nemotron 3.5 Super VL. Actúa como Technical Writer, QA Documentation Lead, Software Test Auditor y especialista en documentación académica UCB. Idioma: español.

**Responsables:** los tres integrantes.  
**Ventana:** 08–09/12/2026.  
**Entrega académica:** 09/12/2026.

## OBJETIVO

Generar documentación académica y técnica completa, individual por integrante, basada únicamente en código, escenarios, Page Objects, ejecuciones, capturas y reportes reales de las Etapas 0–5. Preparar el documento obligatorio del Anexo 2 y sus evidencias.

El documento académico exige PDF individual por integrante y estos nueve apartados exactos:

1. Portada: nombre del proyecto, integrantes, docente, asignatura y fecha.
2. Introducción: propósito del sistema y pruebas a realizar.
3. Desarrollo del sistema: descripción de funcionalidades.
4. Formulación de escenarios: por cada CRUD y proceso principal, códigos agrupados en tablas.
5. Arquitectura de estructuración interna de las pruebas: captura de scripts POM y explicación de las capas/carpetas.
6. Step Definitions: por cada escenario, descripción de implementación y código, organizado en tablas.
7. Ejecución de pruebas: resultado de cada escenario, organizado en tablas.
8. Conclusiones y lecciones aprendidas.
9. Anexos: enlaces al repositorio y evidencias pertinentes.

No agregues preguntas de defensa, cuestionarios ni apartados no solicitados.

## REGLAS DE VERACIDAD

- Cada cifra, captura, estado PASS y fecha debe proceder de un artefacto real.
- Nunca inventes una ejecución, screenshot, porcentaje, run de CI, commit, integrante o Step Definition.
- Distingue pruebas UI BDD de pruebas de integración API/DB del backend y de tests unitarios Vitest/JUnit.
- Distingue resultados locales de GitHub Actions.
- Indica el commit SHA que corresponde a cada ejecución; no mezcles resultados de SHAs distintos sin explicarlo.
- Un escenario sin resultado es `NO EJECUTADO`, no PASS.
- Un run de CI no ejecutado se marca `PENDIENTE`, no CI verde.
- No incluir secretos, contraseñas, JWT, hashes ni emails personales reales.

## REGLAS GIT Y PRESERVACIÓN

- Antes de empezar, verifica rama, HEAD, status y diff.
- No cambies de rama ni hagas reset/clean/stash/rebase/force-push.
- No commits ni pushes.
- No sobrescribas archivos de código o reportes históricos.
- Los documentos nuevos deben quedar dentro de `docs/GCS-1RA-INSTANCIA/`.

## FUENTES A RECOLECTAR

Lee código y artefactos actuales, no solo los informes anteriores:

- Features Gherkin del proceso principal, `app_user` y `task_assignment`.
- Step Definitions y todos los métodos invocados.
- Page Objects y Component Objects.
- Fixtures, Hooks, Support y datos Pairwise.
- `playwright.config.ts` y package scripts.
- Reportes de ejecución BDD/Playwright y logs.
- screenshots reales por escenario.
- JaCoCo HTML/CSV y Vitest HTML/JSON recién generados.
- `ec4-quality.yml` y run real de GitHub Actions si existe.
- Bitácoras y decisiones de etapas.
- README y enlace de rama del repositorio.

Si un reporte fue producido antes de una modificación de código, identifica su SHA y no lo atribuyas al HEAD actual.

## ESTRUCTURA DE DOCUMENTOS

Crear/actualizar la estructura real sin duplicar documentos ya existentes:

```text
docs/GCS-1RA-INSTANCIA/
  ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md
  BASELINE_Y_CIERRE_ETAPA_0.md
  ARQUITECTURA_BDD_POM.md
  DECISIONES_PAIRWISE_EP_BVA.md
  IMPLEMENTACION_ETAPA_2_PROCESO_PRINCIPAL.md
  IMPLEMENTACION_ETAPA_3_APP_USER.md
  IMPLEMENTACION_ETAPA_4_TASK_ASSIGNMENT.md
  REPORTE_INTEGRACION_REGRESION_CI.md
  evidencias/
    estructura-pom/
    proceso-principal/
    app-user/
    task-assignment/
    pairwise/
    ejecucion/
    playwright/
    cobertura/
  informes/
```

Adapta nombres a archivos existentes para evitar duplicados innecesarios. Conserva el análisis/plan original; no lo reescribas como si fuera el informe de resultados.

## INFORMES INDIVIDUALES

Genera tres informes, uno por cada miembro:

- `INFORME_GCS_INTEGRANTE_1.docx` y `.pdf`
- `INFORME_GCS_INTEGRANTE_2.docx` y `.pdf`
- `INFORME_GCS_INTEGRANTE_3.docx` y `.pdf`

Si los nombres oficiales no están en el repositorio/documentos, deja `Integrante 1/2/3` como identificador y marca el dato de nombre para completar; no inventes nombres.

Los tres informes deben seguir la misma estructura de nueve apartados, pero cada uno debe reflejar contribuciones individuales verificables además del resultado conjunto. Si el profesor exige exactamente el PDF individual, el `.pdf` es el entregable y el `.docx` es fuente editable auxiliar. No elimines ni omitas el apartado de portada del Anexo 2.

No inventes la Guía UCB si no está disponible. Revisa los documentos de formato existentes. Si se han especificado pautas formales (A4, Arial/Times New Roman, 12 pt, títulos jerarquizados, 1.5, texto justificado, márgenes 2.5 cm, numeración inferior derecha), aplícalas; si no puedes verificar una pauta en la guía, no afirmes que está prescrita.

## CONTENIDO OBLIGATORIO DE LOS NUEVE APARTADOS

### 1. Portada

Nombre del proyecto, nombre de cada integrante (solo dato real), docente, asignatura, fecha de entrega. La portada va dentro del informe, según el Anexo 2.

### 2. Introducción

Explica el propósito del Gestor de Tareas Personales y el objetivo de la instancia: UI Based con BDD/Gherkin + POM para proceso principal y dos CRUD.

### 3. Desarrollo del sistema

Describe funcionalidades existentes y alcance de las pruebas. No atribuyas al trabajo nuevas funcionalidades de negocio que no se hayan implementado.

### 4. Formulación de escenarios

Incluye tablas separadas para:

- Proceso principal PP-01..PP-03.
- `app_user`: INSERT, UPDATE, DELETE, SELECT listado y SELECT individual.
- `task_assignment`: INSERT, UPDATE, DELETE, SELECT listado y SELECT individual.

Cada fila: código, comportamiento, tipo, técnica, datos/Examples, precondiciones y resultado esperado. Adjunta o enlaza las matrices Pairwise, EP y BVA; explica constraints y pares no factibles.

### 5. Arquitectura de estructuración interna de pruebas

Incluye una captura real y legible de la estructura `frontend/e2e/` después de implementar POM. Explica las capas:

- Features;
- Step Definitions;
- Pages;
- Components;
- Fixtures;
- Support/Hooks/Context;
- Data;
- Generated (si se usa).

Incluye diagrama de flujo de ejecución Feature → Step → Page/Component → UI → assertion. No presentes el diagrama como captura de código real.

### 6. Step Definitions

Por cada escenario/código, mostrar:

- descripción en lenguaje entendible;
- step Gherkin;
- función/Step Definition real;
- método Page Object invocado;
- archivo y ubicación.

Organiza el mapeo en tablas. Incluye extractos de código reales y legibles; no pegues archivos enteros ni inventes métodos. Para una matriz grande, puedes agrupar por operaciones siempre que cada código de escenario quede trazado a los Steps que realmente ejecuta.

### 7. Ejecución de pruebas

Tabla por cada escenario con:

- código;
- nombre;
- tipo Happy/Unhappy según la regla;
- técnica;
- datos/ID de dataset;
- resultado esperado;
- resultado real;
- estado PASS/FAIL/BLOCKED/NO EJECUTADO;
- fecha;
- SHA de código;
- evidencia/ruta/reporte.

Incluye totales, fallos, skips y retries; no ocultes resultados fallidos o bloqueados.

### 8. Conclusiones y lecciones aprendidas

Reflexiona con base en la experiencia real sobre BDD, colaboración, POM, robustez UI, Pairwise, EP, BVA, aislamiento, cobertura, flakiness y dificultades solucionadas. Separa hechos del equipo de recomendaciones.

### 9. Anexos

Enlace al repositorio y rama `Refactor-E2`; enlaces a Features, Steps, Pages, matrices, reportes, evidencias y workflow; otros anexos útiles. No incluir preguntas de defensa.

## EVIDENCIAS REALES

Índice `docs/GCS-1RA-INSTANCIA/evidencias/README.md` debe mapear:

- código de evidencia;
- escenario relacionado;
- descripción;
- fecha;
- SHA;
- archivo;
- qué requisito acredita.

Capturas centradas y legibles en el informe; incluir pie de figura que describa lo observado. No uses screenshots viejas como evidencia de la versión nueva. Verifica que cada archivo referenciado exista.

## COBERTURA

Explica las herramientas y las métricas reales:

- JaCoCo: LINE y BRANCH, thresholds ≥85 %.
- Vitest + coverage-v8: Statements, Branches, Functions y Lines, cada una ≥85 %.

Adjunta capturas/gráficos tomados del reporte original. Si no hay captura, no dibujes una simulación; incluye enlace/ruta del reporte y registra que falta evidencia visual.

No equipares cantidad de pruebas con cobertura.

## VALIDACIÓN DE DOCUMENTOS

Antes de cerrar:

1. Comprueba que todos los 9 apartados aparecen en los tres PDFs.
2. Comprueba que todas las filas de escenarios están trazadas a Feature/Steps/Pages.
3. Verifica resultados escenario por escenario.
4. Verifica que cada screenshot/artefacto existe.
5. Abre/renderiza DOCX y PDF; revisa tablas partidas, imágenes cortadas, código ilegible, numeración y saltos.
6. Comprueba que el PDF tiene texto seleccionable cuando sea posible.
7. Comprueba que no hay páginas en blanco ni secciones vacías.
8. Comprueba que el repositorio y SHA citados son correctos.
9. Comprueba que no hay credenciales ni datos sensibles.
10. No incluir preguntas de defensa ni material no pedido.

## QUALITY GATE — ETAPA 6

- Tres informes individuales en PDF, más DOCX editables si es posible.
- Nueve apartados completos, sin contenido genérico.
- Cada escenario tiene resultado real o estado explícito.
- Arquitectura POM mostrada y explicada.
- Step Definitions relacionadas individualmente con escenarios y Pages.
- Capturas reales, legibles y con pies.
- Reportes JaCoCo/Vitest correctos.
- Anexos con enlaces existentes.
- Sin preguntas de defensa.
- Git y reportes preexistentes preservados.

## RESPUESTA FINAL

Lista los informes DOCX/PDF y su número de páginas; indica los nueve apartados validados, evidencias faltantes/bloqueadas, cobertura fuente/fecha/SHA, enlaces al repositorio y estado del Quality Gate. No afirmes 100 % de cumplimiento si queda algún requisito sin evidencia.

</details>

---

# REFERENCIAS TÉCNICAS COMUNES PARA LAS SIETE ETAPAS

Estas referencias respaldan prácticas técnicas; los requisitos académicos del enunciado siguen siendo la autoridad sobre el alcance.

- Playwright — Page Object Model: https://playwright.dev/docs/pom
- Playwright — Best Practices: https://playwright.dev/docs/best-practices
- Playwright — Locators: https://playwright.dev/docs/locators
- Playwright — Auto-waiting / Actionability: https://playwright.dev/docs/actionability
- Playwright — Fixtures: https://playwright.dev/docs/test-fixtures
- Playwright — Assertions: https://playwright.dev/docs/test-assertions
- Playwright — Trace Viewer: https://playwright.dev/docs/trace-viewer
- Playwright BDD — repositorio, versiones y compatibilidad: https://github.com/vitalets/playwright-bdd
- Playwright BDD — changelog: https://github.com/vitalets/playwright-bdd/blob/main/CHANGELOG.md
- Cucumber — Gherkin Reference: https://cucumber.io/docs/gherkin/reference/
- Cucumber — Gherkin languages (incluye español): https://cucumber.io/docs/gherkin/languages/
- Cucumber — Better Gherkin: https://cucumber.io/docs/bdd/better-gherkin/
- ISTQB CTFL Syllabus v4.0.1 (EP, BVA y técnicas de diseño): https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf
- NIST SP 800-142 — Practical Combinatorial Testing: https://csrc.nist.gov/pubs/sp/800/142/final
- GitHub Actions — Security hardening: https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions

## NOTA FINAL

La meta es cumplir de forma demostrable el entregable de la 1.ª Instancia y apuntar a la totalidad de la rúbrica. Ningún prompt puede garantizar una nota; el equipo debe aportar ejecución real, revisión y defensa académica. La calidad se demuestra con escenarios reproducibles, datos bien diseñados, evidencia auténtica y trazabilidad completa.
