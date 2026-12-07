> Documento técnico consolidado del equipo. La portada se incorporará manualmente. Fuente preparada para conversión posterior a DOCX.

<!--
Especificación de formato para la conversión posterior a DOCX (a aplicar en ChatGPT):
- Fuente obligatoria: Times New Roman en todo el documento.
- Todo el texto en negro puro (#000000, RGB 0,0,0), incluidos títulos, tablas, encabezados, pies, captions, enlaces y bloques de código.
- Texto normal 12 pt; títulos 16/14 pt (o jerarquía equivalente) en negrita; interlineado 1,5; párrafos justificados.
- Papel A4; márgenes 2,5 cm; numeración de página en pie inferior derecho.
- Sin colores decorativos, sin fondos de color en tablas. Los bordes, si se usan, discretos en negro/gris sin cambiar color del texto.
- Hipervínculos en negro, sin subrayado azul, conservando el destino.
- Las capturas conservan sus colores originales; la regla de texto negro aplica al texto del documento.
-->

## 2. Introducción

El **Gestor de Tareas Personales — Release 1** es una aplicación web académica desarrollada por el equipo Hard Coders para planificar y ejecutar proyectos mediante una jerarquía de trabajo (Proyecto → Etapa → Actividad → Tarea → Subtarea) y tres roles (Jefe, Encargado y Personal). El frontend está implementado en Angular y la API en Spring Boot con arquitectura hexagonal y persistencia PostgreSQL (esquema `task_manager`).

El propósito de esta instancia es verificar el comportamiento observable del sistema mediante **pruebas automatizadas UI Based**, escritas con **BDD (Gherkin en español)** y estructuradas con el patrón **Page Object Model (POM)**, usando Playwright y `playwright-bdd`. El alcance cubre:

- el **proceso principal**: creación de la jerarquía completa desde la UI, con tres entradas Happy Path (`PP-01` a `PP-03`);
- el CRUD de la tabla **`app_user`**: INSERT y UPDATE con diseño de datos Pairwise complementado con Partición de Equivalencia (EP) y Análisis de Valor Límite (BVA); DELETE y SELECT únicamente Happy Path;
- el CRUD de la tabla **`task_assignment`**: INSERT con Pairwise + EP + BVA, UPDATE con EP + BVA (caso degenerado a una sola dimensión editable, documentado), DELETE y SELECT únicamente Happy Path.

Este informe consolida la evidencia técnica del equipo. Distingue explícitamente tres tipos de resultado que no deben mezclarse: (1) la corrida oficial local UI BDD/E2E del 07/12/2026 sobre el commit `db597f3`; (2) la regresión backend/frontend del 05/12/2026 sobre el commit `8ceee4b` (mismo código de producto, verificado por `git diff --stat 8ceee4b db597f3 -- backend frontend/src` vacío); y (3) el estado de CI en GitHub Actions, que permanece **PENDIENTE** porque no se verificó un run real. Los totales de estas fuentes se reportan por separado y no se suman entre sí.

## 3. Desarrollo del sistema

Esta instancia no agrega funcionalidades de negocio nuevas. Los commits posteriores al baseline de producto solo modifican pruebas UI, documentación y artefactos de evidencia; la diferencia de código de producto entre `8ceee4b` y `db597f3` es vacía (`backend/` y `frontend/src`). Las funcionalidades descritas corresponden al comportamiento existente verificado por código y por las ejecuciones citadas.

### 3.1 Arquitectura y roles

| Capa | Tecnología / evidencia | Responsabilidad |
|---|---|---|
| Frontend | Angular (SPA con rutas protegidas), componentes standalone | Interfaz de login, gestión de usuarios, proyectos y área de trabajo WBS; formularios y diálogos de confirmación/asignación. |
| Backend | Spring Boot 4, Java, arquitectura hexagonal | API REST, casos de uso, políticas de dominio (`AssignmentPolicy`, validaciones), autenticación JWT y control de autorización por rol. |
| Base de datos | PostgreSQL, esquema `task_manager` | Persistencia de `app_user`, estructura de proyecto (`project`, `stage`, `activity`, `task`, `subtask`) y asignaciones (`task_assignment`). |
| Automatización UI | Playwright 1.58.2 + `playwright-bdd` 9.2.1, Chromium, 1 worker | Ejecución de Features Gherkin en español contra la UI real, con POM y fixtures aisladas por escenario. |

Tabla 1. Arquitectura del sistema bajo prueba (fuente: código y configuración del repositorio).

| Rol | Capacidades relevantes para las pruebas |
|---|---|
| Jefe | Inicia sesión, gestiona usuarios (crear/editar/desactivar), crea proyectos y estructura WBS, asigna Personal. |
| Encargado | Construye/gestiona trabajo del proyecto a su cargo y puede asignar Personal en tareas autorizadas. |
| Personal | Consulta trabajo asignado; no tiene permiso para asignar Personal a tareas. |

Tabla 2. Roles del sistema (fuente: Features, Steps y reglas de negocio del proyecto).

### 3.2 Proceso principal

El proceso principal automatizado cubre la creación completa de la jerarquía desde la interfaz: el Jefe inicia sesión, crea un proyecto, crea una etapa, una actividad, una tarea (con horas, presupuesto y prioridad) y una subtarea. La verificación comprueba que la jerarquía se muestra en la UI y que persiste tras recargar la página. Los datos base de las tres entradas provienen de la tabla `Ejemplos` del Feature; la implementación agrega un sufijo único por ejecución (`buildProcessData`/`withSuffix`) para evitar colisiones en la BD de pruebas.

### 3.3 CRUD de las dos tablas bajo prueba

| Tabla | Operación | Funcionalidad en la UI | Reglas verificadas (evidencia) |
|---|---|---|---|
| `app_user` | INSERT | Formulario “Nuevo usuario” (`/users/new`), acceso Jefe | Correo válido/único (máx. 254), nombres/apellidos obligatorios (máx. 100), contraseña 8..72 bytes; se rechazan formato/correo vacío/duplicado/espacios y límites de contraseña; la respuesta no expone contraseña/hash/token. |
| `app_user` | UPDATE | Edición desde listado/detalle | Actualiza correo/nombres/apellidos válidos; rechaza correo inválido/duplicado y campos obligatorios vacíos; acepta correo en máximo válido (254); no expone campos protegidos (contraseña/rol/estado). |
| `app_user` | DELETE | Desactivación lógica desde listado con confirmación | Usuario pasa a Inactivo, la fila se conserva y el usuario desactivado no puede iniciar sesión. |
| `app_user` | SELECT | Listado y detalle | Muestra nombres, apellidos, correo, estado y rol (detalle) sin exponer secretos. |
| `task_assignment` | INSERT | Diálogo “Asignar Personal” en tarea | Solo Jefe/Encargado autorizado; motivo explícito/vacío/espacios/500 y límites BVA 1/499; motivo vacío/espacios se normaliza a “Asignación de Personal”; motivo 501 rechazado; Personal sin autorización no ve/abre asignación. |
| `task_assignment` | UPDATE | Edición de motivo en detalle de asignación | Solo cambia `reason`; BVA 1/499/500 válidos; vacío/espacios normaliza; 501 rechazado conservando motivo previo; identidad/auditoría permanecen inmutables. |
| `task_assignment` | DELETE | Revocación desde diálogo con confirmación | La asignación desaparece del listado, muestra confirmación y no reaparece al reabrir. |
| `task_assignment` | SELECT | Listado y detalle de asignación | Muestra trabajador, motivo y auditoría; detalle coincide con la asignación creada. |

Tabla 3. Funcionalidades CRUD cubiertas por pruebas UI (fuente: `frontend/e2e/features/*.feature`, `datos.json`).

## 4. Formulación de escenarios

Los escenarios están definidos en Gherkin (`# language: es`) bajo `frontend/e2e/features/`. Cada caso ejecutable se identifica por código: en esquemas del escenario, el código es la columna `conjunto`/`código` de la tabla `Ejemplos`; en escenarios simples, el código es el tag (`@USR-...` / `@ASG-...` / `@SMOKE-01`). Los escenarios con los mismos pasos se consolidan en esquemas; cuando un mismo comportamiento usa técnicas distintas, se separa en bloques `Ejemplos` etiquetados (`@pairwise`, `@ep`, `@bva`).

**Totales BDD (fuente: `datos.json`):** 57 casos ejecutables = 3 proceso principal + 27 `app_user` + 26 `task_assignment` + 1 smoke. De ellos, 23 definiciones de escenario y 97 Step Definitions únicas (todas usadas). Resultado de la corrida oficial UI: 57/57 PASS.

### 4.1 Diseño de datos: Pairwise, EP y BVA

**Pairwise (2-way):** se usa para combinaciones válidas donde existen al menos dos factores independientes. La cobertura se verifica mecánicamente con `docs/GCS-1RA-INSTANCIA/evidencias/pairwise/verificar_pares.py`, que lee las tablas `Ejemplos` reales. Resultado de verificación (`evidencias/pairwise/verificacion-pares_2026-12-07.txt`, commit `db597f3`):

| Matriz | Factores (niveles) | Casos | Pares requeridos | Pares cubiertos | Cobertura |
|---|---|---:|---:|---:|---:|
| `app_user` INSERT | `correo` (válido_único, máximo_254) × `nombres` (válido, máximo_100) × `apellidos` (válido, máximo_100) × `contraseña` (nominal, mínimo_8, máximo_72_bytes) | 7 | 30 | 30 | 100 % |
| `app_user` UPDATE | `correo` (válido_único, máximo_254) × `nombres` (válido, máximo_100) × `apellidos` (válido, máximo_100) | 4 | 12 | 12 | 100 % |
| `task_assignment` INSERT | `motivo` (explícito, vacío, espacios, 500) × `estado_proyecto` (Planificado, En ejecución, En pausa) × `actor` (Jefe, Encargado) × `personal_previo` (ninguno, otro) | 12 | 44 | 44 | 100 % (mínimo posible para el modelo documentado) |

Tabla 4. Cobertura Pairwise verificada sobre las tablas `Ejemplos` reales.

**`task_assignment` UPDATE (degenerado):** la operación de actualización expone un único campo editable (`reason`/motivo). No existe un conjunto genuino de dos o más factores independientes en el payload de actualización; por eso no se declara Pairwise 2-way. Se aplica EP/BVA completo sobre `reason` (texto válido, vacío/espacios normalizados, límites 1/499/500 y 501 rechazado), y se verifica además la inmutabilidad de identidad/auditoría. Esta decisión está documentada en `DECISIONES_PAIRWISE_EP_BVA.md` y en el Feature.

**EP/BVA (complemento):** se usan para particiones inválidas, límites y reglas de negocio no cubiertas por combinaciones válidas. Se evita mezclar varios datos inválidos en un mismo caso cuando eso impediría identificar la causa del rechazo (excepto precondiciones necesarias del escenario).

| Atributo / regla | Partición/valor cubierto | Casos | Tipo |
|---|---|---|---|
| `app_user.email` formato | Formato inválido | USR-INS-008, USR-UPD-005 | EP inválida |
| `app_user.email` vacío | Vacío | USR-INS-010 | EP inválida |
| `app_user.email` unicidad | Duplicado | USR-INS-009, USR-UPD-006 | EP inválida |
| `app_user.email` longitud | Máximo válido 254 | USR-INS-003/004/006, USR-UPD-009 | BVA válido |
| `app_user.givenNames` / `familyNames` | Vacíos/espacios | USR-INS-011/012, USR-UPD-007/008 | EP inválida |
| `app_user.givenNames` / `familyNames` | Máximo 100 | USR-INS-002/003/004/005/007, USR-UPD-002/003/004 | BVA válido (en Pairwise) |
| `app_user.password` | 7 (mín-1), 8 (mín), 72 bytes (máx), 73 bytes (máx+1) | USR-INS-013, USR-INS-002/006, USR-INS-003/005, USR-INS-014 | BVA |
| `task_assignment.reason` | 1, 499, 500, 501 | ASG-INS-009/010/003/004, ASG-UPD-006/007/003/004 | BVA |
| `task_assignment.reason` | vacío / espacios → valor por defecto | ASG-INS-002/008, ASG-UPD-002/005 | EP normalización |
| Autorización asignación | Personal sin autorización | ASG-INS-007 | EP inválida (control de acceso) |

Tabla 5. Particiones y límites EP/BVA cubiertos (fuente: Features y datos.json).

### 4.2 Restricciones no factibles por UI (no ejecutadas)

| Código (plan) | Restricción observada | Estado UI | Cobertura alternativa (no UI) / nota |
|---|---|---|---|
| ASG-INS-005 (trabajador inactivo) | El selector de Personal solo ofrece trabajadores activos seleccionables. | NO EJECUTADO | La regla de negocio existe en backend (`AssignmentPolicy`/validaciones) y está cubierta por regresión backend; no se ejecutó desde UI. |
| ASG-INS-006 (duplicado) | El trabajador ya asignado desaparece del selector; no es seleccionable desde la UI. | NO EJECUTADO | La regla existe por clave compuesta/validación de negocio y está cubierta por regresión backend; no se ejecutó desde UI. |
| BVA máximo + 1 correo 255 / nombres 101 | El control HTML aplica `maxlength`, impide ingresar/enviar el valor por UI. | NO EJECUTADO | Límite/validación existe en backend; no se fuerza por UI. No se convierte en PASS. |

Tabla 6. Casos/restricciones no ejecutables desde la UI. La limitación de interfaz se diferencia del comportamiento de backend.

### 4.3 Escenarios por proceso/CRUD

#### Proceso principal — creación de jerarquía (3 Happy Path)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| PP-01 | Crear una jerarquía de trabajo completa mediante la interfaz (Ejemplos #1, Tres entradas Happy Path) | Happy | Happy Path | proyecto: Proyecto A; presupuesto: 1000.00; duración: 5; etapa: Etapa A; actividad: Actividad A; tarea: Tarea A; horas: 2.0; presupuesto_tarea: 500.00; prioridad: Alta; subtarea: Subtarea A | que he iniciado sesión como Jefe | la jerarquía completa debe mostrarse en la UI; al recargar la página la jerarquía debe persistir | `features/proceso-principal.feature`:10 | [PP-01](../evidencias/proceso-principal/PP-01.png) |
| PP-02 | Crear una jerarquía de trabajo completa mediante la interfaz (Ejemplos #2, Tres entradas Happy Path) | Happy | Happy Path | proyecto: Proyecto B; presupuesto: 25000.50; duración: 30; etapa: Etapa B; actividad: Actividad B; tarea: Tarea B; horas: 8.5; presupuesto_tarea: 12000.25; prioridad: Media; subtarea: Subtarea B | que he iniciado sesión como Jefe | la jerarquía completa debe mostrarse en la UI; al recargar la página la jerarquía debe persistir | `features/proceso-principal.feature`:10 | [PP-02](../evidencias/proceso-principal/PP-02.png) |
| PP-03 | Crear una jerarquía de trabajo completa mediante la interfaz (Ejemplos #3, Tres entradas Happy Path) | Happy | Happy Path | proyecto: Proyecto C; presupuesto: 150000.00; duración: 90; etapa: Etapa C; actividad: Actividad C; tarea: Tarea C; horas: 40.0; presupuesto_tarea: 75000.00; prioridad: Baja; subtarea: Subtarea C | que he iniciado sesión como Jefe | la jerarquía completa debe mostrarse en la UI; al recargar la página la jerarquía debe persistir | `features/proceso-principal.feature`:10 | [PP-03](../evidencias/proceso-principal/PP-03.png) |

Nota de trazabilidad: los valores de la tabla `Ejemplos` (proyecto, presupuesto, duración, etapa, actividad, tarea, horas, presupuesto_tarea, prioridad, subtarea) son recibidos por la Step Definition; la implementación usa esos valores como base y agrega un sufijo único por ejecución (`buildProcessData`/`withSuffix`) para evitar colisiones en la BD de pruebas. La evidencia del Feature muestra las tres entradas (`PP-01..PP-03`).

#### app_user — INSERT (Pairwise + EP/BVA)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| USR-INS-001 | Crear usuario con combinación válida de atributos (Pairwise) (Ejemplos #1) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: válido; apellidos: válido; contraseña: nominal | que he iniciado sesión como Jefe | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | `features/app-user-crud.feature`:26 | [USR-INS-001](../evidencias/app-user/USR-INS-001.png) |
| USR-INS-002 | Crear usuario con combinación válida de atributos (Pairwise) (Ejemplos #2) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: máximo_100; apellidos: máximo_100; contraseña: mínimo_8 | que he iniciado sesión como Jefe | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | `features/app-user-crud.feature`:26 | [USR-INS-002](../evidencias/app-user/USR-INS-002.png) |
| USR-INS-003 | Crear usuario con combinación válida de atributos (Pairwise) (Ejemplos #3) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: válido; apellidos: máximo_100; contraseña: máximo_72_bytes | que he iniciado sesión como Jefe | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | `features/app-user-crud.feature`:26 | [USR-INS-003](../evidencias/app-user/USR-INS-003.png) |
| USR-INS-004 | Crear usuario con combinación válida de atributos (Pairwise) (Ejemplos #4) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: máximo_100; apellidos: válido; contraseña: nominal | que he iniciado sesión como Jefe | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | `features/app-user-crud.feature`:26 | [USR-INS-004](../evidencias/app-user/USR-INS-004.png) |
| USR-INS-005 | Crear usuario con combinación válida de atributos (Pairwise) (Ejemplos #5) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: máximo_100; apellidos: válido; contraseña: máximo_72_bytes | que he iniciado sesión como Jefe | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | `features/app-user-crud.feature`:26 | [USR-INS-005](../evidencias/app-user/USR-INS-005.png) |
| USR-INS-006 | Crear usuario con combinación válida de atributos (Pairwise) (Ejemplos #6) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: válido; apellidos: válido; contraseña: mínimo_8 | que he iniciado sesión como Jefe | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | `features/app-user-crud.feature`:26 | [USR-INS-006](../evidencias/app-user/USR-INS-006.png) |
| USR-INS-007 | Crear usuario con combinación válida de atributos (Pairwise) (Ejemplos #7) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: válido; apellidos: máximo_100; contraseña: nominal | que he iniciado sesión como Jefe | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | `features/app-user-crud.feature`:26 | [USR-INS-007](../evidencias/app-user/USR-INS-007.png) |
| USR-INS-008 | Dato inválido en la creación es rechazado (EP/BVA) (Ejemplos #1, Particiones inválidas (EP)) | Unhappy | EP | campo: correo; valor: formato_invalido; rechazo_esperado: el correo con error de formato | que he iniciado sesión como Jefe | el sistema rechaza el correo con error de formato; no se crea ningún usuario adicional | `features/app-user-crud.feature`:49 | [USR-INS-008](../evidencias/app-user/USR-INS-008.png) |
| USR-INS-010 | Dato inválido en la creación es rechazado (EP/BVA) (Ejemplos #2, Particiones inválidas (EP)) | Unhappy | EP | campo: correo; valor: vacío; rechazo_esperado: el correo vacío con error | que he iniciado sesión como Jefe | el sistema rechaza el correo vacío con error; no se crea ningún usuario adicional | `features/app-user-crud.feature`:49 | [USR-INS-010](../evidencias/app-user/USR-INS-010.png) |
| USR-INS-011 | Dato inválido en la creación es rechazado (EP/BVA) (Ejemplos #3, Particiones inválidas (EP)) | Unhappy | EP | campo: nombres; valor: vacíos; rechazo_esperado: los nombres vacíos con error | que he iniciado sesión como Jefe | el sistema rechaza los nombres vacíos con error; no se crea ningún usuario adicional | `features/app-user-crud.feature`:49 | [USR-INS-011](../evidencias/app-user/USR-INS-011.png) |
| USR-INS-012 | Dato inválido en la creación es rechazado (EP/BVA) (Ejemplos #4, Particiones inválidas (EP)) | Unhappy | EP | campo: apellidos; valor: vacíos; rechazo_esperado: los apellidos vacíos con error | que he iniciado sesión como Jefe | el sistema rechaza los apellidos vacíos con error; no se crea ningún usuario adicional | `features/app-user-crud.feature`:49 | [USR-INS-012](../evidencias/app-user/USR-INS-012.png) |
| USR-INS-013 | Dato inválido en la creación es rechazado (EP/BVA) (Ejemplos #5, Límites inválidos de la contraseña (BVA)) | Unhappy | BVA | campo: contraseña; valor: mínimo_menos_1; rechazo_esperado: la contraseña corta con error | que he iniciado sesión como Jefe | el sistema rechaza la contraseña corta con error; no se crea ningún usuario adicional | `features/app-user-crud.feature`:49 | [USR-INS-013](../evidencias/app-user/USR-INS-013.png) |
| USR-INS-014 | Dato inválido en la creación es rechazado (EP/BVA) (Ejemplos #6, Límites inválidos de la contraseña (BVA)) | Unhappy | BVA | campo: contraseña; valor: máximo_mas_1_bytes; rechazo_esperado: la contraseña demasiado larga con error | que he iniciado sesión como Jefe | el sistema rechaza la contraseña demasiado larga con error; no se crea ningún usuario adicional | `features/app-user-crud.feature`:49 | [USR-INS-014](../evidencias/app-user/USR-INS-014.png) |
| USR-INS-009 | Correo duplicado no se crea (precondición: cuenta existente) | Unhappy | EP | valores en pasos: duplicado@test.local; duplicado@test.local | que he iniciado sesión como Jefe; existe una cuenta de prueba con correo "duplicado@test.local" | el sistema rechaza el correo duplicado con error; no se crea ningún usuario adicional | `features/app-user-crud.feature`:72 | [USR-INS-009](../evidencias/app-user/USR-INS-009.png) |

#### app_user — UPDATE (Pairwise + EP/BVA)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| USR-UPD-001 | Editar perfil con combinación válida de campos (Pairwise) (Ejemplos #1) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: válido; apellidos: válido | que he iniciado sesión como Jefe; existe un usuario de prueba para editar | los cambios se guardan correctamente; el detalle muestra los valores actualizados; no se expone contraseña, hash ni token | `features/app-user-crud.feature`:85 | [USR-UPD-001](../evidencias/app-user/USR-UPD-001.png) |
| USR-UPD-002 | Editar perfil con combinación válida de campos (Pairwise) (Ejemplos #2) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: máximo_100; apellidos: máximo_100 | que he iniciado sesión como Jefe; existe un usuario de prueba para editar | los cambios se guardan correctamente; el detalle muestra los valores actualizados; no se expone contraseña, hash ni token | `features/app-user-crud.feature`:85 | [USR-UPD-002](../evidencias/app-user/USR-UPD-002.png) |
| USR-UPD-003 | Editar perfil con combinación válida de campos (Pairwise) (Ejemplos #3) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: válido; apellidos: máximo_100 | que he iniciado sesión como Jefe; existe un usuario de prueba para editar | los cambios se guardan correctamente; el detalle muestra los valores actualizados; no se expone contraseña, hash ni token | `features/app-user-crud.feature`:85 | [USR-UPD-003](../evidencias/app-user/USR-UPD-003.png) |
| USR-UPD-004 | Editar perfil con combinación válida de campos (Pairwise) (Ejemplos #4) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: máximo_100; apellidos: válido | que he iniciado sesión como Jefe; existe un usuario de prueba para editar | los cambios se guardan correctamente; el detalle muestra los valores actualizados; no se expone contraseña, hash ni token | `features/app-user-crud.feature`:85 | [USR-UPD-004](../evidencias/app-user/USR-UPD-004.png) |
| USR-UPD-005 | Correo inválido en edición no modifica y conserva valores previos | Unhappy | EP | valores en pasos: original@test.local; Original; Usuario; invalido; Original; Usuario | que he iniciado sesión como Jefe; existe un usuario de prueba con correo "original@test.local" y nombres "Original" apellidos "Usuario" | el sistema rechaza el correo inválido con error; el detalle sigue mostrando nombres "Original" y apellidos "Usuario"; el detalle sigue mostrando el correo original | `features/app-user-crud.feature`:106 | [USR-UPD-005](../evidencias/app-user/USR-UPD-005.png) |
| USR-UPD-006 | Correo duplicado de otro usuario no modifica y conserva valores previos | Unhappy | EP | valores en pasos: original@test.local; otro@test.local; otro@test.local | que he iniciado sesión como Jefe; existe un usuario de prueba con correo "original@test.local"; existe otra cuenta con correo "otro@test.local" | el sistema rechaza el correo duplicado de otro con error; el detalle sigue mostrando el correo original | `features/app-user-crud.feature`:116 | [USR-UPD-006](../evidencias/app-user/USR-UPD-006.png) |
| USR-UPD-007 | Campo obligatorio vacío en edición no modifica y conserva valores previos (Ejemplos #1) | Unhappy | EP | campo: nombres | que he iniciado sesión como Jefe; existe un usuario de prueba con nombres "Original" apellidos "Usuario" | el sistema rechaza los nombres vacíos al editar con error; el detalle sigue mostrando nombres "Original" y apellidos "Usuario" | `features/app-user-crud.feature`:126 | [USR-UPD-007](../evidencias/app-user/USR-UPD-007.png) |
| USR-UPD-008 | Campo obligatorio vacío en edición no modifica y conserva valores previos (Ejemplos #2) | Unhappy | EP | campo: apellidos | que he iniciado sesión como Jefe; existe un usuario de prueba con nombres "Original" apellidos "Usuario" | el sistema rechaza los apellidos vacíos al editar con error; el detalle sigue mostrando nombres "Original" y apellidos "Usuario" | `features/app-user-crud.feature`:126 | [USR-UPD-008](../evidencias/app-user/USR-UPD-008.png) |
| USR-UPD-009 | Correo al máximo válido (254) se actualiza | Happy | BVA | valores en pasos: máximo_254 | que he iniciado sesión como Jefe; existe un usuario de prueba para editar | los cambios se guardan correctamente; el detalle muestra los valores actualizados | `features/app-user-crud.feature`:140 | [USR-UPD-009](../evidencias/app-user/USR-UPD-009.png) |
| USR-UPD-010 | El formulario de edición no expone campos protegidos (sin mass assignment) | Unhappy | EP (seguridad) | — | que he iniciado sesión como Jefe; existe un usuario de prueba para editar | el formulario no tiene campo de contraseña; el formulario no tiene campo de rol Jefe; el formulario no tiene campo de estado | `features/app-user-crud.feature`:149 | [USR-UPD-010](../evidencias/app-user/USR-UPD-010.png) |

#### app_user — DELETE (Happy Path)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| USR-DEL-001 | Desactivar un usuario activo desde la UI (desactivación lógica) | Happy | Happy Path | — | que he iniciado sesión como Jefe; existe un usuario activo de prueba para desactivar | el sistema muestra confirmación de desactivación; el estado del usuario pasa a Inactivo en la UI; la fila del usuario se conserva en el listado; el usuario desactivado no puede iniciar sesión | `features/app-user-crud.feature`:163 | [USR-DEL-001](../evidencias/app-user/USR-DEL-001.png) |

#### app_user — SELECT listado (Happy Path)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| USR-SEL-LIST-001 | Listado de usuarios visible con nombres, apellidos, correo y estado | Happy | Happy Path | — | que he iniciado sesión como Jefe; existen usuarios de prueba en el sistema | el listado muestra los usuarios de prueba; cada fila muestra nombres, apellidos, correo y estado; no se expone contraseña, hash ni token | `features/app-user-crud.feature`:180 | [USR-SEL-LIST-001](../evidencias/app-user/USR-SEL-LIST-001.png) |

#### app_user — SELECT individual (Happy Path)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| USR-SEL-DETAIL-001 | Detalle de un usuario existente desde la UI | Happy | Happy Path | — | que he iniciado sesión como Jefe; existe un usuario de prueba para consultar | el detalle muestra nombres, apellidos, correo, estado y rol; no se expone contraseña, hash ni token | `features/app-user-crud.feature`:190 | [USR-SEL-DETAIL-001](../evidencias/app-user/USR-SEL-DETAIL-001.png) |

#### task_assignment — INSERT (Pairwise + EP/BVA)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| ASG-INS-001 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #1, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: explícito; estado_proyecto: Planificado; actor: Jefe; personal_previo: ninguno | que existe una tarea en un proyecto "Planificado" a cargo del "Jefe" con Personal previo "ninguno"; que inicio sesión como el "Jefe" del proyecto | la asignación se crea correctamente; el motivo se muestra "explícito"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-001](../evidencias/task-assignment/ASG-INS-001.png) |
| ASG-INS-011 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #2, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: explícito; estado_proyecto: En ejecución; actor: Encargado; personal_previo: otro | que existe una tarea en un proyecto "En ejecución" a cargo del "Encargado" con Personal previo "otro"; que inicio sesión como el "Encargado" del proyecto | la asignación se crea correctamente; el motivo se muestra "explícito"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-011](../evidencias/task-assignment/ASG-INS-011.png) |
| ASG-INS-012 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #3, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: explícito; estado_proyecto: En pausa; actor: Jefe; personal_previo: otro | que existe una tarea en un proyecto "En pausa" a cargo del "Jefe" con Personal previo "otro"; que inicio sesión como el "Jefe" del proyecto | la asignación se crea correctamente; el motivo se muestra "explícito"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-012](../evidencias/task-assignment/ASG-INS-012.png) |
| ASG-INS-002 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #4, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: vacío; estado_proyecto: Planificado; actor: Encargado; personal_previo: otro | que existe una tarea en un proyecto "Planificado" a cargo del "Encargado" con Personal previo "otro"; que inicio sesión como el "Encargado" del proyecto | la asignación se crea correctamente; el motivo se muestra "vacío"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-002](../evidencias/task-assignment/ASG-INS-002.png) |
| ASG-INS-013 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #5, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: vacío; estado_proyecto: En ejecución; actor: Jefe; personal_previo: ninguno | que existe una tarea en un proyecto "En ejecución" a cargo del "Jefe" con Personal previo "ninguno"; que inicio sesión como el "Jefe" del proyecto | la asignación se crea correctamente; el motivo se muestra "vacío"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-013](../evidencias/task-assignment/ASG-INS-013.png) |
| ASG-INS-014 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #6, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: vacío; estado_proyecto: En pausa; actor: Encargado; personal_previo: ninguno | que existe una tarea en un proyecto "En pausa" a cargo del "Encargado" con Personal previo "ninguno"; que inicio sesión como el "Encargado" del proyecto | la asignación se crea correctamente; el motivo se muestra "vacío"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-014](../evidencias/task-assignment/ASG-INS-014.png) |
| ASG-INS-008 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #7, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: espacios; estado_proyecto: Planificado; actor: Jefe; personal_previo: otro | que existe una tarea en un proyecto "Planificado" a cargo del "Jefe" con Personal previo "otro"; que inicio sesión como el "Jefe" del proyecto | la asignación se crea correctamente; el motivo se muestra "espacios"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-008](../evidencias/task-assignment/ASG-INS-008.png) |
| ASG-INS-015 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #8, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: espacios; estado_proyecto: En ejecución; actor: Encargado; personal_previo: ninguno | que existe una tarea en un proyecto "En ejecución" a cargo del "Encargado" con Personal previo "ninguno"; que inicio sesión como el "Encargado" del proyecto | la asignación se crea correctamente; el motivo se muestra "espacios"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-015](../evidencias/task-assignment/ASG-INS-015.png) |
| ASG-INS-016 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #9, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: espacios; estado_proyecto: En pausa; actor: Encargado; personal_previo: otro | que existe una tarea en un proyecto "En pausa" a cargo del "Encargado" con Personal previo "otro"; que inicio sesión como el "Encargado" del proyecto | la asignación se crea correctamente; el motivo se muestra "espacios"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-016](../evidencias/task-assignment/ASG-INS-016.png) |
| ASG-INS-003 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #10, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: 500; estado_proyecto: Planificado; actor: Encargado; personal_previo: ninguno | que existe una tarea en un proyecto "Planificado" a cargo del "Encargado" con Personal previo "ninguno"; que inicio sesión como el "Encargado" del proyecto | la asignación se crea correctamente; el motivo se muestra "500"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-003](../evidencias/task-assignment/ASG-INS-003.png) |
| ASG-INS-017 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #11, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: 500; estado_proyecto: En ejecución; actor: Jefe; personal_previo: otro | que existe una tarea en un proyecto "En ejecución" a cargo del "Jefe" con Personal previo "otro"; que inicio sesión como el "Jefe" del proyecto | la asignación se crea correctamente; el motivo se muestra "500"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-017](../evidencias/task-assignment/ASG-INS-017.png) |
| ASG-INS-018 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #12, Combinaciones válidas (Pairwise)) | Happy | Pairwise (EP+BVA) | motivo: 500; estado_proyecto: En pausa; actor: Jefe; personal_previo: ninguno | que existe una tarea en un proyecto "En pausa" a cargo del "Jefe" con Personal previo "ninguno"; que inicio sesión como el "Jefe" del proyecto | la asignación se crea correctamente; el motivo se muestra "500"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-018](../evidencias/task-assignment/ASG-INS-018.png) |
| ASG-INS-009 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #13, Límites válidos del motivo (BVA)) | Happy | BVA | motivo: 1; estado_proyecto: En ejecución; actor: Jefe; personal_previo: ninguno | que existe una tarea en un proyecto "En ejecución" a cargo del "Jefe" con Personal previo "ninguno"; que inicio sesión como el "Jefe" del proyecto | la asignación se crea correctamente; el motivo se muestra "1"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-009](../evidencias/task-assignment/ASG-INS-009.png) |
| ASG-INS-010 | Asignar Personal con combinación válida (Pairwise + BVA) (Ejemplos #14, Límites válidos del motivo (BVA)) | Happy | BVA | motivo: 499; estado_proyecto: En ejecución; actor: Jefe; personal_previo: ninguno | que existe una tarea en un proyecto "En ejecución" a cargo del "Jefe" con Personal previo "ninguno"; que inicio sesión como el "Jefe" del proyecto | la asignación se crea correctamente; el motivo se muestra "499"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | `features/task-assignment-crud.feature`:42 | [ASG-INS-010](../evidencias/task-assignment/ASG-INS-010.png) |
| ASG-INS-004 | Motivo de 501 caracteres es rechazado (BVA máximo + 1) | Unhappy | BVA | valores en pasos: 501 | que inicio sesión como Jefe; existe una tarea abierta del proyecto con Personal disponible | la asignación es rechazada con error de longitud máxima; no se crea ninguna asignación | `features/task-assignment-crud.feature`:74 | [ASG-INS-004](../evidencias/task-assignment/ASG-INS-004.png) |
| ASG-INS-007 | Personal sin autorización no puede asignar | Unhappy | EP | — | que inicio sesión como Personal; existe una tarea abierta del proyecto con Personal disponible | el botón de asignar no está visible; no se puede abrir el diálogo de asignación | `features/task-assignment-crud.feature`:83 | [ASG-INS-007](../evidencias/task-assignment/ASG-INS-007.png) |

#### task_assignment — UPDATE (EP/BVA; dimensión única)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| ASG-UPD-001 | Actualizar el motivo con un valor válido (EP + BVA) (Ejemplos #1, Partición válida (EP)) | Happy | EP | motivo_previo: Motivo original; motivo_nuevo: Motivo actualizado | que inicio sesión como Jefe; existe una asignación de prueba con motivo "Motivo original" | el motivo se actualiza con "Motivo actualizado"; la identidad y auditoría de la asignación se conservan | `features/task-assignment-crud.feature`:99 | [ASG-UPD-001](../evidencias/task-assignment/ASG-UPD-001.png) |
| ASG-UPD-006 | Actualizar el motivo con un valor válido (EP + BVA) (Ejemplos #2, Límites válidos del motivo (BVA)) | Happy | BVA | motivo_previo: Motivo vigente; motivo_nuevo: 1 | que inicio sesión como Jefe; existe una asignación de prueba con motivo "Motivo vigente" | el motivo se actualiza con "1"; la identidad y auditoría de la asignación se conservan | `features/task-assignment-crud.feature`:99 | [ASG-UPD-006](../evidencias/task-assignment/ASG-UPD-006.png) |
| ASG-UPD-007 | Actualizar el motivo con un valor válido (EP + BVA) (Ejemplos #3, Límites válidos del motivo (BVA)) | Happy | BVA | motivo_previo: Motivo vigente; motivo_nuevo: 499 | que inicio sesión como Jefe; existe una asignación de prueba con motivo "Motivo vigente" | el motivo se actualiza con "499"; la identidad y auditoría de la asignación se conservan | `features/task-assignment-crud.feature`:99 | [ASG-UPD-007](../evidencias/task-assignment/ASG-UPD-007.png) |
| ASG-UPD-003 | Actualizar el motivo con un valor válido (EP + BVA) (Ejemplos #4, Límites válidos del motivo (BVA)) | Happy | BVA | motivo_previo: Motivo vigente; motivo_nuevo: 500 | que inicio sesión como Jefe; existe una asignación de prueba con motivo "Motivo vigente" | el motivo se actualiza con "500"; la identidad y auditoría de la asignación se conservan | `features/task-assignment-crud.feature`:99 | [ASG-UPD-003](../evidencias/task-assignment/ASG-UPD-003.png) |
| ASG-UPD-002 | Motivo vacío o en blanco se normaliza al valor predeterminado al actualizar (Ejemplos #1) | Happy | EP | motivo_nuevo: vacío | que inicio sesión como Jefe; existe una asignación de prueba con motivo "Motivo vigente" | el motivo se muestra como "Asignación de Personal"; la identidad y auditoría de la asignación se conservan | `features/task-assignment-crud.feature`:122 | [ASG-UPD-002](../evidencias/task-assignment/ASG-UPD-002.png) |
| ASG-UPD-005 | Motivo vacío o en blanco se normaliza al valor predeterminado al actualizar (Ejemplos #2) | Happy | EP | motivo_nuevo: espacios | que inicio sesión como Jefe; existe una asignación de prueba con motivo "Motivo vigente" | el motivo se muestra como "Asignación de Personal"; la identidad y auditoría de la asignación se conservan | `features/task-assignment-crud.feature`:122 | [ASG-UPD-005](../evidencias/task-assignment/ASG-UPD-005.png) |
| ASG-UPD-004 | Motivo de 501 caracteres es rechazado y se conserva el previo (BVA máximo + 1) | Unhappy | BVA | valores en pasos: Motivo vigente; Trabajador Uno; 501; Motivo vigente | que inicio sesión como Jefe; existe una asignación de prueba con motivo "Motivo vigente" | la actualización es rechazada con error de longitud máxima; el motivo se conserva como "Motivo vigente"; la identidad y auditoría de la asignación se conservan | `features/task-assignment-crud.feature`:138 | [ASG-UPD-004](../evidencias/task-assignment/ASG-UPD-004.png) |

#### task_assignment — DELETE (Happy Path)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| ASG-DEL-001 | Revocar una asignación existente desde la UI | Happy | Happy Path | valores en pasos: Trabajador Uno | que inicio sesión como Jefe; existe una asignación de prueba | la asignación desaparece del listado; el sistema confirma la revocación; la asignación no reaparece tras recargar el diálogo | `features/task-assignment-crud.feature`:155 | [ASG-DEL-001](../evidencias/task-assignment/ASG-DEL-001.png) |

#### task_assignment — SELECT listado (Happy Path)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| ASG-SEL-LIST-001 | Visualizar listado de asignaciones de una tarea | Happy | Happy Path | — | que inicio sesión como Jefe; existe una asignación de prueba | el listado muestra el trabajador asignado; cada fila muestra trabajador, motivo y datos de auditoría | `features/task-assignment-crud.feature`:172 | [ASG-SEL-LIST-001](../evidencias/task-assignment/ASG-SEL-LIST-001.png) |

#### task_assignment — SELECT individual (Happy Path)

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| ASG-SEL-DETAIL-001 | Abrir detalle individual de una asignación existente | Happy | Happy Path | valores en pasos: Trabajador Uno | que inicio sesión como Jefe; existe una asignación de prueba | el detalle muestra trabajador, tarea, motivo y auditoría; el motivo coincide con el asignado | `features/task-assignment-crud.feature`:181 | [ASG-SEL-DETAIL-001](../evidencias/task-assignment/ASG-SEL-DETAIL-001.png) |

#### Smoke — infraestructura BDD+POM

| Código | Comportamiento | Tipo | Técnica | Datos / Ejemplos | Precondiciones | Resultado esperado | Feature (línea) | Evidencia |
|---|---|---|---|---|---|---|---|---|
| SMOKE-01 | La página de login se carga y muestra el formulario de ingreso | Happy | Happy Path | — | que navego a la página de login | el formulario de inicio de sesión está visible; el botón de ingreso está habilitado | `features/smoke/smoke.feature`:9 | [SMOKE-01](../evidencias/smoke/SMOKE-01.png) |

## 5. Arquitectura de estructuración interna de las pruebas

La automatización UI vive bajo `frontend/e2e/` y sigue el flujo: **Feature Gherkin (español) → generación con `bddgen` (`.features-gen`) → Step Definitions (`createBdd`) → Fixtures de Playwright → Page Objects / Component Objects → UI real → aserciones**. Las precondiciones de datos pueden prepararse por API para aislamiento, pero la acción objeto de prueba y su verificación se ejecutan por la UI cuando el caso es UI Based (por ejemplo, creación/edición desde formularios, confirmación de diálogos, visibilidad en listado/detalle, login).

![Árbol real de frontend/e2e (EST-01)](../evidencias/estructura-pom/EST-01_arbol_frontend_e2e.png)

Figura 1. Estructura real de `frontend/e2e` (evidencia `EST-01`, captura del árbol del proyecto).

![Diagrama conceptual del flujo BDD + POM (DIAG-01)](../evidencias/estructura-pom/DIAG-01_flujo_bdd_pom.png)

Figura 2. Diagrama conceptual del flujo BDD + POM (explicación arquitectónica; no es captura de ejecución ni de código fuente).

| Capa | Ubicación | Responsabilidad |
|---|---|---|
| Features | `frontend/e2e/features/` | Comportamiento en Gherkin español (`# language: es`), sin selectores ni detalles técnicos de implementación. |
| Step Definitions | `frontend/e2e/steps/` | Vinculan pasos Gherkin con acciones verificables; llaman a Page Objects/fixtures y, cuando aplica, preparan/verifican precondiciones por API. |
| Pages (POM) | `frontend/e2e/pages/` | Encapsulan pantallas/diálogos: locators y acciones de UI (Login, proyectos, usuarios, asignaciones). |
| Components (POM) | `frontend/e2e/components/` | Encapsulan widgets reutilizables (WBS, formulario de tarea, diálogo de confirmación). |
| Fixtures | `frontend/e2e/fixtures/` | Inyección de Page Objects y `scenarioContext` por test; aislamiento por contexto de navegador. |
| Support | `frontend/e2e/support/` | Contexto tipado por escenario, configuración de entorno (`E2E_BASE_URL`, credenciales por variables). |
| Data | `frontend/e2e/data/` | Datos deterministas/únicos para el proceso principal. |
| Generated | `frontend/.features-gen/` | Specs Playwright generados por `bddgen` a partir de los `.feature` (no se editan manualmente). |

Tabla 7. Capas reales de la arquitectura de automatización (fuente: `frontend/e2e/`, `playwright.config.ts`, `ARQUITECTURA_BDD_POM.md`).

Piezas POM reales identificadas:
- Pages: `LoginPage.ts`, `ProjectListPage.ts`, `ProjectWorkspacePage.ts`, `UserListPage.ts`, `UserFormPage.ts`, `UserEditPage.ts`, `UserDetailPage.ts`, `AssignmentDialogPage.ts`.
- Components: `WbsComponent.ts`, `TaskFormComponent.ts`, `ConfirmationDialogComponent.ts`.
- Fixtures: `test-fixtures.ts` (inyecta pages/components/contexto) y `helpers.ts`.
- Support: `scenario-context.ts`, `environment.ts`, `hooks.ts`.

Evidencias de estructura/código (extractos reales):

![Feature proceso principal con ejemplos (EST-11)](../evidencias/estructura-pom/EST-11_feature_proceso_principal_ejemplos.png)

Figura 3. Feature del proceso principal con los datos de las tres entradas (`EST-11`).

![Feature app_user Pairwise (EST-02)](../evidencias/estructura-pom/EST-02_feature_app_user_pairwise.png)

Figura 4. Esquema Pairwise de `app_user` INSERT (`EST-02`).

![Feature app_user EP/BVA (EST-08)](../evidencias/estructura-pom/EST-08_feature_app_user_esquema_ep_bva.png)

Figura 5. Esquema EP/BVA de `app_user` INSERT con bloques de ejemplos (`EST-08`).

![Feature task_assignment Pairwise 4 factores (EST-10)](../evidencias/estructura-pom/EST-10_feature_task_assignment_pairwise_4_factores.png)

Figura 6. Esquema Pairwise de 4 factores de `task_assignment` INSERT (`EST-10`).

![Feature task_assignment UPDATE (EST-09)](../evidencias/estructura-pom/EST-09_feature_task_assignment_esquemas_update.png)

Figura 7. Esquemas de UPDATE de `task_assignment` (EP/BVA sobre motivo) (`EST-09`).

![Step Definition app_user INSERT (EST-03)](../evidencias/estructura-pom/EST-03_step_app_user_insert.png)

Figura 8. Step Definition real de INSERT `app_user` (`EST-03`).

![Page Object UserFormPage (EST-04)](../evidencias/estructura-pom/EST-04_page_UserFormPage.png)

Figura 9. Page Object `UserFormPage` (`EST-04`).

![Component ConfirmationDialogComponent (EST-05)](../evidencias/estructura-pom/EST-05_component_ConfirmationDialog.png)

Figura 10. Component Object `ConfirmationDialogComponent` (`EST-05`).

![Fixtures test-fixtures.ts (EST-06)](../evidencias/estructura-pom/EST-06_fixtures_test_fixtures.png)

Figura 11. Fixtures POM (`EST-06`).

![Support scenario-context.ts (EST-07)](../evidencias/estructura-pom/EST-07_support_scenario_context.png)

Figura 12. Contexto de escenario (`EST-07`).

## 6. Step Definitions

Cada escenario se traza al Step Gherkin, la Step Definition real (`archivo:línea`) y los métodos de Page Object/Component invocados. La traza se basa en `datos.json` (generado desde Features, Steps y resultados). Cuando una Step prepara datos por API o realiza una aserción sobre contexto/respuesta, se indica explícitamente; la acción de prueba UI y su verificación visible se mantienen en la UI para los casos UI Based.

### 6.1 Proceso principal

**PP-01, PP-02, PP-03** — Crear una jerarquía de trabajo completa mediante la interfaz (Esquema del escenario)

- Feature: `features/proceso-principal.feature`:10
- Códigos cubiertos: PP-01, PP-02, PP-03

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Cuando creo el proyecto "<proyecto>" con presupuesto "<presupuesto>" Bs y duración de "<duración>" días | `steps/main-process.steps.ts:27` | ProjectListPage.goto; ProjectListPage.waitForLoaded; ProjectListPage.openCreateProjectDialog; ProjectListPage.fillProjectForm; ProjectListPage.selectFirstManager; ProjectListPage.submitCreateProject; ProjectListPage.expectProjectInList |
| Y creo la etapa "<etapa>" dentro del proyecto | `steps/main-process.steps.ts:42` | ProjectListPage.clickViewTasks; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.expectProjectSelected; ProjectWorkspacePage.openWbsPanel; WbsComponent.openNewStageForm; WbsComponent.createStage; WbsComponent.expectStageVisible |
| Y creo la actividad "<actividad>" dentro de la etapa | `steps/main-process.steps.ts:54` | WbsComponent.expandStage; ProjectWorkspacePage.selectStage; WbsComponent.createActivity; ProjectWorkspacePage.selectActivity; WbsComponent.expectActivityVisible |
| Y creo la tarea "<tarea>" de "<horas>" h, "<presupuesto_tarea>" Bs y prioridad "<prioridad>" en la actividad | `steps/main-process.steps.ts:66` | ProjectWorkspacePage.clickNewTask; TaskFormComponent.fillTaskForm; TaskFormComponent.submitTask; TaskFormComponent.expectTaskInList |
| Y creo la subtarea "<subtarea>" de la tarea | `steps/main-process.steps.ts:76` | TaskFormComponent.openSubtaskDialog; TaskFormComponent.fillSubtaskForm; TaskFormComponent.submitSubtask; TaskFormComponent.expectSubtaskVisible |
| Entonces la jerarquía completa debe mostrarse en la UI | `steps/main-process.steps.ts:85` | ProjectWorkspacePage.expectProjectSelected; ProjectWorkspacePage.openWbsPanel; WbsComponent.expectStageVisible; WbsComponent.expandStage; WbsComponent.expectActivityVisible; TaskFormComponent.expectTaskInList; TaskFormComponent.expectSubtaskVisible |
| Y al recargar la página la jerarquía debe persistir | `steps/main-process.steps.ts:96` | ProjectWorkspacePage.reload; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.expectProjectSelected; ProjectWorkspacePage.openWbsPanel; WbsComponent.expectStageVisible; WbsComponent.expandStage; WbsComponent.expectActivityVisible; ProjectWorkspacePage.clickRefreshTasks; TaskFormComponent.expectTaskInList; TaskFormComponent.expectSubtaskVisible |

Extracto real de Step Definition representativa (`steps/main-process.steps.ts:27`):

```typescript
  27  When('creo el proyecto {string} con presupuesto {string} Bs y duración de {string} días',
  28    async ({ projectListPage, scenarioContext }, proyecto: string, presupuesto: string, duracion: string) => {
  29      const context = getProcessContext(scenarioContext);
  30      const data = { projectName: withSuffix(proyecto, context.suffix!), budget: presupuesto, durationDays: duracion };
  31      context.projectName = data.projectName;
  32  
  33      await projectListPage.goto();
  34      await projectListPage.waitForLoaded();
  35      await projectListPage.openCreateProjectDialog();
  36      await projectListPage.fillProjectForm(data);
  37      await projectListPage.selectFirstManager();
  38      await projectListPage.submitCreateProject();
  39      await projectListPage.expectProjectInList(data.projectName);
  40    });
```

### 6.2 app_user — INSERT

**USR-INS-001, USR-INS-002, USR-INS-003, USR-INS-004, USR-INS-005, USR-INS-006, USR-INS-007** — Crear usuario con combinación válida de atributos (Pairwise) (Esquema del escenario)

- Feature: `features/app-user-crud.feature`:26
- Códigos cubiertos: USR-INS-001, USR-INS-002, USR-INS-003, USR-INS-004, USR-INS-005, USR-INS-006, USR-INS-007

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Cuando creo un usuario con correo "<correo>", nombres "<nombres>", apellidos "<apellidos>" y contraseña "<contraseña>" | `steps/app-user.steps.ts:145` | UserFormPage.goto; UserFormPage.waitForLoaded; UserFormPage.fill; UserFormPage.submit; UserFormPage.expectSuccess |
| Entonces el usuario se crea correctamente | `steps/app-user.steps.ts:179` | UserFormPage.expectSuccess |
| Y el nuevo usuario puede iniciar sesión con sus credenciales | `steps/app-user.steps.ts:183` | LoginPage.logout; LoginPage.login |
| Y no se expone la contraseña ni el hash en la respuesta | `steps/app-user.steps.ts:189` | Aserción sobre contexto/respuesta (sin locator UI directo) + locator directo en Step (deuda POM registrada en análisis de alineación) |

**USR-INS-008, USR-INS-010, USR-INS-011, USR-INS-012, USR-INS-013, USR-INS-014** — Dato inválido en la creación es rechazado (EP/BVA) (Esquema del escenario)

- Feature: `features/app-user-crud.feature`:49
- Códigos cubiertos: USR-INS-008, USR-INS-010, USR-INS-011, USR-INS-012, USR-INS-013, USR-INS-014

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Cuando intento crear un usuario con <campo> "<valor>" | `steps/app-user.steps.ts:194` | UserFormPage.goto; UserFormPage.waitForLoaded; UserFormPage.fill; UserFormPage.submit |
| Entonces el sistema rechaza <rechazo_esperado> | `steps/app-user.steps.ts:234` | UserFormPage.expectFieldError |
| Y no se crea ningún usuario adicional | `steps/app-user.steps.ts:262` | Aserción sobre contexto/respuesta (sin locator UI directo) |

**USR-INS-009** — Correo duplicado no se crea (precondición: cuenta existente)

- Feature: `features/app-user-crud.feature`:72
- Códigos cubiertos: USR-INS-009

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existe una cuenta de prueba con correo "duplicado@test.local" | `steps/app-user.steps.ts:279` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando intento crear un usuario con correo "duplicado@test.local" | `steps/app-user.steps.ts:194` | UserFormPage.goto; UserFormPage.waitForLoaded; UserFormPage.fill; UserFormPage.submit |
| Entonces el sistema rechaza el correo duplicado con error | `steps/app-user.steps.ts:242` | UserFormPage.expectError |
| Y no se crea ningún usuario adicional | `steps/app-user.steps.ts:262` | Aserción sobre contexto/respuesta (sin locator UI directo) |

Extracto real de Step Definition representativa (`steps/app-user.steps.ts:145`):

```typescript
 145  When('creo un usuario con correo {string}, nombres {string}, apellidos {string} y contraseña {string}',
 146    async ({ page, request, userFormPage, scenarioContext }, emailLevel: string, namesLevel: string, surnamesLevel: string, passwordLevel: string) => {
 147      const ctx = getCtx(scenarioContext);
 148      const email = resolveEmail(emailLevel);
 149      const givenNames = resolveNames(namesLevel);
 150      const familyNames = resolveNames(surnamesLevel);
 151      const password = resolvePassword(passwordLevel);
 152  
 153      await userFormPage.goto();
 154      await userFormPage.waitForLoaded();
 155      await userFormPage.fill(email, givenNames, familyNames, password);
 156  
 157      // El cuerpo se lee en cuanto llega la respuesta: si se espera al Promise.all, la
 158      // navegación posterior al alta puede descartarlo ("No data found for resource").
 159      const [{ status, body }] = await Promise.all([
 160        page.waitForResponse(r => r.url().includes('/api/users') && r.request().method() === 'POST')
 161          .then(async r => ({ status: r.status(), body: await r.json().catch(() => null) as any })),
 162        userFormPage.submit(),
 163      ]);
```

### 6.3 app_user — UPDATE

**USR-UPD-001, USR-UPD-002, USR-UPD-003, USR-UPD-004** — Editar perfil con combinación válida de campos (Pairwise) (Esquema del escenario)

- Feature: `features/app-user-crud.feature`:85
- Códigos cubiertos: USR-UPD-001, USR-UPD-002, USR-UPD-003, USR-UPD-004

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existe un usuario de prueba para editar | `steps/app-user.steps.ts:305` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando edito el usuario con correo "<correo>", nombres "<nombres>" y apellidos "<apellidos>" | `steps/app-user.steps.ts:389` | UserListPage.goto; UserListPage.waitForLoaded; UserListPage.clickEdit; UserEditPage.waitForLoaded; UserEditPage.clearAndFill; UserEditPage.submit; UserEditPage.expectSuccess; UserEditPage.expectFieldValue |
| Entonces los cambios se guardan correctamente | `steps/app-user.steps.ts:421` | UserEditPage.expectSuccess |
| Y el detalle muestra los valores actualizados | `steps/app-user.steps.ts:425` | UserEditPage.goBackToDetail; UserDetailPage.waitForLoaded; UserDetailPage.expectVisibleFields |
| Y no se expone contraseña, hash ni token | `steps/app-user.steps.ts:433` | Aserción sobre contexto/respuesta (sin locator UI directo) + locator directo en Step (deuda POM registrada en análisis de alineación) |

**USR-UPD-005** — Correo inválido en edición no modifica y conserva valores previos

- Feature: `features/app-user-crud.feature`:106
- Códigos cubiertos: USR-UPD-005

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existe un usuario de prueba con correo "original@test.local" y nombres "Original" apellidos "Usuario" | `steps/app-user.steps.ts:319` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando edito el correo a "invalido" | `steps/app-user.steps.ts:438` | UserListPage.goto; UserListPage.waitForLoaded; UserListPage.clickEdit; UserEditPage.waitForLoaded; UserEditPage.clearAndFill; UserEditPage.submit; UserEditPage.editResult |
| Entonces el sistema rechaza el correo inválido con error | `steps/app-user.steps.ts:475` | UserEditPage.expectFieldError |
| Y el detalle sigue mostrando nombres "Original" y apellidos "Usuario" | `steps/app-user.steps.ts:491` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Y el detalle sigue mostrando el correo original | `steps/app-user.steps.ts:499` | Preparación/verificación por API o contexto (sin locator UI directo) |

**USR-UPD-006** — Correo duplicado de otro usuario no modifica y conserva valores previos

- Feature: `features/app-user-crud.feature`:116
- Códigos cubiertos: USR-UPD-006

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existe un usuario de prueba con correo "original@test.local" | `steps/app-user.steps.ts:344` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Y existe otra cuenta con correo "otro@test.local" | `steps/app-user.steps.ts:333` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando edito el correo a "otro@test.local" | `steps/app-user.steps.ts:438` | UserListPage.goto; UserListPage.waitForLoaded; UserListPage.clickEdit; UserEditPage.waitForLoaded; UserEditPage.clearAndFill; UserEditPage.submit; UserEditPage.editResult |
| Entonces el sistema rechaza el correo duplicado de otro con error | `steps/app-user.steps.ts:479` | UserEditPage.expectError |
| Y el detalle sigue mostrando el correo original | `steps/app-user.steps.ts:499` | Preparación/verificación por API o contexto (sin locator UI directo) |

**USR-UPD-007, USR-UPD-008** — Campo obligatorio vacío en edición no modifica y conserva valores previos (Esquema del escenario)

- Feature: `features/app-user-crud.feature`:126
- Códigos cubiertos: USR-UPD-007, USR-UPD-008

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existe un usuario de prueba con nombres "Original" apellidos "Usuario" | `steps/app-user.steps.ts:358` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando edito los <campo> a "vacíos" | `steps/app-user.steps.ts:453` | UserListPage.goto; UserListPage.waitForLoaded; UserListPage.clickEdit; UserEditPage.waitForLoaded; UserEditPage.clearAndFill; UserEditPage.submit |
| Entonces el sistema rechaza los <campo> vacíos al editar con error | `steps/app-user.steps.ts:483` | UserEditPage.expectFieldError |
| Y el detalle sigue mostrando nombres "Original" y apellidos "Usuario" | `steps/app-user.steps.ts:491` | Preparación/verificación por API o contexto (sin locator UI directo) |

**USR-UPD-009** — Correo al máximo válido (254) se actualiza

- Feature: `features/app-user-crud.feature`:140
- Códigos cubiertos: USR-UPD-009

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existe un usuario de prueba para editar | `steps/app-user.steps.ts:305` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando edito el correo a "máximo_254" | `steps/app-user.steps.ts:438` | UserListPage.goto; UserListPage.waitForLoaded; UserListPage.clickEdit; UserEditPage.waitForLoaded; UserEditPage.clearAndFill; UserEditPage.submit; UserEditPage.editResult |
| Entonces los cambios se guardan correctamente | `steps/app-user.steps.ts:421` | UserEditPage.expectSuccess |
| Y el detalle muestra los valores actualizados | `steps/app-user.steps.ts:425` | UserEditPage.goBackToDetail; UserDetailPage.waitForLoaded; UserDetailPage.expectVisibleFields |

**USR-UPD-010** — El formulario de edición no expone campos protegidos (sin mass assignment)

- Feature: `features/app-user-crud.feature`:149
- Códigos cubiertos: USR-UPD-010

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existe un usuario de prueba para editar | `steps/app-user.steps.ts:305` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro el formulario de edición del usuario | `steps/app-user.steps.ts:510` | UserListPage.goto; UserListPage.waitForLoaded; UserListPage.clickEdit; UserEditPage.waitForLoaded |
| Entonces el formulario no tiene campo de contraseña | `steps/app-user.steps.ts:519` | Aserción sobre contexto/respuesta (sin locator UI directo) + locator directo en Step (deuda POM registrada en análisis de alineación) |
| Y el formulario no tiene campo de rol Jefe | `steps/app-user.steps.ts:523` | Aserción sobre contexto/respuesta (sin locator UI directo) + locator directo en Step (deuda POM registrada en análisis de alineación) |
| Y el formulario no tiene campo de estado | `steps/app-user.steps.ts:528` | Aserción sobre contexto/respuesta (sin locator UI directo) + locator directo en Step (deuda POM registrada en análisis de alineación) |

Extracto real de Step Definition representativa (`steps/app-user.steps.ts:389`):

```typescript
 389  When('edito el usuario con correo {string}, nombres {string} y apellidos {string}',
 390    async ({ page, userListPage, userEditPage, userDetailPage, scenarioContext }, emailLevel: string, namesLevel: string, surnamesLevel: string) => {
 391      const ctx = getCtx(scenarioContext);
 392      const email = ctx.editUserEmail!;
 393      const newEmail = resolveEmail(emailLevel);
 394      const newNames = resolveNames(namesLevel);
 395      const newSurnames = resolveNames(surnamesLevel);
 396  
 397      await userListPage.goto();
 398      await userListPage.waitForLoaded();
 399      await userListPage.clickEdit(email);
 400      await userEditPage.waitForLoaded();
 401      await userEditPage.clearAndFill('email', newEmail);
 402      await userEditPage.clearAndFill('givenNames', newNames);
 403      await userEditPage.clearAndFill('familyNames', newSurnames);
 404  
 405      const [resp] = await Promise.all([
 406        page.waitForResponse(r => r.url().includes('/api/users/') && r.request().method() === 'PUT'),
 407        userEditPage.submit(),
```

### 6.4 app_user — DELETE

**USR-DEL-001** — Desactivar un usuario activo desde la UI (desactivación lógica)

- Feature: `features/app-user-crud.feature`:163
- Códigos cubiertos: USR-DEL-001

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existe un usuario activo de prueba para desactivar | `steps/app-user.steps.ts:536` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro el listado de usuarios | `steps/app-user.steps.ts:550` | UserListPage.goto; UserListPage.waitForLoaded |
| Y solicito desactivar al usuario de prueba | `steps/app-user.steps.ts:555` | UserListPage.clickDeactivate; UserListPage.expectDialogOpen |
| Y confirmo la desactivación en el diálogo | `steps/app-user.steps.ts:561` | ConfirmationDialogComponent.expectOpen; ConfirmationDialogComponent.expectTargetName; ConfirmationDialogComponent.confirm; UserListPage.expectSuccess |
| Entonces el sistema muestra confirmación de desactivación | `steps/app-user.steps.ts:570` | UserListPage.expectSuccess |
| Y el estado del usuario pasa a Inactivo en la UI | `steps/app-user.steps.ts:574` | UserListPage.expectStatus |
| Y la fila del usuario se conserva en el listado | `steps/app-user.steps.ts:579` | UserListPage.goto; UserListPage.waitForLoaded; UserListPage.rowByEmail |
| Y el usuario desactivado no puede iniciar sesión | `steps/app-user.steps.ts:586` | LoginPage.logout; LoginPage.attemptLogin; LoginPage.expectRemainsOnLogin |

Extracto real de Step Definition representativa (`steps/app-user.steps.ts:550`):

```typescript
 550  When('abro el listado de usuarios', async ({ userListPage }) => {
 551    await userListPage.goto();
 552    await userListPage.waitForLoaded();
 553  });
```

### 6.5 app_user — SELECT listado

**USR-SEL-LIST-001** — Listado de usuarios visible con nombres, apellidos, correo y estado

- Feature: `features/app-user-crud.feature`:180
- Códigos cubiertos: USR-SEL-LIST-001

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existen usuarios de prueba en el sistema | `steps/app-user.steps.ts:597` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro el listado de usuarios | `steps/app-user.steps.ts:550` | UserListPage.goto; UserListPage.waitForLoaded |
| Entonces el listado muestra los usuarios de prueba | `steps/app-user.steps.ts:617` | UserListPage.rowByEmail |
| Y cada fila muestra nombres, apellidos, correo y estado | `steps/app-user.steps.ts:622` | UserListPage.rowByEmail; UserListPage.expectStatus + locator directo en Step (deuda POM registrada en análisis de alineación) |
| Y no se expone contraseña, hash ni token | `steps/app-user.steps.ts:433` | Aserción sobre contexto/respuesta (sin locator UI directo) + locator directo en Step (deuda POM registrada en análisis de alineación) |

Extracto real de Step Definition representativa (`steps/app-user.steps.ts:550`):

```typescript
 550  When('abro el listado de usuarios', async ({ userListPage }) => {
 551    await userListPage.goto();
 552    await userListPage.waitForLoaded();
 553  });
```

### 6.6 app_user — SELECT individual

**USR-SEL-DETAIL-001** — Detalle de un usuario existente desde la UI

- Feature: `features/app-user-crud.feature`:190
- Códigos cubiertos: USR-SEL-DETAIL-001

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que he iniciado sesión como Jefe | `steps/main-process.steps.ts:20` | LoginPage.goto; LoginPage.login |
| Y existe un usuario de prueba para consultar | `steps/app-user.steps.ts:372` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro el detalle de un usuario existente | `steps/app-user.steps.ts:609` | UserListPage.goto; UserListPage.waitForLoaded; UserListPage.clickView; UserDetailPage.waitForLoaded |
| Entonces el detalle muestra nombres, apellidos, correo, estado y rol | `steps/app-user.steps.ts:630` | UserDetailPage.expectVisibleFields |
| Y no se expone contraseña, hash ni token | `steps/app-user.steps.ts:433` | Aserción sobre contexto/respuesta (sin locator UI directo) + locator directo en Step (deuda POM registrada en análisis de alineación) |

Extracto real de Step Definition representativa (`steps/app-user.steps.ts:609`):

```typescript
 609  When('abro el detalle de un usuario existente', async ({ userListPage, userDetailPage, scenarioContext }) => {
 610    const ctx = getCtx(scenarioContext);
 611    await userListPage.goto();
 612    await userListPage.waitForLoaded();
 613    await userListPage.clickView(ctx.editUserEmail!);
 614    await userDetailPage.waitForLoaded(`${ctx.editUserGivenNames} ${ctx.editUserFamilyNames}`);
 615  });
```

### 6.7 task_assignment — INSERT

**ASG-INS-001, ASG-INS-011, ASG-INS-012, ASG-INS-002, ASG-INS-013, ASG-INS-014, ASG-INS-008, ASG-INS-015, ASG-INS-016, ASG-INS-003, ASG-INS-017, ASG-INS-018, ASG-INS-009, ASG-INS-010** — Asignar Personal con combinación válida (Pairwise + BVA) (Esquema del escenario)

- Feature: `features/task-assignment-crud.feature`:42
- Códigos cubiertos: ASG-INS-001, ASG-INS-011, ASG-INS-012, ASG-INS-002, ASG-INS-013, ASG-INS-014, ASG-INS-008, ASG-INS-015, ASG-INS-016, ASG-INS-003, ASG-INS-017, ASG-INS-018, ASG-INS-009, ASG-INS-010

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que existe una tarea en un proyecto "<estado_proyecto>" a cargo del "<actor>" con Personal previo "<personal_previo>" | `steps/task-assignment.steps.ts:296` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Y que inicio sesión como el "<actor>" del proyecto | `steps/task-assignment.steps.ts:303` | LoginPage.goto; LoginPage.login |
| Cuando asigno al trabajador disponible con motivo "<motivo>" | `steps/task-assignment.steps.ts:349` | ProjectWorkspacePage.gotoFull; ProjectWorkspacePage.ensureContextSelected; ProjectWorkspacePage.clickRefreshTasks; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.openTaskAssignments; AssignmentDialogPage.waitForLoaded; AssignmentDialogPage.expectModalTitle; AssignmentDialogPage.expectWorkerAvailable; AssignmentDialogPage.selectWorkerById; AssignmentDialogPage.fillReason; AssignmentDialogPage.confirmAssign |
| Entonces la asignación se crea correctamente | `steps/task-assignment.steps.ts:366` | AssignmentDialogPage.expectSuccess; AssignmentDialogPage.expectAssignedInList |
| Y el motivo se muestra "<motivo>" | `steps/task-assignment.steps.ts:373` | AssignmentDialogPage.expectAssignedInList |
| Y la tarea conserva el Personal previo "<personal_previo>" junto al nuevo asignado | `steps/task-assignment.steps.ts:379` | AssignmentDialogPage.expectAssignedInList; AssignmentDialogPage.expectAssignmentCount |

**ASG-INS-004** — Motivo de 501 caracteres es rechazado (BVA máximo + 1)

- Feature: `features/task-assignment-crud.feature`:74
- Códigos cubiertos: ASG-INS-004

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que inicio sesión como Jefe | `steps/task-assignment.steps.ts:277` | LoginPage.goto; LoginPage.login |
| Y existe una tarea abierta del proyecto con Personal disponible | `steps/task-assignment.steps.ts:291` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando asigno al trabajador disponible con motivo "501" | `steps/task-assignment.steps.ts:349` | ProjectWorkspacePage.gotoFull; ProjectWorkspacePage.ensureContextSelected; ProjectWorkspacePage.clickRefreshTasks; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.openTaskAssignments; AssignmentDialogPage.waitForLoaded; AssignmentDialogPage.expectModalTitle; AssignmentDialogPage.expectWorkerAvailable; AssignmentDialogPage.selectWorkerById; AssignmentDialogPage.fillReason; AssignmentDialogPage.confirmAssign |
| Entonces la asignación es rechazada con error de longitud máxima | `steps/task-assignment.steps.ts:398` | AssignmentDialogPage.expectError |
| Y no se crea ninguna asignación | `steps/task-assignment.steps.ts:402` | AssignmentDialogPage.expectNotInList |

**ASG-INS-007** — Personal sin autorización no puede asignar

- Feature: `features/task-assignment-crud.feature`:83
- Códigos cubiertos: ASG-INS-007

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que inicio sesión como Personal | `steps/task-assignment.steps.ts:282` | LoginPage.goto; LoginPage.login |
| Y existe una tarea abierta del proyecto con Personal disponible | `steps/task-assignment.steps.ts:291` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro el área de trabajo del proyecto | `steps/task-assignment.steps.ts:331` | ProjectWorkspacePage.gotoFull; ProjectWorkspacePage.ensureContextSelected; ProjectWorkspacePage.expectPageTitleContains; ProjectWorkspacePage.clickRefreshTasks; ProjectWorkspacePage.waitForLoaded |
| Entonces el botón de asignar no está visible | `steps/task-assignment.steps.ts:407` | ProjectWorkspacePage.expectAssignButtonNotVisible; AssignmentDialogPage.dialog (locator) |
| Y no se puede abrir el diálogo de asignación | `steps/task-assignment.steps.ts:413` | AssignmentDialogPage.dialog (locator) |

Extracto real de Step Definition representativa (`steps/task-assignment.steps.ts:349`):

```typescript
 349  When('asigno al trabajador disponible con motivo {string}', async ({ page, projectWorkspacePage, assignmentDialogPage, scenarioContext }, motivo: string) => {
 350    const ctx = getCtx(scenarioContext);
 351    await openAssignmentsDialog(page, projectWorkspacePage, assignmentDialogPage, ctx);
 352    await assignmentDialogPage.expectWorkerAvailable(ctx.workerName!);
 353    await assignmentDialogPage.selectWorkerById(ctx.workerUserId!);
 354    const reason = resolveReasonInput(motivo);
 355    await assignmentDialogPage.fillReason(reason);
 356    ctx.assignmentReason = resolveExpectedReason(motivo);
 357  
 358    const [resp] = await Promise.all([
 359      page.waitForResponse(r => r.url().includes(`/api/tasks/${ctx.taskId}/assignments`) && r.request().method() === 'POST'),
 360      assignmentDialogPage.confirmAssign(),
 361    ]);
 362    ctx.lastInsertStatus = resp.status();
 363    try { ctx.lastInsertBody = await resp.json(); } catch { ctx.lastInsertBody = null; }
 364  });
```

### 6.8 task_assignment — UPDATE

**ASG-UPD-001, ASG-UPD-006, ASG-UPD-007, ASG-UPD-003** — Actualizar el motivo con un valor válido (EP + BVA) (Esquema del escenario)

- Feature: `features/task-assignment-crud.feature`:99
- Códigos cubiertos: ASG-UPD-001, ASG-UPD-006, ASG-UPD-007, ASG-UPD-003

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que inicio sesión como Jefe | `steps/task-assignment.steps.ts:277` | LoginPage.goto; LoginPage.login |
| Y existe una asignación de prueba con motivo "<motivo_previo>" | `steps/task-assignment.steps.ts:316` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro las asignaciones de la tarea | `steps/task-assignment.steps.ts:326` | ProjectWorkspacePage.gotoFull; ProjectWorkspacePage.ensureContextSelected; ProjectWorkspacePage.clickRefreshTasks; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.openTaskAssignments; AssignmentDialogPage.waitForLoaded; AssignmentDialogPage.expectModalTitle |
| Y abro el detalle del trabajador "Trabajador Uno" | `steps/task-assignment.steps.ts:421` | AssignmentDialogPage.openDetail; AssignmentDialogPage.expectDetailVisible |
| Y edito el motivo a "<motivo_nuevo>" | `steps/task-assignment.steps.ts:426` | AssignmentDialogPage.editReason; AssignmentDialogPage.fillEditReason; AssignmentDialogPage.saveReason |
| Entonces el motivo se actualiza con "<motivo_nuevo>" | `steps/task-assignment.steps.ts:439` | AssignmentDialogPage.expectReasonUpdated; AssignmentDialogPage.expectDetailVisible |
| Y la identidad y auditoría de la asignación se conservan | `steps/task-assignment.steps.ts:468` | Preparación/verificación por API o contexto (sin locator UI directo) |

**ASG-UPD-002, ASG-UPD-005** — Motivo vacío o en blanco se normaliza al valor predeterminado al actualizar (Esquema del escenario)

- Feature: `features/task-assignment-crud.feature`:122
- Códigos cubiertos: ASG-UPD-002, ASG-UPD-005

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que inicio sesión como Jefe | `steps/task-assignment.steps.ts:277` | LoginPage.goto; LoginPage.login |
| Y existe una asignación de prueba con motivo "Motivo vigente" | `steps/task-assignment.steps.ts:316` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro las asignaciones de la tarea | `steps/task-assignment.steps.ts:326` | ProjectWorkspacePage.gotoFull; ProjectWorkspacePage.ensureContextSelected; ProjectWorkspacePage.clickRefreshTasks; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.openTaskAssignments; AssignmentDialogPage.waitForLoaded; AssignmentDialogPage.expectModalTitle |
| Y abro el detalle del trabajador "Trabajador Uno" | `steps/task-assignment.steps.ts:421` | AssignmentDialogPage.openDetail; AssignmentDialogPage.expectDetailVisible |
| Y edito el motivo a "<motivo_nuevo>" | `steps/task-assignment.steps.ts:426` | AssignmentDialogPage.editReason; AssignmentDialogPage.fillEditReason; AssignmentDialogPage.saveReason |
| Entonces el motivo se muestra como "Asignación de Personal" | `steps/task-assignment.steps.ts:447` | AssignmentDialogPage.expectDetailVisible |
| Y la identidad y auditoría de la asignación se conservan | `steps/task-assignment.steps.ts:468` | Preparación/verificación por API o contexto (sin locator UI directo) |

**ASG-UPD-004** — Motivo de 501 caracteres es rechazado y se conserva el previo (BVA máximo + 1)

- Feature: `features/task-assignment-crud.feature`:138
- Códigos cubiertos: ASG-UPD-004

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que inicio sesión como Jefe | `steps/task-assignment.steps.ts:277` | LoginPage.goto; LoginPage.login |
| Y existe una asignación de prueba con motivo "Motivo vigente" | `steps/task-assignment.steps.ts:316` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro las asignaciones de la tarea | `steps/task-assignment.steps.ts:326` | ProjectWorkspacePage.gotoFull; ProjectWorkspacePage.ensureContextSelected; ProjectWorkspacePage.clickRefreshTasks; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.openTaskAssignments; AssignmentDialogPage.waitForLoaded; AssignmentDialogPage.expectModalTitle |
| Y abro el detalle del trabajador "Trabajador Uno" | `steps/task-assignment.steps.ts:421` | AssignmentDialogPage.openDetail; AssignmentDialogPage.expectDetailVisible |
| Y edito el motivo a "501" | `steps/task-assignment.steps.ts:426` | AssignmentDialogPage.editReason; AssignmentDialogPage.fillEditReason; AssignmentDialogPage.saveReason |
| Entonces la actualización es rechazada con error de longitud máxima | `steps/task-assignment.steps.ts:458` | AssignmentDialogPage.expectError |
| Y el motivo se conserva como "Motivo vigente" | `steps/task-assignment.steps.ts:462` | AssignmentDialogPage.expectDetailVisible |
| Y la identidad y auditoría de la asignación se conservan | `steps/task-assignment.steps.ts:468` | Preparación/verificación por API o contexto (sin locator UI directo) |

Extracto real de Step Definition representativa (`steps/task-assignment.steps.ts:326`):

```typescript
 326  When('abro las asignaciones de la tarea', async ({ page, projectWorkspacePage, assignmentDialogPage, scenarioContext }) => {
 327    const ctx = getCtx(scenarioContext);
 328    await openAssignmentsDialog(page, projectWorkspacePage, assignmentDialogPage, ctx);
 329  });
```

### 6.9 task_assignment — DELETE

**ASG-DEL-001** — Revocar una asignación existente desde la UI

- Feature: `features/task-assignment-crud.feature`:155
- Códigos cubiertos: ASG-DEL-001

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que inicio sesión como Jefe | `steps/task-assignment.steps.ts:277` | LoginPage.goto; LoginPage.login |
| Y existe una asignación de prueba | `steps/task-assignment.steps.ts:310` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro las asignaciones de la tarea | `steps/task-assignment.steps.ts:326` | ProjectWorkspacePage.gotoFull; ProjectWorkspacePage.ensureContextSelected; ProjectWorkspacePage.clickRefreshTasks; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.openTaskAssignments; AssignmentDialogPage.waitForLoaded; AssignmentDialogPage.expectModalTitle |
| Y revoco al trabajador "Trabajador Uno" | `steps/task-assignment.steps.ts:486` | AssignmentDialogPage.revoke |
| Y confirmo la revocación | `steps/task-assignment.steps.ts:490` | AssignmentDialogPage.expectRevokeConfirmOpen; AssignmentDialogPage.confirmRevoke |
| Entonces la asignación desaparece del listado | `steps/task-assignment.steps.ts:496` | AssignmentDialogPage.expectNotInList; AssignmentDialogPage.expectRevokedSuccess |
| Y el sistema confirma la revocación | `steps/task-assignment.steps.ts:502` | AssignmentDialogPage.expectRevokedSuccess |
| Y la asignación no reaparece tras recargar el diálogo | `steps/task-assignment.steps.ts:506` | AssignmentDialogPage.closeDialog; AssignmentDialogPage.expectDialogClosed; ProjectWorkspacePage.openTaskAssignments; AssignmentDialogPage.waitForLoaded; AssignmentDialogPage.expectNotInList |

Extracto real de Step Definition representativa (`steps/task-assignment.steps.ts:326`):

```typescript
 326  When('abro las asignaciones de la tarea', async ({ page, projectWorkspacePage, assignmentDialogPage, scenarioContext }) => {
 327    const ctx = getCtx(scenarioContext);
 328    await openAssignmentsDialog(page, projectWorkspacePage, assignmentDialogPage, ctx);
 329  });
```

### 6.10 task_assignment — SELECT listado

**ASG-SEL-LIST-001** — Visualizar listado de asignaciones de una tarea

- Feature: `features/task-assignment-crud.feature`:172
- Códigos cubiertos: ASG-SEL-LIST-001

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que inicio sesión como Jefe | `steps/task-assignment.steps.ts:277` | LoginPage.goto; LoginPage.login |
| Y existe una asignación de prueba | `steps/task-assignment.steps.ts:310` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro las asignaciones de la tarea | `steps/task-assignment.steps.ts:326` | ProjectWorkspacePage.gotoFull; ProjectWorkspacePage.ensureContextSelected; ProjectWorkspacePage.clickRefreshTasks; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.openTaskAssignments; AssignmentDialogPage.waitForLoaded; AssignmentDialogPage.expectModalTitle |
| Entonces el listado muestra el trabajador asignado | `steps/task-assignment.steps.ts:519` | AssignmentDialogPage.expectAssignedInList |
| Y cada fila muestra trabajador, motivo y datos de auditoría | `steps/task-assignment.steps.ts:524` | AssignmentDialogPage.expectAssignedInList |

Extracto real de Step Definition representativa (`steps/task-assignment.steps.ts:326`):

```typescript
 326  When('abro las asignaciones de la tarea', async ({ page, projectWorkspacePage, assignmentDialogPage, scenarioContext }) => {
 327    const ctx = getCtx(scenarioContext);
 328    await openAssignmentsDialog(page, projectWorkspacePage, assignmentDialogPage, ctx);
 329  });
```

### 6.11 task_assignment — SELECT individual

**ASG-SEL-DETAIL-001** — Abrir detalle individual de una asignación existente

- Feature: `features/task-assignment-crud.feature`:181
- Códigos cubiertos: ASG-SEL-DETAIL-001

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que inicio sesión como Jefe | `steps/task-assignment.steps.ts:277` | LoginPage.goto; LoginPage.login |
| Y existe una asignación de prueba | `steps/task-assignment.steps.ts:310` | Preparación/verificación por API o contexto (sin locator UI directo) |
| Cuando abro las asignaciones de la tarea | `steps/task-assignment.steps.ts:326` | ProjectWorkspacePage.gotoFull; ProjectWorkspacePage.ensureContextSelected; ProjectWorkspacePage.clickRefreshTasks; ProjectWorkspacePage.waitForLoaded; ProjectWorkspacePage.openTaskAssignments; AssignmentDialogPage.waitForLoaded; AssignmentDialogPage.expectModalTitle |
| Y abro el detalle del trabajador "Trabajador Uno" | `steps/task-assignment.steps.ts:421` | AssignmentDialogPage.openDetail; AssignmentDialogPage.expectDetailVisible |
| Entonces el detalle muestra trabajador, tarea, motivo y auditoría | `steps/task-assignment.steps.ts:453` | AssignmentDialogPage.expectDetailVisible |
| Y el motivo coincide con el asignado | `steps/task-assignment.steps.ts:529` | AssignmentDialogPage.expectDetailVisible |

Extracto real de Step Definition representativa (`steps/task-assignment.steps.ts:326`):

```typescript
 326  When('abro las asignaciones de la tarea', async ({ page, projectWorkspacePage, assignmentDialogPage, scenarioContext }) => {
 327    const ctx = getCtx(scenarioContext);
 328    await openAssignmentsDialog(page, projectWorkspacePage, assignmentDialogPage, ctx);
 329  });
```

### 6.12 Smoke (infraestructura BDD+POM)

**SMOKE-01** — La página de login se carga y muestra el formulario de ingreso

- Feature: `features/smoke/smoke.feature`:9
- Códigos cubiertos: SMOKE-01

| Paso Gherkin | Step Definition (archivo:línea) | Implementación / POM invocado |
|---|---|---|
| Dado que navego a la página de login | `steps/smoke.steps.ts:7` | LoginPage.goto |
| Entonces el formulario de inicio de sesión está visible | `steps/smoke.steps.ts:11` | LoginPage.emailField (locator); LoginPage.passwordField (locator) |
| Y el botón de ingreso está habilitado | `steps/smoke.steps.ts:16` | LoginPage.signInButton (locator) |

Extracto real de Step Definition representativa (`steps/smoke.steps.ts:7`):

```typescript
   7  Given('que navego a la página de login', async ({ loginPage }) => {
   8    await loginPage.goto();
   9  });
```

## 7. Ejecución de pruebas

### 7.1 Corrida oficial UI BDD + E2E (07/12/2026, local)

- **Tipo:** ejecución local (no GitHub Actions).
- **Fecha/hora:** 07/12/2026 08:23:41 a 08:25:43 (-04:00).
- **Commit UI ejecutado:** `db597f31bda20736ec58eeb92690126c33a18abf` (`db597f3`), mensaje: “errores corregidos en PAIRWISEE2E,BVA”. El árbol de trabajo estaba limpio en ese commit para la corrida (según `REPORTE_INTEGRACION_REGRESION_CI.md` y `ejecucion_meta.json`).
- **Commits posteriores (no ejecutados como corrida UI):** `50ff7ce542c7c53cf6a3262287bd8d81a525a622` (documentación) y `135c4a03a43ab4c4f712d1d8468925f712ad6e8e` (documentación). No se les atribuyen resultados de pruebas.
- **Entorno:** Linux; Node 22.22.3; JDK Temurin 25.0.2; PostgreSQL 18.6 (contenedor Docker gcs-e2e-pg, creado el 05/12 con las migraciones V001–V006 y los usuarios semilla del workflow ec4-quality.yml; reutilizado, con datos de corridas anteriores); Playwright 1.58.2; playwright-bdd 9.2.1; Chromium (Desktop Chrome); 1 worker; retries 0.
- **Comando:** `npx bddgen && npx playwright test -c playwright.evidence.config.ts` (config temporal equivalente a `playwright.config.ts`, con captura activa y reportes en `docs/GCS-1RA-INSTANCIA/evidencias/playwright/`; se eliminó tras la corrida).
- **Fuente de resultados:** `docs/GCS-1RA-INSTANCIA/evidencias/playwright/resultados.json`, reporte HTML `evidencias/playwright/report-html/index.html`, log `evidencias/ejecucion/playwright-bdd-e2e_2026-12-07_0823.log`.

| Suite | Casos | PASS | FAIL | Skipped | Flaky | Reintentos |
|---|---:|---:|---:|---:|---:|---:|
| UI BDD (proyecto `bdd`) | 57 | 57 | 0 | 0 | 0 | 0 |
| UI E2E heredada (proyecto `e2e`, no BDD) | 25 | 25 | 0 | 0 | 0 | 0 |
| **Total Playwright** | **82** | **82** | **0** | **0** | **0** | **0** |

Tabla 8. Totales de la corrida oficial UI (fuente: `resultados.json` / `playwright_stats`).

**Repetición de estabilidad (07/12/2026):** `npx playwright test --project=bdd --reporter=list --repeat-each=5 --grep "USR-INS-001|USR-INS-006|ASG-UPD-001|ASG-INS-001"` → **125 ejecuciones (25 casos × 5): 125 PASS**. Evidencia: `evidencias/ejecucion/playwright-repeticion-x5_2026-12-07_0823.log`.

![Resumen reporte Playwright (PW-01)](../evidencias/playwright/PW-01_resumen_reporte_html.png)

Figura 13. Resumen del reporte HTML Playwright (PW-01): 82 tests, 82 passed, 0 failed, 0 flaky.

![Proyecto BDD (PW-02)](../evidencias/playwright/PW-02_proyecto_bdd.png)

Figura 14. Listado del proyecto BDD en el reporte Playwright (PW-02).

![Filtro de fallidos vacío (PW-03)](../evidencias/playwright/PW-03_fallidos.png)

Figura 15. Filtro de fallidos en el reporte HTML: vacío, 0 fallos (PW-03).

![Proyecto E2E legado (PW-04)](../evidencias/playwright/PW-04_proyecto_e2e_legacy.png)

Figura 16. Proyecto E2E heredado (no BDD), 25/25 PASS (PW-04).

### 7.2 Resultado por escenario BDD

| Código | Nombre | Tipo | Técnica | Datos | Resultado esperado | Resultado real | Estado | Fecha | SHA | Evidencia |
|---|---|---|---|---|---|---|---|---|---|---|
| PP-01 | Crear una jerarquía de trabajo completa mediante la interfaz (#1) | Happy | Happy Path | proyecto: Proyecto A; presupuesto: 1000.00; duración: 5; etapa: Etapa A; actividad: Actividad A; tarea: Tarea A; horas: 2.0; presupuesto_tarea: 500.00; prioridad: Alta; subtarea: Subtarea A | la jerarquía completa debe mostrarse en la UI; al recargar la página la jerarquía debe persistir | Conforme: los 8 pasos se ejecutaron sin error (3.6 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/proceso-principal/PP-01.png) |
| PP-02 | Crear una jerarquía de trabajo completa mediante la interfaz (#2) | Happy | Happy Path | proyecto: Proyecto B; presupuesto: 25000.50; duración: 30; etapa: Etapa B; actividad: Actividad B; tarea: Tarea B; horas: 8.5; presupuesto_tarea: 12000.25; prioridad: Media; subtarea: Subtarea B | la jerarquía completa debe mostrarse en la UI; al recargar la página la jerarquía debe persistir | Conforme: los 8 pasos se ejecutaron sin error (3.5 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/proceso-principal/PP-02.png) |
| PP-03 | Crear una jerarquía de trabajo completa mediante la interfaz (#3) | Happy | Happy Path | proyecto: Proyecto C; presupuesto: 150000.00; duración: 90; etapa: Etapa C; actividad: Actividad C; tarea: Tarea C; horas: 40.0; presupuesto_tarea: 75000.00; prioridad: Baja; subtarea: Subtarea C | la jerarquía completa debe mostrarse en la UI; al recargar la página la jerarquía debe persistir | Conforme: los 8 pasos se ejecutaron sin error (3.4 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/proceso-principal/PP-03.png) |
| USR-INS-001 | Crear usuario con combinación válida de atributos (Pairwise) (#1) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: válido; apellidos: válido; contraseña: nominal | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | Conforme: los 5 pasos se ejecutaron sin error (1.4 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-001.png) |
| USR-INS-002 | Crear usuario con combinación válida de atributos (Pairwise) (#2) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: máximo_100; apellidos: máximo_100; contraseña: mínimo_8 | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | Conforme: los 5 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-002.png) |
| USR-INS-003 | Crear usuario con combinación válida de atributos (Pairwise) (#3) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: válido; apellidos: máximo_100; contraseña: máximo_72_bytes | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | Conforme: los 5 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-003.png) |
| USR-INS-004 | Crear usuario con combinación válida de atributos (Pairwise) (#4) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: máximo_100; apellidos: válido; contraseña: nominal | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | Conforme: los 5 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-004.png) |
| USR-INS-005 | Crear usuario con combinación válida de atributos (Pairwise) (#5) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: máximo_100; apellidos: válido; contraseña: máximo_72_bytes | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | Conforme: los 5 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-005.png) |
| USR-INS-006 | Crear usuario con combinación válida de atributos (Pairwise) (#6) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: válido; apellidos: válido; contraseña: mínimo_8 | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | Conforme: los 5 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-006.png) |
| USR-INS-007 | Crear usuario con combinación válida de atributos (Pairwise) (#7) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: válido; apellidos: máximo_100; contraseña: nominal | el usuario se crea correctamente; el nuevo usuario puede iniciar sesión con sus credenciales; no se expone la contraseña ni el hash en la respuesta | Conforme: los 5 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-007.png) |
| USR-INS-008 | Dato inválido en la creación es rechazado (EP/BVA) (#1) | Unhappy | EP | campo: correo; valor: formato_invalido; rechazo_esperado: el correo con error de formato | el sistema rechaza el correo con error de formato; no se crea ningún usuario adicional | Conforme: los 4 pasos se ejecutaron sin error (0.6 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-008.png) |
| USR-INS-010 | Dato inválido en la creación es rechazado (EP/BVA) (#2) | Unhappy | EP | campo: correo; valor: vacío; rechazo_esperado: el correo vacío con error | el sistema rechaza el correo vacío con error; no se crea ningún usuario adicional | Conforme: los 4 pasos se ejecutaron sin error (0.6 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-010.png) |
| USR-INS-011 | Dato inválido en la creación es rechazado (EP/BVA) (#3) | Unhappy | EP | campo: nombres; valor: vacíos; rechazo_esperado: los nombres vacíos con error | el sistema rechaza los nombres vacíos con error; no se crea ningún usuario adicional | Conforme: los 4 pasos se ejecutaron sin error (0.6 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-011.png) |
| USR-INS-012 | Dato inválido en la creación es rechazado (EP/BVA) (#4) | Unhappy | EP | campo: apellidos; valor: vacíos; rechazo_esperado: los apellidos vacíos con error | el sistema rechaza los apellidos vacíos con error; no se crea ningún usuario adicional | Conforme: los 4 pasos se ejecutaron sin error (0.6 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-012.png) |
| USR-INS-013 | Dato inválido en la creación es rechazado (EP/BVA) (#5) | Unhappy | BVA | campo: contraseña; valor: mínimo_menos_1; rechazo_esperado: la contraseña corta con error | el sistema rechaza la contraseña corta con error; no se crea ningún usuario adicional | Conforme: los 4 pasos se ejecutaron sin error (0.8 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-013.png) |
| USR-INS-014 | Dato inválido en la creación es rechazado (EP/BVA) (#6) | Unhappy | BVA | campo: contraseña; valor: máximo_mas_1_bytes; rechazo_esperado: la contraseña demasiado larga con error | el sistema rechaza la contraseña demasiado larga con error; no se crea ningún usuario adicional | Conforme: los 4 pasos se ejecutaron sin error (0.7 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-014.png) |
| USR-INS-009 | Correo duplicado no se crea (precondición: cuenta existente) | Unhappy | EP | valores en pasos: duplicado@test.local; duplicado@test.local | el sistema rechaza el correo duplicado con error; no se crea ningún usuario adicional | Conforme: los 5 pasos se ejecutaron sin error (0.7 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-INS-009.png) |
| USR-UPD-001 | Editar perfil con combinación válida de campos (Pairwise) (#1) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: válido; apellidos: válido | los cambios se guardan correctamente; el detalle muestra los valores actualizados; no se expone contraseña, hash ni token | Conforme: los 6 pasos se ejecutaron sin error (1.1 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-001.png) |
| USR-UPD-002 | Editar perfil con combinación válida de campos (Pairwise) (#2) | Happy | Pairwise (EP+BVA) | correo: válido_único; nombres: máximo_100; apellidos: máximo_100 | los cambios se guardan correctamente; el detalle muestra los valores actualizados; no se expone contraseña, hash ni token | Conforme: los 6 pasos se ejecutaron sin error (1.1 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-002.png) |
| USR-UPD-003 | Editar perfil con combinación válida de campos (Pairwise) (#3) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: válido; apellidos: máximo_100 | los cambios se guardan correctamente; el detalle muestra los valores actualizados; no se expone contraseña, hash ni token | Conforme: los 6 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-003.png) |
| USR-UPD-004 | Editar perfil con combinación válida de campos (Pairwise) (#4) | Happy | Pairwise (EP+BVA) | correo: máximo_254; nombres: máximo_100; apellidos: válido | los cambios se guardan correctamente; el detalle muestra los valores actualizados; no se expone contraseña, hash ni token | Conforme: los 6 pasos se ejecutaron sin error (1.1 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-004.png) |
| USR-UPD-005 | Correo inválido en edición no modifica y conserva valores previos | Unhappy | EP | valores en pasos: original@test.local; Original; Usuario; invalido; Original; Usuario | el sistema rechaza el correo inválido con error; el detalle sigue mostrando nombres "Original" y apellidos "Usuario"; el detalle sigue mostrando el correo original | Conforme: los 6 pasos se ejecutaron sin error (3.8 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-005.png) |
| USR-UPD-006 | Correo duplicado de otro usuario no modifica y conserva valores previos | Unhappy | EP | valores en pasos: original@test.local; otro@test.local; otro@test.local | el sistema rechaza el correo duplicado de otro con error; el detalle sigue mostrando el correo original | Conforme: los 6 pasos se ejecutaron sin error (4.0 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-006.png) |
| USR-UPD-007 | Campo obligatorio vacío en edición no modifica y conserva valores previos (#1) | Unhappy | EP | campo: nombres | el sistema rechaza los nombres vacíos al editar con error; el detalle sigue mostrando nombres "Original" y apellidos "Usuario" | Conforme: los 5 pasos se ejecutaron sin error (1.1 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-007.png) |
| USR-UPD-008 | Campo obligatorio vacío en edición no modifica y conserva valores previos (#2) | Unhappy | EP | campo: apellidos | el sistema rechaza los apellidos vacíos al editar con error; el detalle sigue mostrando nombres "Original" y apellidos "Usuario" | Conforme: los 5 pasos se ejecutaron sin error (0.9 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-008.png) |
| USR-UPD-009 | Correo al máximo válido (254) se actualiza | Happy | BVA | valores en pasos: máximo_254 | los cambios se guardan correctamente; el detalle muestra los valores actualizados | Conforme: los 5 pasos se ejecutaron sin error (4.0 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-009.png) |
| USR-UPD-010 | El formulario de edición no expone campos protegidos (sin mass assignment) | Unhappy | EP (seguridad) | — | el formulario no tiene campo de contraseña; el formulario no tiene campo de rol Jefe; el formulario no tiene campo de estado | Conforme: los 6 pasos se ejecutaron sin error (0.9 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-UPD-010.png) |
| USR-DEL-001 | Desactivar un usuario activo desde la UI (desactivación lógica) | Happy | Happy Path | — | el sistema muestra confirmación de desactivación; el estado del usuario pasa a Inactivo en la UI; la fila del usuario se conserva en el listado; el usuario desactivado no puede iniciar sesión | Conforme: los 9 pasos se ejecutaron sin error (1.7 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-DEL-001.png) |
| USR-SEL-LIST-001 | Listado de usuarios visible con nombres, apellidos, correo y estado | Happy | Happy Path | — | el listado muestra los usuarios de prueba; cada fila muestra nombres, apellidos, correo y estado; no se expone contraseña, hash ni token | Conforme: los 6 pasos se ejecutaron sin error (0.7 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-SEL-LIST-001.png) |
| USR-SEL-DETAIL-001 | Detalle de un usuario existente desde la UI | Happy | Happy Path | — | el detalle muestra nombres, apellidos, correo, estado y rol; no se expone contraseña, hash ni token | Conforme: los 5 pasos se ejecutaron sin error (0.9 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/app-user/USR-SEL-DETAIL-001.png) |
| ASG-INS-001 | Asignar Personal con combinación válida (Pairwise + BVA) (#1) | Happy | Pairwise (EP+BVA) | motivo: explícito; estado_proyecto: Planificado; actor: Jefe; personal_previo: ninguno | la asignación se crea correctamente; el motivo se muestra "explícito"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-001.png) |
| ASG-INS-011 | Asignar Personal con combinación válida (Pairwise + BVA) (#2) | Happy | Pairwise (EP+BVA) | motivo: explícito; estado_proyecto: En ejecución; actor: Encargado; personal_previo: otro | la asignación se crea correctamente; el motivo se muestra "explícito"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-011.png) |
| ASG-INS-012 | Asignar Personal con combinación válida (Pairwise + BVA) (#3) | Happy | Pairwise (EP+BVA) | motivo: explícito; estado_proyecto: En pausa; actor: Jefe; personal_previo: otro | la asignación se crea correctamente; el motivo se muestra "explícito"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-012.png) |
| ASG-INS-002 | Asignar Personal con combinación válida (Pairwise + BVA) (#4) | Happy | Pairwise (EP+BVA) | motivo: vacío; estado_proyecto: Planificado; actor: Encargado; personal_previo: otro | la asignación se crea correctamente; el motivo se muestra "vacío"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-002.png) |
| ASG-INS-013 | Asignar Personal con combinación válida (Pairwise + BVA) (#5) | Happy | Pairwise (EP+BVA) | motivo: vacío; estado_proyecto: En ejecución; actor: Jefe; personal_previo: ninguno | la asignación se crea correctamente; el motivo se muestra "vacío"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-013.png) |
| ASG-INS-014 | Asignar Personal con combinación válida (Pairwise + BVA) (#6) | Happy | Pairwise (EP+BVA) | motivo: vacío; estado_proyecto: En pausa; actor: Encargado; personal_previo: ninguno | la asignación se crea correctamente; el motivo se muestra "vacío"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-014.png) |
| ASG-INS-008 | Asignar Personal con combinación válida (Pairwise + BVA) (#7) | Happy | Pairwise (EP+BVA) | motivo: espacios; estado_proyecto: Planificado; actor: Jefe; personal_previo: otro | la asignación se crea correctamente; el motivo se muestra "espacios"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-008.png) |
| ASG-INS-015 | Asignar Personal con combinación válida (Pairwise + BVA) (#8) | Happy | Pairwise (EP+BVA) | motivo: espacios; estado_proyecto: En ejecución; actor: Encargado; personal_previo: ninguno | la asignación se crea correctamente; el motivo se muestra "espacios"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-015.png) |
| ASG-INS-016 | Asignar Personal con combinación válida (Pairwise + BVA) (#9) | Happy | Pairwise (EP+BVA) | motivo: espacios; estado_proyecto: En pausa; actor: Encargado; personal_previo: otro | la asignación se crea correctamente; el motivo se muestra "espacios"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-016.png) |
| ASG-INS-003 | Asignar Personal con combinación válida (Pairwise + BVA) (#10) | Happy | Pairwise (EP+BVA) | motivo: 500; estado_proyecto: Planificado; actor: Encargado; personal_previo: ninguno | la asignación se crea correctamente; el motivo se muestra "500"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-003.png) |
| ASG-INS-017 | Asignar Personal con combinación válida (Pairwise + BVA) (#11) | Happy | Pairwise (EP+BVA) | motivo: 500; estado_proyecto: En ejecución; actor: Jefe; personal_previo: otro | la asignación se crea correctamente; el motivo se muestra "500"; la tarea conserva el Personal previo "otro" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-017.png) |
| ASG-INS-018 | Asignar Personal con combinación válida (Pairwise + BVA) (#12) | Happy | Pairwise (EP+BVA) | motivo: 500; estado_proyecto: En pausa; actor: Jefe; personal_previo: ninguno | la asignación se crea correctamente; el motivo se muestra "500"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.3 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-018.png) |
| ASG-INS-009 | Asignar Personal con combinación válida (Pairwise + BVA) (#13) | Happy | BVA | motivo: 1; estado_proyecto: En ejecución; actor: Jefe; personal_previo: ninguno | la asignación se crea correctamente; el motivo se muestra "1"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-009.png) |
| ASG-INS-010 | Asignar Personal con combinación válida (Pairwise + BVA) (#14) | Happy | BVA | motivo: 499; estado_proyecto: En ejecución; actor: Jefe; personal_previo: ninguno | la asignación se crea correctamente; el motivo se muestra "499"; la tarea conserva el Personal previo "ninguno" junto al nuevo asignado | Conforme: los 6 pasos se ejecutaron sin error (1.4 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-010.png) |
| ASG-INS-004 | Motivo de 501 caracteres es rechazado (BVA máximo + 1) | Unhappy | BVA | valores en pasos: 501 | la asignación es rechazada con error de longitud máxima; no se crea ninguna asignación | Conforme: los 5 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-004.png) |
| ASG-INS-007 | Personal sin autorización no puede asignar | Unhappy | EP | — | el botón de asignar no está visible; no se puede abrir el diálogo de asignación | Conforme: los 5 pasos se ejecutaron sin error (0.7 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-INS-007.png) |
| ASG-UPD-001 | Actualizar el motivo con un valor válido (EP + BVA) (#1) | Happy | EP | motivo_previo: Motivo original; motivo_nuevo: Motivo actualizado | el motivo se actualiza con "Motivo actualizado"; la identidad y auditoría de la asignación se conservan | Conforme: los 7 pasos se ejecutaron sin error (1.5 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-UPD-001.png) |
| ASG-UPD-006 | Actualizar el motivo con un valor válido (EP + BVA) (#2) | Happy | BVA | motivo_previo: Motivo vigente; motivo_nuevo: 1 | el motivo se actualiza con "1"; la identidad y auditoría de la asignación se conservan | Conforme: los 7 pasos se ejecutaron sin error (1.4 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-UPD-006.png) |
| ASG-UPD-007 | Actualizar el motivo con un valor válido (EP + BVA) (#3) | Happy | BVA | motivo_previo: Motivo vigente; motivo_nuevo: 499 | el motivo se actualiza con "499"; la identidad y auditoría de la asignación se conservan | Conforme: los 7 pasos se ejecutaron sin error (1.4 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-UPD-007.png) |
| ASG-UPD-003 | Actualizar el motivo con un valor válido (EP + BVA) (#4) | Happy | BVA | motivo_previo: Motivo vigente; motivo_nuevo: 500 | el motivo se actualiza con "500"; la identidad y auditoría de la asignación se conservan | Conforme: los 7 pasos se ejecutaron sin error (1.4 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-UPD-003.png) |
| ASG-UPD-002 | Motivo vacío o en blanco se normaliza al valor predeterminado al actualizar (#1) | Happy | EP | motivo_nuevo: vacío | el motivo se muestra como "Asignación de Personal"; la identidad y auditoría de la asignación se conservan | Conforme: los 7 pasos se ejecutaron sin error (1.4 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-UPD-002.png) |
| ASG-UPD-005 | Motivo vacío o en blanco se normaliza al valor predeterminado al actualizar (#2) | Happy | EP | motivo_nuevo: espacios | el motivo se muestra como "Asignación de Personal"; la identidad y auditoría de la asignación se conservan | Conforme: los 7 pasos se ejecutaron sin error (1.4 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-UPD-005.png) |
| ASG-UPD-004 | Motivo de 501 caracteres es rechazado y se conserva el previo (BVA máximo + 1) | Unhappy | BVA | valores en pasos: Motivo vigente; Trabajador Uno; 501; Motivo vigente | la actualización es rechazada con error de longitud máxima; el motivo se conserva como "Motivo vigente"; la identidad y auditoría de la asignación se conservan | Conforme: los 8 pasos se ejecutaron sin error (1.4 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-UPD-004.png) |
| ASG-DEL-001 | Revocar una asignación existente desde la UI | Happy | Happy Path | valores en pasos: Trabajador Uno | la asignación desaparece del listado; el sistema confirma la revocación; la asignación no reaparece tras recargar el diálogo | Conforme: los 8 pasos se ejecutaron sin error (1.7 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-DEL-001.png) |
| ASG-SEL-LIST-001 | Visualizar listado de asignaciones de una tarea | Happy | Happy Path | — | el listado muestra el trabajador asignado; cada fila muestra trabajador, motivo y datos de auditoría | Conforme: los 5 pasos se ejecutaron sin error (1.1 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-SEL-LIST-001.png) |
| ASG-SEL-DETAIL-001 | Abrir detalle individual de una asignación existente | Happy | Happy Path | valores en pasos: Trabajador Uno | el detalle muestra trabajador, tarea, motivo y auditoría; el motivo coincide con el asignado | Conforme: los 6 pasos se ejecutaron sin error (1.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/task-assignment/ASG-SEL-DETAIL-001.png) |
| SMOKE-01 | La página de login se carga y muestra el formulario de ingreso | Happy | Happy Path | — | el formulario de inicio de sesión está visible; el botón de ingreso está habilitado | Conforme: los 3 pasos se ejecutaron sin error (0.2 s). | PASS | 07/12/2026 08:23-08:25 (-04:00) | `db597f3` | [captura](../evidencias/smoke/SMOKE-01.png) |

Tabla 9. Resultado real por escenario BDD (fuente: `datos.json` / `resultados.json`).

### 7.3 Casos no ejecutados desde UI

| Código (plan) | Descripción | Estado | Motivo | Cobertura alternativa (no UI) |
|---|---|---|---|---|
| ASG-INS-005 | Asignar trabajador inactivo | NO EJECUTADO | El `<select>` del diálogo no ofrece trabajadores inactivos; no es seleccionable desde UI. | Regla de negocio cubierta por pruebas backend (`AssignmentPolicy`) / regresión backend. |
| ASG-INS-006 | Asignar trabajador ya asignado (duplicado) | NO EJECUTADO | El trabajador ya asignado desaparece del `<select>`; no es seleccionable desde UI. | Clave compuesta/validación de negocio cubierta por pruebas backend. |
| BVA máx+1 correo 255 | Correo de 255 caracteres | NO EJECUTADO | `maxlength` del input impide ingresar/enviar el valor por UI. | Validación backend (`@Size`/reglas de dominio). |
| BVA máx+1 nombres 101 | Nombres/apellidos de 101 caracteres | NO EJECUTADO | `maxlength` del input impide ingresar/enviar el valor por UI. | Validación backend (`@Size`/reglas de dominio). |

Tabla 10. Casos no ejecutados desde la UI. Se mantienen como NO EJECUTADO (no se convierten en PASS por tener cobertura API/backend).

### 7.4 Correcciones de intermitencias (07/12/2026)

Las correcciones siguientes fueron aplicadas en el commit `db597f3` y verificadas por la corrida oficial 57/57 PASS y la repetición 125/125 PASS. Se documentan como mejora ya realizada, no como defecto vigente:

| ID | Causa observada | Corrección aplicada (commit `db597f3`) | Evidencia de verificación |
|---|---|---|---|
| PW-08 (login/carrera) | Tras “Salir”, peticiones en vuelo podían provocar recarga en `/login` y borrar datos tecleados; el login fallaba de forma intermitente. | `LoginPage.login` reintenta/valida envío y `logout` espera estado de red adecuado (según reporte técnico). | 57/57 PASS; repetición 125/125 PASS. |
| PW-08 (cuerpo HTTP) | Lectura tardía del cuerpo de respuesta POST podía fallar después de navegación. | La respuesta se lee al llegar; si falta, se consulta usuario por API (según reporte técnico). | Corrida oficial sin fallos. |
| PW-08b (`assignedAt`) | Diferencia de precisión `Instant` (nanosegundos) vs PostgreSQL (microsegundos) podía romper comparación de auditoría. | Se toma valor persistido (GET) para comparación; no se modificó backend. | ASG-UPD estable en corrida oficial y repetición. |
| PW-04 | El paso “no se crea ningún usuario adicional” no comprobaba realmente el conteo antes/después. | Se agregó verificación real de conteo de usuarios antes/después. | Escenarios USR-INS inválidos PASS con aserción efectiva. |
| PW-01 / PP-OBS-1/3 | Pairwise `task_assignment` INSERT usaba un solo factor variable; proceso principal no aprovechaba datos de `Ejemplos`. | Pairwise ASG-INS rediseñado a 4 factores (44/44 pares); PP usa valores de `Ejemplos` con sufijo único. | `verificacion-pares_2026-12-07.txt`; PP-01..03 PASS. |

Tabla 11. Correcciones verificadas en `db597f3`.

### 7.5 Regresión backend y frontend (05/12/2026, no BDD UI)

- **Tipo:** regresión local (no corrida BDD UI).
- **Fecha:** 05/12/2026 22:05:01–22:05:44 (-04:00) backend; 22:04:56–22:05:04 (-04:00) Vitest.
- **Commit:** `8ceee4b47b5dcd43960a68e801c8725879d99193` (`8ceee4b`), mismo código de producto que `db597f3` (diff de `backend/` y `frontend/src` vacío).
- **No se suman** a los 57 escenarios BDD ni a los 82 tests Playwright del 07/12.

| Suite | Comando | Resultado | Evidencia |
|---|---|---|---|
| Backend (JUnit + integración API/BD + Cucumber JVM) | `mvn -B clean verify` | 412 tests, 0 fallos, 0 errores, 0 omitidos; Cucumber 19/19; JaCoCo check: OK; BUILD SUCCESS | `evidencias/ejecucion/backend-mvn-verify_2026-12-05.log` |
| Frontend (Vitest + coverage) | `npx ng test --watch=false --coverage` | 24 archivos, 377 tests PASS | `evidencias/ejecucion/vitest-coverage_2026-12-05.log` |

Tabla 12. Regresión backend/frontend (fuente: logs y reporte de integración).

**Cobertura (05/12/2026, commit `8ceee4b`, mismo código de producto):**

| Herramienta | Métrica | Cubierto / Total | % | Umbral | Estado |
|---|---|---:|---:|---:|---|
| JaCoCo | LINE | 2820 / 2964 | 95.14 % | ≥ 85 % | Cumple |
| JaCoCo | BRANCH | 642 / 753 | 85.26 % | ≥ 85 % | Cumple |
| Vitest (v8) | Statements | 3979 / 4274 | 93.09 % | ≥ 85 % | Cumple |
| Vitest (v8) | Branches | 1207 / 1356 | 89.01 % | ≥ 85 % | Cumple |
| Vitest (v8) | Functions | 598 / 683 | 87.55 % | ≥ 85 % | Cumple |
| Vitest (v8) | Lines | 3090 / 3275 | 94.35 % | ≥ 85 % | Cumple |

Tabla 13. Cobertura JaCoCo/Vitest (fuente: `datos.json`, `jacoco.csv`, `vitest/coverage-final.json`, capturas COV-01/COV-02).

![Cobertura JaCoCo (COV-01)](../evidencias/cobertura/COV-01_jacoco_index.png)

Figura 17. Reporte JaCoCo (COV-01).

![Cobertura Vitest (COV-02)](../evidencias/cobertura/COV-02_vitest_index.png)

Figura 18. Reporte Vitest coverage-v8 (COV-02).

No se adjunta una simulación gráfica de cobertura: las figuras provienen de reportes originales. La cobertura mide código ejercitado por pruebas unitarias/integración; no se equipara con el número de escenarios BDD UI.

## 8. Conclusiones y lecciones aprendidas

1. **Trazabilidad verificable.** La consolidación de `datos.json`, features, steps y evidencias permitió reconstruir el informe con trazabilidad caso → Feature → Step Definition → Page/Component → captura/resultado. La principal lección es que la evidencia debe generarse y nombrarse de forma sistemática durante la ejecución, no reconstruirse al final.

2. **BDD + POM como contrato técnico.** Gherkin en español hizo legible el comportamiento esperado para el equipo, mientras POM concentró locators y acciones en páginas/componentes reutilizables. Esto redujo duplicación y facilitó corregir fallos de automatización sin cambiar reglas de negocio. También dejó visible una deuda menor: algunas aserciones todavía usan locators directos en Steps (registrado en el análisis de alineación) y conviene encapsularlas para mantener la disciplina POM completa.

3. **Pairwise útil, pero solo cuando el modelo es real.** En `app_user` INSERT/UPDATE y en `task_assignment` INSERT se pudo demostrar cobertura 100 % de pares sobre modelos con factores independientes. En `task_assignment` UPDATE no fue metodológicamente correcto forzar Pairwise porque solo existe una dimensión editable (`reason`); allí la decisión válida fue EP/BVA completo. La lección es que la técnica debe justificarse por el modelo de datos, no por cumplir una etiqueta.

4. **Límites de la UI no equivalen a ausencia de regla.** Los casos no ejecutables desde UI (trabajador inactivo, duplicado y BVA máximo+1 bloqueado por `maxlength`) se mantuvieron como NO EJECUTADO. Esto evita inflar resultados y obliga a distinguir validación de interfaz, regla de backend y evidencia realmente observada.

5. **Flakiness y robustez.** Las intermitencias detectadas no se debieron a la regla de negocio sino a sincronización/lectura de datos en la automatización (login tras logout, lectura de cuerpo HTTP, precisión temporal). La corrección y la repetición 125/125 PASS mostraron que la estabilidad debe demostrarse con repeticiones y evidencia, no solo con una corrida aislada.

6. **Separación de fuentes de verdad.** La corrida UI oficial (07/12, `db597f3`) y la regresión backend/frontend (05/12, `8ceee4b`) son válidas pero corresponden a momentos y alcances distintos. Mantener SHAs, fechas y comandos explícitos evita conclusiones erróneas, especialmente al documentar cobertura y CI.

**Recomendaciones futuras (no ejecutadas en esta etapa):** verificar un run real de GitHub Actions para el commit/merge relevante y registrar su URL/ID; encapsular los locators directos restantes en Page Objects; mantener la verificación mecánica de Pairwise en CI; y completar los datos administrativos pendientes antes de la entrega final.

## 9. Anexos

### 9.1 Enlaces y artefactos

- Repositorio: https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1
- Rama: `Refactor-E2` (https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1/tree/Refactor-E2)
- Commits de referencia: `db597f31bda20736ec58eeb92690126c33a18abf` (corrida UI oficial), `8ceee4b47b5dcd43960a68e801c8725879d99193` (regresión backend/frontend, mismo código de producto), `135c4a03a43ab4c4f712d1d8468925f712ad6e8e` (documentación posterior).
- Índice de evidencias: [evidencias/README.md](../evidencias/README.md)
- Reporte técnico de integración/regresión/CI: [REPORTE_INTEGRACION_REGRESION_CI.md](../REPORTE_INTEGRACION_REGRESION_CI.md)
- Análisis de alineación con rúbrica: [ANALISIS_ALINEACION_RUBRICA.md](../ANALISIS_ALINEACION_RUBRICA.md)
- Decisiones Pairwise/EP/BVA: [DECISIONES_PAIRWISE_EP_BVA.md](../DECISIONES_PAIRWISE_EP_BVA.md)
- Arquitectura BDD/POM: [ARQUITECTURA_BDD_POM.md](../ARQUITECTURA_BDD_POM.md)
- Guía de verificación/comandos: [GUIA_VERIFICACION_Y_COMANDOS.md](../GUIA_VERIFICACION_Y_COMANDOS.md)
- Features: [proceso-principal.feature](../../../frontend/e2e/features/proceso-principal.feature), [app-user-crud.feature](../../../frontend/e2e/features/app-user-crud.feature), [task-assignment-crud.feature](../../../frontend/e2e/features/task-assignment-crud.feature), [smoke.feature](../../../frontend/e2e/features/smoke/smoke.feature)
- Step Definitions: [main-process.steps.ts](../../../frontend/e2e/steps/main-process.steps.ts), [app-user.steps.ts](../../../frontend/e2e/steps/app-user.steps.ts), [task-assignment.steps.ts](../../../frontend/e2e/steps/task-assignment.steps.ts), [smoke.steps.ts](../../../frontend/e2e/steps/smoke.steps.ts)
- POM Pages: [pages/](../../../frontend/e2e/pages/)
- POM Components: [components/](../../../frontend/e2e/components/)
- Fixtures/Support/Data: [fixtures/](../../../frontend/e2e/fixtures/), [support/](../../../frontend/e2e/support/), [data/](../../../frontend/e2e/data/)
- Matrices/resultados Pairwise: [verificacion-pares_2026-12-07.txt](../evidencias/pairwise/verificacion-pares_2026-12-07.txt), [verificar_pares.py](../evidencias/pairwise/verificar_pares.py)
- Resultados Playwright: [resultados.json](../evidencias/playwright/resultados.json), [report-html/index.html](../evidencias/playwright/report-html/index.html)
- Logs: [playwright-bdd-e2e_2026-12-07_0823.log](../evidencias/ejecucion/playwright-bdd-e2e_2026-12-07_0823.log), [playwright-repeticion-x5_2026-12-07_0823.log](../evidencias/ejecucion/playwright-repeticion-x5_2026-12-07_0823.log), [backend-mvn-verify_2026-12-05.log](../evidencias/ejecucion/backend-mvn-verify_2026-12-05.log), [vitest-coverage_2026-12-05.log](../evidencias/ejecucion/vitest-coverage_2026-12-05.log)
- Cobertura: [jacoco/index.html](../evidencias/cobertura/jacoco/index.html), [vitest/index.html](../evidencias/cobertura/vitest/index.html)
- Workflow CI: [ec4-quality.yml](../../../.github/workflows/ec4-quality.yml)

### 9.2 Datos pendientes de completar antes de entregar

| Dato pendiente | Razón | Confirmación requerida |
|---|---|---|
| [COMPLETAR NOMBRES DE LOS INTEGRANTES] | Los nombres reales de los integrantes no aparecen en las fuentes auditadas del repositorio (`datos.json`, logs, evidencias, git authors no fueron tomados como rol académico). | El equipo debe confirmar nombres completos y orden para la portada/caratula externa y, si se desea, para metadatos del documento. |
| [COMPLETAR SEDE/FACULTAD/CARRERA SI APLICA] | La consigna PDF no pudo extraerse automáticamente en este entorno (no hay lector PDF instalado). | Confirmar datos institucionales de portada en la caratula que se añadirá manualmente. |
| [VERIFICAR RUN REAL DE GITHUB ACTIONS] | No hay evidencia de run real de Actions para `db597f3`/commit relevante en el repositorio local ni acceso verificado al run. `gh` no está disponible. | Tras hacer push/ejecutar workflow, registrar URL/ID del run, fecha, SHA y conclusión de jobs. |
| [VERIFICAR ESTADO REMOTO DEL COMMIT 135c4a0] | Existe localmente como commit de documentación posterior; no se comprobó su presencia en remoto por falta de consulta remota autenticada. | Confirmar con `git ls-remote`/GitHub que el commit esté publicado antes de entregar. |
| Capturas de casos NO EJECUTADOS (ASG-INS-005/006 y BVA maxlength) | Los casos no son ejecutables desde UI por restricción de interfaz; no corresponde inventar captura PASS. | Aceptar como NO EJECUTADO con justificación o aportar evidencia alternativa de backend si el docente lo exige. |

---

**Control de integridad (generado desde fuentes auditadas):** 57 escenarios BDD (57 PASS, 0 FAIL, 0 BLOCKED, 0 NO EJECUTADO en la corrida), 25 E2E heredados PASS, 4 casos/restricciones NO EJECUTADOS documentados por límite de UI. Pairwise verificado: 30/30, 12/12, 44/44. Regresión: 412 backend + 19 Cucumber + 377 Vitest (05/12, `8ceee4b`, mismo código de producto). CI: PENDIENTE.
