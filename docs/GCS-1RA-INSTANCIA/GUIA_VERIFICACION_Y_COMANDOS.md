# Guía de verificación manual y de comandos — GCS 1ra Instancia

**Para qué sirve:** verificar por tu cuenta, criterio por criterio de la rúbrica, que todo funciona, y aprender qué hace cada comando y cada flag. En la defensa individual te pueden pedir que ejecutes algo y lo expliques.
**Cómo usarla:** sigue las secciones en orden y marca cada `[ ]` cuando lo compruebes. Si un resultado no coincide con el esperado, anótalo en la columna "Observado" de la §10. Tiempo estimado: 2 a 3 horas la primera vez.
**Estado de referencia:** corrida oficial del 07/12/2026 sobre el commit `db597f3` (ver `REPORTE_INTEGRACION_REGRESION_CI.md`): 57/57 BDD, 25/25 e2e, ASG-INS 44/44 pares.

> Todas las rutas son relativas a la raíz del repositorio. Los comandos de Playwright se ejecutan **dentro de `frontend/`**; los de Maven, **dentro de `backend/`**.

---

## 1. Mapa mental: qué pasa cuando ejecutas una prueba

```
e2e/features/*.feature          (Gherkin en español: QUÉ se prueba)
        │  npx bddgen           (traduce cada escenario/fila de Ejemplos a un test de Playwright)
        ▼
.features-gen/bdd/**.spec.js    (código generado: NO se edita a mano)
        │  npx playwright test  (ejecuta los tests en Chromium)
        ▼
e2e/steps/*.steps.ts            (Step Definitions: une cada frase Dado/Cuando/Entonces con código)
        │  usan fixtures (e2e/fixtures/test-fixtures.ts) que entregan los Page Objects
        ▼
e2e/pages/*.ts, e2e/components/*.ts   (POM: locators y acciones de cada pantalla)
        │
        ▼
Navegador → frontend Angular (4200) → backend Spring (8081) → PostgreSQL (5432)
```

Ideas clave para la defensa:
- **BDD**: el `.feature` describe el comportamiento en lenguaje de negocio; los Steps lo implementan.
- **POM**: los Steps **no** conocen selectores; piden acciones a las Pages (`assignmentDialogPage.fillReason(...)`). Si cambia la pantalla, se cambia la Page, no los Steps.
- **Esquema del escenario + Ejemplos**: un solo escenario con una tabla; cada fila es un caso. Los valores entran a los Steps por los `<placeholders>`.
- **Precondiciones por API, acción por UI**: los `Dado` crean datos con `request.post(...)` (rápido y estable); el `Cuando` y el `Entonces` usan la interfaz, que es lo que exige la rúbrica ("UI Based").

---

## 2. Levantar el entorno (y entender cada comando)

### 2.1 Base de datos: contenedor Docker `gcs-e2e-pg`

```bash
docker ps -a --filter name=gcs-e2e-pg          # ¿existe? ¿está "Up" o "Exited"?
docker start gcs-e2e-pg                        # lo arranca (conserva los datos)
docker exec gcs-e2e-pg pg_isready -U postgres  # "accepting connections" = listo
```

- `docker ps -a`: lista contenedores, también los detenidos (`-a`). `--filter name=` filtra por nombre.
- `docker exec <contenedor> <comando>`: ejecuta un comando **dentro** del contenedor. No necesitas instalar `psql` en tu máquina.
- La BD es `gestor_tareas_test`, el esquema `task_manager` y el usuario `gestor_tareas_owner`. El contenedor usa autenticación `trust`, así que no pide contraseña.
- ⚠ Si `docker start` falla con *port is already allocated*, otro PostgreSQL ocupa el puerto 5432 (en este equipo, el del sistema, que usa Metasploit): `sudo systemctl stop postgresql`.

- [ ] V-ENT-01: `pg_isready` responde *accepting connections*.

### 2.2 Backend (Spring Boot, puerto 8081)

```bash
cd backend
sdk use java 25.0.2-tem          # el proyecto exige JDK 25; el de defecto (17) falla
export SPRING_DATASOURCE_URL='jdbc:postgresql://localhost:5432/gestor_tareas_test?currentSchema=task_manager'
export SPRING_DATASOURCE_USERNAME=gestor_tareas_owner
export SPRING_DATASOURCE_PASSWORD=ownerpass
mvn spring-boot:run              # deja la terminal ocupada; usa otra para lo demás
```

- `sdk use` (SDKMAN): cambia la versión de Java **solo en esta terminal**.
- `export VAR=valor`: variable de entorno que Spring lee en `application.yml` (`${SPRING_DATASOURCE_URL}`).
- `mvn spring-boot:run`: compila y arranca la aplicación. Está lista cuando el log dice `Started ... in N seconds`.

Comprobación (en otra terminal):

```bash
curl -s -X POST http://localhost:8081/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"jefe@gestor.local","password":"Gestor2026!"}' | head -c 120; echo
```

- `curl -X POST`: hace una petición HTTP POST; `-H` añade una cabecera; `-d` envía el cuerpo JSON. La respuesta trae `token`, `expiresAt` y `user`.

- [ ] V-ENT-02: el login del Jefe devuelve JSON con `"token"`.

### 2.3 Frontend (Angular, puerto 4200)

```bash
cd frontend
nvm use 22.22.3      # Node 22; con el de defecto (20) falla
npm run start        # ng serve con proxy hacia 8081
```

- [ ] V-ENT-03: http://localhost:4200/login muestra el formulario.

### 2.4 Variables de entorno para Playwright (en la terminal donde ejecutes las pruebas)

```bash
cd frontend
nvm use 22.22.3
export E2E_SKIP_WEBSERVER=1                    # no intentes arrancar backend/frontend: ya están arriba
export E2E_CHIEF_EMAIL=jefe@gestor.local       # credenciales del Jefe semilla
export E2E_CHIEF_PASSWORD='Gestor2026!'
```

- Sin `E2E_SKIP_WEBSERVER`, `playwright.config.ts` (`webServer`) intenta lanzar `mvn` con el JDK por defecto y otras credenciales, y falla.
- Las comillas simples en `'Gestor2026!'` evitan que la shell interprete el `!`.

### 2.5 Errores que ya nos pasaron (y su causa)

| Síntoma | Causa | Solución |
|---|---|---|
| `password authentication failed for user "gestor_tareas_app"` | Backend apuntando al PostgreSQL del sistema, donde ese rol no existe | Detener el del sistema y usar `gcs-e2e-pg` (§2.1) |
| `Unable to determine Dialect without JDBC metadata` | Mismo problema: la conexión a la BD falló | Revisar las variables de §2.2 |
| `UnsupportedClassVersionError` / errores de compilación raros | JDK 17 en vez de 25 | `sdk use java 25.0.2-tem` |
| Playwright se queda esperando el `webServer` | Falta `E2E_SKIP_WEBSERVER=1` | §2.4 |
| El login del Jefe falla en todos los tests | La BD se vació (p. ej. `mvn verify` usa la misma BD) | Recrear la BD como en el job `e2e` de `.github/workflows/ec4-quality.yml` |

---

## 3. Comandos de Playwright y playwright-bdd que debes dominar

| Comando | Qué hace | Cuándo usarlo |
|---|---|---|
| `npx bddgen` | Lee `e2e/features` y genera `.features-gen/`. Falla si una frase no tiene Step Definition | Siempre, después de tocar un `.feature` |
| `npx bddgen export` | Lista todas las Step Definitions (97) | Para mostrar el catálogo de pasos |
| `npx bddgen export --unused-steps` | Lista las Step Definitions que ningún `.feature` usa (deben ser 0) | Para demostrar que no hay código muerto |
| `npx playwright test --project=bdd` | Ejecuta solo las pruebas BDD (57) | Corrida principal |
| `npx playwright test --project=e2e` | Ejecuta los specs Playwright clásicos (25) | Regresión complementaria |
| `--list --reporter=list` | Lista los tests sin ejecutarlos | Para ver qué se ejecutaría. ⚠ sin `--reporter=list` reescribe `frontend/playwright-report/` (histórico) |
| `--grep "<regex>"` (o `-g`) | Filtra por título; los tags (`@asg`, `@pairwise`…) forman parte del título | Ejecutar un criterio o un caso |
| `--grep-invert "<regex>"` | Excluye lo que coincida | P. ej. todo menos `@pairwise` |
| `--headed` | Muestra el navegador | Para **ver** la prueba en la defensa |
| `--ui` | Interfaz gráfica: elegir tests, ver cada paso, "time travel" | Explorar y explicar |
| `--debug` | Abre el inspector y pausa en cada acción | Depurar un paso |
| `--repeat-each=N` | Ejecuta cada test N veces | Demostrar que no hay intermitencia |
| `--workers=1` | Un solo proceso (ya es el valor del config) | Los datos son compartidos; en paralelo chocarían |
| `--reporter=list` / `line` / `html` | Formato de salida | `list` para leer, `html` para mostrar |
| `--output <carpeta>` | Dónde dejar capturas, trazas y `error-context.md` de los fallos | Para no ensuciar el repo |
| `npx playwright show-report <carpeta>` | Abre un reporte HTML | Ver resultados con capturas |
| `npx playwright show-trace <trace.zip>` | Abre una traza (DOM, red y consola de cada paso) | Analizar un fallo |

Reporte HTML **sin tocar el histórico versionado**:

```bash
PLAYWRIGHT_HTML_OUTPUT_DIR=/tmp/reporte-gcs PLAYWRIGHT_HTML_OPEN=never \
  npx playwright test --project=bdd --reporter=html --output /tmp/salida-gcs
npx playwright show-report /tmp/reporte-gcs
```

Cómo ejecutar **una sola fila** de un esquema: en Playwright cada fila se llama `Ejemplos: #N`. El espacio después del número evita que `#1` también coincida con `#10..#14`:

```bash
npx playwright test --project=bdd --reporter=list --grep "combinación válida.*#9 "   # ASG-INS-015
```

---

## 4. Verificación por criterio de la rúbrica

En cada caso: ejecuta el comando, compara con lo esperado y abre los archivos indicados para entender **por qué** pasa.

### 4.1 Infraestructura (smoke)

```bash
npx bddgen && npx playwright test --project=bdd --reporter=list --grep "Smoke"
```
- [ ] V-SMK-01: 1 passed. Archivo: `e2e/features/smoke/smoke.feature`.

### 4.2 R2 — Estructura POM (10 pts)

```bash
find e2e -type f | sort                 # árbol: features, steps, pages, components, fixtures, support, data
npx bddgen export --unused-steps        # debe decir "Unused steps (0)"
npx bddgen export | grep -c "^\* "      # 97 Step Definitions
```
- [ ] V-POM-01: hay carpetas separadas para features, steps, pages y components.
- [ ] V-POM-02: 0 Step Definitions sin uso.
- [ ] V-POM-03 (ejercicio): sigue un paso de punta a punta. Abre `e2e/features/task-assignment-crud.feature`, busca «asigno al trabajador disponible con motivo», encuéntralo en `e2e/steps/task-assignment.steps.ts` (`grep -n "asigno al trabajador disponible" e2e/steps/*.ts`) y luego el método `fillReason` en `e2e/pages/AssignmentDialogPage.ts`. Debes poder explicar qué hace cada capa.
- [ ] V-POM-04: en `e2e/fixtures/test-fixtures.ts`, ¿cómo llega `assignmentDialogPage` al Step? (fixture de Playwright extendida con `test.extend`).

### 4.3 R3 — Proceso principal con 3 entradas Happy Path (20 pts)

```bash
npx playwright test --project=bdd --reporter=list --grep "@proceso_principal" --headed
```
- [ ] V-PP-01: 3 passed (PP-01, PP-02, PP-03).
- [ ] V-PP-02: mientras corre con `--headed`, comprueba que se escriben los datos de la tabla (`e2e/features/proceso-principal.feature`): presupuesto 1000.00 / 25000.50 / 150000.00 y prioridad Alta / Media / Baja.
- [ ] V-PP-03: confirma en la BD que los datos se guardaron:

```bash
docker exec gcs-e2e-pg psql -U postgres -d gestor_tareas_test -c \
 "select name, budget_bob, estimated_duration_minutes from task_manager.project
  where name ~ '^Proyecto [ABC] ' order by project_id desc limit 3;"
```
Esperado: `Proyecto C <sufijo>` con 150000.00 y 43200 min (90 días × 480 min por jornada), `B` con 25000.50 y 14400, `A` con 1000.00 y 2400. Si el nombre de una columna no coincide, consulta la tabla con `\d task_manager.project`.

- [ ] V-PP-04 (para explicar): ¿por qué se añade un sufijo al nombre? Para poder re-ejecutar sin chocar con proyectos de corridas anteriores (`withSuffix` en `e2e/data/process/process-data.ts`).

### 4.4 R4 — INSERT/UPDATE con Pairwise + EP + BVA (30 pts)

**a) Cobertura de pares, con el script del repo (desde la raíz):**

```bash
python3 -I docs/GCS-1RA-INSTANCIA/evidencias/pairwise/verificar_pares.py frontend/e2e/features
```
- [ ] V-PW-01: USR-INS 30/30, USR-UPD 12/12, ASG-INS **44/44**, todos al 100 %.
- `-I` (modo aislado) evita que Python cargue módulos de la carpeta actual.

**Cálculo a mano (te lo pueden pedir):** pares requeridos = suma, para cada par de factores, del producto de sus niveles. En ASG-INS: motivo 4, estado 3, actor 2, previo 2 →
4·3 + 4·2 + 4·2 + 3·2 + 3·2 + 2·2 = 12 + 8 + 8 + 6 + 6 + 4 = **44**. El mínimo de casos es el producto de los dos factores más grandes (4·3 = 12), y la matriz tiene **12**: es óptima. Con el producto cartesiano serían 4·3·2·2 = 48 casos.

- [ ] V-PW-02 (ejercicio): copia el `.feature` a una carpeta temporal, borra una fila del bloque `@pairwise` de ASG-INS y ejecuta el script sobre esa copia. Debe aparecer en "Pares faltantes" el par que solo cubría esa fila. **No modifiques el original.**

```bash
mkdir -p /tmp/pw && cp frontend/e2e/features/*.feature /tmp/pw/
# edita /tmp/pw/task-assignment-crud.feature y borra, p. ej., la fila de ASG-INS-016
python3 -I docs/GCS-1RA-INSTANCIA/evidencias/pairwise/verificar_pares.py /tmp/pw
```

**b) `app_user` (27 casos):**

```bash
cd frontend
npx playwright test --project=bdd --reporter=list --grep "@app_user"
npx playwright test --project=bdd --reporter=list --grep "@app_user.*@bva|@bva.*@app_user"
```
- [ ] V-USR-01: 27 passed.
- [ ] V-USR-02: identifica en `e2e/features/app-user-crud.feature` un ejemplo de cada técnica: **Pairwise** (USR-INS-001..007), **EP** (correo con formato inválido, correo duplicado), **BVA** (contraseña de 7 caracteres = mínimo − 1; 73 bytes = máximo bcrypt de 72 + 1).
- [ ] V-USR-03: en `e2e/steps/app-user.steps.ts`, el paso «no se crea ningún usuario adicional» compara el total de usuarios **antes y después** (PW-04 corregido). Explica por qué el anterior no verificaba nada.

**c) `task_assignment` (26 casos):**

```bash
npx playwright test --project=bdd --reporter=list --grep "@asg"
npx playwright test --project=bdd --reporter=list --grep "@ASG-INS-001" --headed
```
- [ ] V-ASG-01: 26 passed.
- [ ] V-ASG-02: con `--headed`, observa que en unas filas inicia sesión el Jefe y en otras un Encargado (correo `enc-…`), y que en las filas con Personal previo «otro» la lista final tiene **2** asignados.
- [ ] V-ASG-03: confirma en la BD quién asignó a quién (el actor queda en `assigned_by_user_id`) y el motivo normalizado:

```bash
docker exec gcs-e2e-pg psql -U postgres -d gestor_tareas_test -c \
 "select a.task_id, w.email as trabajador, b.email as asignado_por, left(a.reason,30) as motivo, length(a.reason) as largo
  from task_manager.task_assignment a
  join task_manager.app_user w on w.user_id = a.worker_user_id
  join task_manager.app_user b on b.user_id = a.assigned_by_user_id
  order by a.assigned_at desc limit 20;"
```
Ejecútalo justo después de V-ASG-02, para que las últimas filas sean las de ASG-INS. Esperado: motivos «Asignación de Personal» en las filas vacío/espacios, largo 500 en las de 500, y `asignado_por` igual a `jefe@gestor.local` o a un `enc-…@…` según la fila.

- [ ] V-ASG-04: explica por qué ASG-INS-005 (trabajador inactivo) y 006 (duplicado) son **NO EJECUTADO (restricción UI)**: el `<select>` no los ofrece. Lo cubren las pruebas de backend (`AssignmentPolicy`).
- [ ] V-ASG-05: explica por qué UPDATE no tiene Pairwise: solo `reason` es editable (una dimensión). `DECISIONES_PAIRWISE_EP_BVA.md` §3.

### 4.5 R5 — DELETE y SELECT solo Happy Path (6 pts)

```bash
npx playwright test --project=bdd --reporter=list --grep "@delete|@select"
```
- [ ] V-DS-01: 6 passed (USR-DEL, USR-SEL-LIST, USR-SEL-DETAIL, ASG-DEL, ASG-SEL-LIST, ASG-SEL-DETAIL).
- [ ] V-DS-02: en `app_user` el DELETE es **lógico** (desactivar, `is_active = false`). Compruébalo:

```bash
docker exec gcs-e2e-pg psql -U postgres -d gestor_tareas_test -c \
 "select email, is_active from task_manager.app_user where is_active = false order by updated_at desc limit 5;"
```

### 4.6 Suite completa y estabilidad

```bash
npx bddgen && npx playwright test --project=bdd --reporter=list          # 57 passed
npx playwright test --project=e2e --reporter=list                        # 25 passed
npx playwright test --project=bdd --reporter=line --repeat-each=5 \
  --grep "USR-INS-001|USR-INS-006|ASG-UPD-001|ASG-INS-001"               # 125 passed
```
- [ ] V-SUI-01: 57/57 BDD.
- [ ] V-SUI-02: 25/25 e2e.
- [ ] V-SUI-03: 125/125 en la repetición. Son los casos que antes eran intermitentes (PW-08 y PW-08b); con 5 repeticiones se demuestra que ya no lo son.

### 4.7 Pruebas unitarias y de backend (opcional, refuerzan la defensa)

```bash
cd backend && sdk use java 25.0.2-tem && mvn -B verify      # 412 tests + Cucumber 19/19 + JaCoCo
cd frontend && npx ng test --watch=false --coverage         # 377 tests Vitest
```
⚠ Las pruebas de integración de `mvn verify` usan la BD configurada y pueden vaciar `app_user`. Ejecútalo **después** de las pruebas UI, o recrea la BD antes de volver a correr Playwright (§2.5).

---

## 5. Verificación manual en el navegador (sin Playwright)

Sirve para entender qué automatiza cada caso. Usuarios semilla (todos con `Gestor2026!`): `jefe@gestor.local` (Jefe), `encargado1@gestor.local` (Encargado), `personal@gestor.local` (Personal), `inactivo@gestor.local` (inactivo).

| ID | Pasos | Esperado | Caso automatizado | OK |
|---|---|---|---|---|
| M-01 | Jefe → Proyectos → «+ Nuevo proyecto»: nombre, presupuesto 1000, 5 días, encargado `encargado1` → Crear | Aparece la tarjeta del proyecto | PP-01 | [ ] |
| M-02 | En el proyecto: «Ver tareas» → panel WBS → crear etapa, actividad, tarea y subtarea → recargar (F5) | La jerarquía sigue ahí | PP-01..03 (persistencia) | [ ] |
| M-03 | En la tarjeta de la tarea → «Asignar» → elegir trabajador, motivo vacío → Asignar | El motivo mostrado es «Asignación de Personal» | ASG-INS-002 | [ ] |
| M-04 | Igual, con motivo de 500 caracteres | Se crea y se muestra el motivo completo | ASG-INS-003 | [ ] |
| M-05 | Intentar 501 caracteres | El input no deja escribir más de 500 (`maxlength`). El test quita ese atributo para obligar al backend a rechazarlo (`fillReason`). Pruébalo en DevTools: borra `maxlength` del `<input id="assignment-reason">` y envía | ASG-INS-004 | [ ] |
| M-06 | Salir; entrar como `encargado1` → en un proyecto suyo → «Asignar» | Puede asignar (rama Encargado del Pairwise) | ASG-INS-011, 014… | [ ] |
| M-07 | Salir; entrar como `personal` | No ve «Asignar» | ASG-INS-007 | [ ] |
| M-08 | Jefe: «Cambiar estado» de un proyecto a En ejecución y luego a En pausa → «Asignar» | Se puede asignar en ambos estados | factor estado_proyecto | [ ] |
| M-09 | Jefe: Usuarios → nuevo usuario con contraseña de 7 caracteres | Error de longitud mínima | USR-INS-013 | [ ] |
| M-10 | Jefe: desactivar un usuario sin asignaciones → «Salir» → entrar con él | Queda inactivo y no puede iniciar sesión | USR-DEL-001 (desactivación lógica) y el spec e2e «usuario desactivado no puede iniciar sesión» | [ ] |

---

## 6. Depurar un fallo (por si en la defensa algo falla)

1. Lee el error en la consola: dice el paso, el archivo y la línea (`e2e/steps/...:NNN`).
2. Abre lo que Playwright guardó en `--output`: `test-failed-1.png` (captura) y `error-context.md` (árbol de accesibilidad de la página en el momento del fallo).
3. Si hay traza: `npx playwright show-trace <carpeta>/trace.zip` (pasos, DOM, red y consola).
4. Repite solo ese caso con `--headed` o `--debug`.
5. ¿Es intermitente? `--repeat-each=5`. Si a veces pasa y a veces no, suele ser una **carrera** (esperar algo que todavía no está). Se corrige con aserciones web-first (`await expect(locator).toBeVisible()`), no con `waitForTimeout`.

Ejemplo real de esta etapa (PW-08b): `assignedAt` difería en 1 ms porque el backend respondía con nanosegundos y PostgreSQL guarda microsegundos. Se diagnosticó leyendo el `Expected / Received` del error.

---

## 7. Conceptos que debes saber explicar con ejemplos del proyecto

| Concepto | Explicación corta | Ejemplo en el repo |
|---|---|---|
| EP (particiones de equivalencia) | Dividir las entradas en clases que se comportan igual y probar un representante de cada una | Correo válido / formato inválido / duplicado (USR-INS-008, 009) |
| BVA (valores límite) | Probar en el límite, justo antes y justo después | Motivo 499 / 500 / 501 (ASG-INS-010, 003, 004); contraseña 7 / 8 |
| Pairwise (2-way) | Cubrir cada par de valores de cada par de factores al menos una vez, con muchas menos filas que el producto cartesiano | ASG-INS: 12 filas en vez de 48, 44/44 pares |
| Restricción (par imposible) | Combinación que la UI o el negocio no permiten; no se fuerza en la matriz | Trabajador inactivo: no aparece en el `<select>` |
| Happy Path | Flujo principal con datos válidos | Proceso principal PP-01..03; DELETE/SELECT |
| Gherkin / BDD | Escenarios en lenguaje natural (`Dado/Cuando/Entonces`) ejecutables | `e2e/features/*.feature` (`# language: es`) |
| POM | Una clase por pantalla con sus locators y acciones | `e2e/pages/AssignmentDialogPage.ts` |
| Fixture | Objeto que Playwright inyecta en cada test | `loginPage`, `assignmentDialogPage`, `request` |
| Locator por rol | `getByRole('button', { name: 'Asignar' })`: robusto y accesible | Todas las Pages |
| Intermitencia (flaky) | Test que a veces pasa y a veces falla sin cambios de código | USR-INS-001/006 antes del 07/12 |

---

## 8. Ejercicios de "predice y comprueba" (práctica para la defensa)

Hazlos en una rama o copia y **deshaz los cambios** al terminar (`git restore <archivo>`):

1. En `proceso-principal.feature`, cambia la prioridad de PP-02 a `Urgente` → `npx bddgen && npx playwright test --project=bdd --grep "@proceso_principal"`. **Predicción:** falla `selectOption` porque «Urgente» no es una opción del `<select>` (solo Alta/Media/Baja).
2. Cambia en un `.feature` la frase «asigno al trabajador disponible» por «asigno al trabajador libre» y ejecuta `npx bddgen`. **Predicción:** bddgen falla porque esa frase no tiene Step Definition, y sugiere el código del step que falta.
3. Ejecuta `npx playwright test --project=bdd --list --reporter=list --grep "@pairwise"` y cuenta los casos. **Predicción:** 7 (USR-INS) + 4 (USR-UPD) + 12 (ASG-INS) = 23.
4. Ejecuta el verificador de pares sobre la copia de §4.4 sin una fila y explica qué par falta y por qué.

---

## 9. Apagar todo

```bash
# Ctrl+C en las terminales de backend y frontend
docker stop gcs-e2e-pg
```

---

## 10. Registro de tu verificación

| ID | Fecha | Resultado (OK / falla) | Observado |
|---|---|---|---|
| V-ENT-01..03 | | | |
| V-SMK-01 | | | |
| V-POM-01..04 | | | |
| V-PP-01..04 | | | |
| V-PW-01..02 | | | |
| V-USR-01..03 | | | |
| V-ASG-01..05 | | | |
| V-DS-01..02 | | | |
| V-SUI-01..03 | | | |
| M-01..10 | | | |
