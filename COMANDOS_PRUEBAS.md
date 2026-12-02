# Comandos de Pruebas — Hard Coders SCRUM Gestor de Tareas Personales Release 1

Comandos para ejecutar **todas** las pruebas y, por separado, **cada escenario Cucumber (EC4) individualmente**.

---

## 0. Índice

1. [Requisitos previos](#1-requisitos-previos)
2. [Variables de entorno](#2-variables-de-entorno)
3. [Base de datos PostgreSQL](#3-base-de-datos-postgresql)
4. [Backend — pruebas unitarias (todas)](#4-backend-pruebas-unitarias-todas)
5. [Backend — pruebas Cucumber/EC4 (todas juntas)](#5-backend-pruebas-cucumber-ec4-todas-juntas)
6. [Backend — pruebas Cucumber/EC4 (cada escenario por separado)](#6-backend-pruebas-cucumber-ec4-cada-escenario-por-separado)
7. [Frontend — pruebas unitarias (todas)](#7-frontend-pruebas-unitarias-todas)
8. [Frontend — pruebas E2E (Playwright)](#8-frontend-pruebas-e2e-playwright)
9. [Backend + Frontend — servidores de desarrollo](#9-backend-frontend-servidores-de-desarrollo)
10. [SonarQube](#10-sonarqube)
11. [Ubicación de reportes](#11-ubicacion-de-reportes)
12. [Solución de problemas comunes](#12-solucion-de-problemas-comunes)

---

## 1. Requisitos previos

| Herramienta | Versión | Propósito |
|---|---|---|
| Java (JDK) | 21+ | Backend (Spring Boot) |
| Maven | 3.9+ | Build y pruebas backend |
| Node.js | 18+ | Frontend (Angular + Vitest) |
| npm | 9+ | Dependencias frontend |
| PostgreSQL | 18 | Base de datos (requerido por Cucumber EC4) |
| Docker (opcional) | | Ejecutar PostgreSQL en contenedor |
| Navegador | Chrome/Edge/Firefox | Pruebas manuales y E2E |

---

## 2. Variables de entorno

Desde PowerShell (backend y Cucumber):

```powershell
# Backend principal (puerto 8081)
$env:SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/gestor_tareas?currentSchema=task_manager"
$env:SPRING_DATASOURCE_USERNAME="gestor_tareas_app"
$env:SPRING_DATASOURCE_PASSWORD="apppass"

# Cucumber EC4 usa la BD de prueba gestor_tareas_test (hardcodeado en CucumberSpringConfiguration)
$env:SPRING_DATASOURCE_TEST_URL="jdbc:postgresql://localhost:5432/gestor_tareas_test?currentSchema=task_manager"
```

> Las pruebas Cucumber EC4 se conectan a `gestor_tareas_test` con el rol `gestor_tareas_owner` / `ownerpass` (definido en `backend/src/test/java/com/hardcoders/taskmanager/bdd/CucumberSpringConfiguration.java:15-18`). Ese rol y esa BD deben existir antes de ejecutar Cucumber.

---

## 3. Base de datos PostgreSQL

### 3.1 Instalar y crear base local (una sola vez)

```powershell
.\database\scripts\setup-local.ps1
```

Pide tres contraseñas: `postgres`, `gestor_tareas_owner`, `gestor_tareas_app`.

### 3.2 Verificar la instalación

```powershell
.\database\scripts\verify-local.ps1
```

### 3.3 Base de prueba para Cucumber (`gestor_tareas_test`)

El runner de Cucumber espera la BD `gestor_tareas_test` con el esquema `task_manager` y el rol `gestor_tareas_owner` (password `ownerpass`). Crea la BD y aplica las migraciones con el rol owner:

```powershell
# Crear BD de prueba (ejecutar como postgres)
$env:PGPASSWORD="<contraseña-de-postgres>"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -X -h localhost -p 5432 -U postgres -d postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE gestor_tareas_test OWNER gestor_tareas_owner ENCODING 'UTF8' TEMPLATE template0;"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -X -h localhost -p 5432 -U postgres -d postgres -v ON_ERROR_STOP=1 -c "GRANT CONNECT ON DATABASE gestor_tareas_test TO gestor_tareas_app;"
Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue

# Aplicar migraciones sobre gestor_tareas_test (rol owner)
.\database\scripts\migrate.ps1 -DatabaseName gestor_tareas_test -Username gestor_tareas_owner -Password ownerpass
```

> Si usas Docker, levanta el contenedor con `docker compose up -d` y asegúrate de que `gestor_tareas_test` exista con el esquema `task_manager`.

---

## 4. Backend — pruebas unitarias (todas)

Desde la carpeta `backend` (no requiere base de datos):

```powershell
cd backend
mvn test
```

Resultado esperado: **318 pruebas, 0 fallos, 0 errores**.

### Solo una clase de prueba específica

```powershell
cd backend
mvn test -Dtest=TaskCommandServiceTest
mvn test -Dtest=ProjectCommandServiceUnitTest
mvn test -Dtest=ProjectControllerTest
mvn test -Dtest=UserControllerTest
mvn test -Dtest=DelegationPolicyBasicPathTest
mvn test -Dtest=WorkStatusTest
mvn test -Dtest=TaskAssignmentTest
mvn test -Dtest=ProjectUseCasesTest
```

### Generar reporte de cobertura JaCoCo

```powershell
cd backend
mvn jacoco:report
```

HTML: `backend/target/site/jacoco/index.html`

---

## 5. Backend — pruebas Cucumber/EC4 (todas juntas)

Requiere PostgreSQL con `gestor_tareas_test` y el esquema `task_manager` aplicado.

```powershell
cd backend
mvn test -Dtest=CucumberIntegrationTest
```

Ejecuta los 3 feature files de EC4 con el filtro `@PP-01 or @USR or @ASG`:
- `proceso-principal.feature` (1 escenario: PP-01)
- `app-user-crud.feature` (9 escenarios: USR-INS-01..03, USR-UPD-01..03, USR-DEL-01, USR-SEL-01, USR-SEL-02)
- `task-assignment-crud.feature` (9 escenarios: ASG-INS-01..03, ASG-UPD-01..03, ASG-DEL-01, ASG-SEL-01, ASG-SEL-02)

Resultado esperado: **todos los escenarios EC4 pasan (código de salida 0)**.

---

## 6. Backend — pruebas Cucumber/EC4 (cada escenario por separado)

### Cómo funciona

El punto de entrada es `backend/src/test/java/com/hardcoders/taskmanager/bdd/CucumberIntegrationTest.java:19-26`. Invoca a Cucumber mediante `io.cucumber.core.cli.Main` con el filtro de etiquetas:

```java
"--tags", "@PP-01 or @USR or @ASG",
```

Para ejecutar **un solo escenario**, reemplaza temporalmente esa línea por la etiqueta del escenario deseado, ejecuta `mvn test -Dtest=CucumberIntegrationTest`, y restaura la línea original cuando termines.

> Alternativa sin tocar código: ejecuta Cucumber directamente por CLI con `--tags <ETIQUETA>` sobre la classpath de pruebas (ver la nota al final de esta sección).

### Etiquetas por escenario

| Feature | Escenario | Etiqueta | Comando Maven (editar CucumberIntegrationTest.java:22) |
|---|---|---|---|
| proceso-principal | Create complete work hierarchy | `@PP-01` | `--tags "@PP-01"` |
| app-user-crud | Create a valid user | `@USR-INS-01` | `--tags "@USR-INS-01"` |
| app-user-crud | Create a second valid and distinct user | `@USR-INS-02` | `--tags "@USR-INS-02"` |
| app-user-crud | Reject creation with invalid email | `@USR-INS-03` | `--tags "@USR-INS-03"` |
| app-user-crud | Update names and family names | `@USR-UPD-01` | `--tags "@USR-UPD-01"` |
| app-user-crud | Update email to valid unique email | `@USR-UPD-02` | `--tags "@USR-UPD-02"` |
| app-user-crud | Reject update with invalid email | `@USR-UPD-03` | `--tags "@USR-UPD-03"` |
| app-user-crud | Deactivate a non-referenced test user | `@USR-DEL-01` | `--tags "@USR-DEL-01"` |
| app-user-crud | Consult existing individual user | `@USR-SEL-01` | `--tags "@USR-SEL-01"` |
| app-user-crud | List users | `@USR-SEL-02` | `--tags "@USR-SEL-02"` |
| task-assignment-crud | Create assignment with explicit reason | `@ASG-INS-01` | `--tags "@ASG-INS-01"` |
| task-assignment-crud | Create assignment without reason uses default | `@ASG-INS-02` | `--tags "@ASG-INS-02"` |
| task-assignment-crud | Reject assignment reason over 500 chars | `@ASG-INS-03` | `--tags "@ASG-INS-03"` |
| task-assignment-crud | Update reason of existing assignment | `@ASG-UPD-01` | `--tags "@ASG-UPD-01"` |
| task-assignment-crud | Update assignment reason to empty uses default | `@ASG-UPD-02` | `--tags "@ASG-UPD-02"` |
| task-assignment-crud | Reject reason over 500 chars on update | `@ASG-UPD-03` | `--tags "@ASG-UPD-03"` |
| task-assignment-crud | Revoke existing assignment | `@ASG-DEL-01` | `--tags "@ASG-DEL-01"` |
| task-assignment-crud | Consult individual assignment by composite key | `@ASG-SEL-01` | `--tags "@ASG-SEL-01"` |
| task-assignment-crud | List assignments of a task | `@ASG-SEL-02` | `--tags "@ASG-SEL-02"` |

### Ejemplo: ejecutar solo `@ASG-INS-01`

1. Edita `backend/src/test/java/com/hardcoders/taskmanager/bdd/CucumberIntegrationTest.java`, línea 22:

```java
"--tags", "@ASG-INS-01",
```

2. Ejecuta:

```powershell
cd backend
mvn test -Dtest=CucumberIntegrationTest
```

3. Restaura la línea a `@PP-01 or @USR or @ASG` cuando hayas terminado.

### Nota: ejecutar por CLI de Cucumber sin modificar código

Si prefieres no editar el runner, ejecuta Cucumber directamente por CLI (requiere haber compilado las pruebas):

```powershell
cd backend
mvn test-compile
java -cp "target/test-classes:target/classes:$(mvn dependency:build-classpath -q -DincludeScope=test -Dmdep.outputFile=/dev/stdout)" io.cucumber.core.cli.Main --glue com.hardcoders.taskmanager.bdd --plugin pretty --tags "@ASG-INS-01" src/test/resources/features/ec4/task-assignment-crud.feature
```

En PowerShell el montaje del classpath es más verboso; la forma más simple y confiable es editar temporalmente `--tags` en `CucumberIntegrationTest.java` como se indica arriba.

---

## 7. Frontend — pruebas unitarias (todas)

Desde la carpeta `frontend`:

```powershell
# Instalar dependencias (una sola vez)
cd frontend
npm install

# Ejecutar todas las pruebas unitarias (Vitest)
npm test
# o equivalentemente:
npx vitest run

# Con reporte de cobertura
npx vitest run --coverage
```

Resultado esperado: **261+ pruebas, 0 fallos**.

### Solo un archivo de prueba específico

```powershell
cd frontend
npx vitest run src/app/core/services/task-mapper.spec.ts
npx vitest run src/app/features/tasks/wbs/wbs-panel.spec.ts
npx vitest run src/app/core/services/task.service.spec.ts
npx vitest run src/app/features/tasks/task-list/task-list.spec.ts
npx vitest run src/app/core/services/hierarchy-state.service.spec.ts
```

### Build de producción (verificación TypeScript/Angular)

```powershell
cd frontend
npm run build
```

---

## 8. Frontend — pruebas E2E (Playwright)

Archivos de prueba:
- `frontend/e2e/tasks/main-flow.spec.ts`
- `frontend/e2e/users/user-create.spec.ts`
- `frontend/src/app/features/tasks/assignment-dialog/assignment-dialog.spec.ts`

Requiere backend y frontend corriendo.

```powershell
# Instalar navegadores de Playwright (una sola vez)
cd frontend
npx playwright install

# Ejecutar todos los E2E
npx playwright test

# Ejecutar un archivo E2E específico
npx playwright test e2e/tasks/main-flow.spec.ts
npx playwright test e2e/users/user-create.spec.ts
npx playwright test src/app/features/tasks/assignment-dialog/assignment-dialog.spec.ts

# Ejecutar con interfaz (modo atendido)
npx playwright test --ui

# Ejecutar solo en un navegador
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

Reportes: `frontend/playwright-report/` y `frontend/test-results/`.

---

## 9. Backend + Frontend — servidores de desarrollo

### Backend (puerto 8081 — el 8080 está ocupado en el entorno)

```powershell
cd backend
$env:SPRING_DATASOURCE_PASSWORD="apppass"
mvn spring-boot:run
```

Verificación: `http://localhost:8081` y log `Started TaskManagerApplication`.

### Frontend (puerto 4200, proxyea `/api` a `http://localhost:8081`)

```powershell
cd frontend
ng serve
```

Verificación: `http://localhost:4200`.

### Cuentas de prueba (manuales)

| Usuario | Correo | Contraseña | Rol |
|---|---|---|---|
| Jefe | jefe@gestor.local | Gestor2026! | Jefe (acceso total) |
| Encargado | encargado1@gestor.local | Gestor2026! | Encargado (proyectos asignados) |
| Personal | personal@gestor.local | Gestor2026! | Personal (solo tareas asignadas) |

---

## 10. SonarQube

```powershell
# Levantar pila local (SonarQube + PostgreSQL separado)
docker compose -f docker-compose.sonarqube.yml up -d

# Ejecutar análisis backend (desde la raíz del repo)
mvn sonar:sonar \
  -Dsonar.projectKey=gestor-tareas-backend \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.token=<TU_TOKEN_LOCAL>

# Ejecutar análisis frontend
cd frontend
npx sonar-scanner \
  -Dsonar.projectKey=gestor-tareas-frontend \
  -Dsonar.host.url=http://localhost:9000 \
  -Dsonar.token=<TU_TOKEN_LOCAL>
```

Configuración: `sonar-project.properties`. Guía completa: `docs/sonarqube.md`.

---

## 11. Ubicación de reportes

| Reporte | Ruta |
|---|---|
| Backend JaCoCo HTML | `backend/target/site/jacoco/index.html` |
| Backend JaCoCo XML | `backend/target/site/jacoco/jacoco.xml` |
| Backend JaCoCo CSV | `backend/target/site/jacoco/jacoco.csv` |
| Frontend Vitest HTML | `frontend/coverage/index.html` |
| Frontend LCOV | `frontend/coverage/lcov.info` |
| Playwright report | `frontend/playwright-report/` |
| Playwright results | `frontend/test-results/` |

---

## 12. Solución de problemas comunes

| Problema | Solución |
|---|---|
| Puerto 8080 en uso | Detén el proceso existente o cambia el puerto en `backend/src/main/resources/application.yml` |
| Puerto 4200 en uso | Detén el proceso de `ng serve` existente |
| Error de conexión a DB (Cucumber) | Verifica que PostgreSQL esté activo, que exista `gestor_tareas_test`, el esquema `task_manager` y el rol `gestor_tareas_owner`/`ownerpass` |
| Cucumber falla con 401/403 | El usuario jefe debe existir y autenticarse; los escenarios usan `Background: Given an authenticated chief user` |
| `mvn test` falla compilando | Ejecuta `mvn clean` para eliminar clases viejas de `target`, luego vuelve a compilar |
| Fallos de prueba frontend | Ejecuta `npm install` de nuevo y limpia `node_modules` si es necesario |
| Error de compilación Angular | Verifica que las versiones de `@angular/*` sean consistentes (22.1.0) |

---

*Documento de comandos de pruebas — Gestor de Tareas Personales Release 1.*
