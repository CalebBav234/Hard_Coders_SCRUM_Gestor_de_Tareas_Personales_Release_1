# INFORME FINAL EC4 — Gestor de Tareas Personales

**Elemento de Competencia 4 — BDD + Gherkin + CRUD Full-Stack + Pruebas de Integración + Cobertura de Pruebas + CI/CD**  
**Informe consolidado del equipo (3 integrantes)**  
**Repositorio:** `CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1`  
**Rama:** `Refactor-E2`  
**SHA documentada:** `d63b4220d9d213ed6d0288bfed083876bb3914b2`  
**Docente:** M. Sc. Ing. Joel Reynaldo Alánez Durán  
**Asignatura:** Implementar Frameworks de Pruebas Automáticas (Unidad 4)  
**Fecha de entrega / versión:** 02/12/2026 — v1.0  
**Idioma:** Español  
**Documento canónico vinculado:** `BASE_DOCUMENTAL_EC4.md` (mismo directorio)

> **Nota sobre nombres de integrantes:** el repositorio y las fuentes académicas usan los placeholders `Integrante 1`, `Integrante 2` e `Integrante 3`. Estos nombres deben sustituirse por los nombres oficiales antes de la entrega formal. No se inventaron nombres, firmas ni aportes personales.

---

## 1. Portada

| Campo | Valor |
|---|---|
| Proyecto | Gestor de Tareas Personales — Release 1 |
| Entregable | Elemento de Competencia 4 (EC4) — Informe consolidado del equipo |
| Tema | BDD + Pruebas de Integración + Cobertura de Pruebas |
| Repositorio | https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1 |
| Rama | `Refactor-E2` |
| SHA documentada | `d63b4220d9d213ed6d0288bfed083876bb3914b2` |
| Integrantes | Integrante 1, Integrante 2, Integrante 3 |
| Docente | M. Sc. Ing. Joel Reynaldo Alánez Durán |
| Asignatura | Implementar Frameworks de Pruebas Automáticas (Unidad 4) |
| Fecha de entrega | 02/12/2026 |
| Versión del documento | 1.0 |

---

## 2. Introducción

### 2.1 Propósito del sistema

El Gestor de Tareas Personales organiza el trabajo de un equipo a través de una jerarquía **Proyecto → Etapa → Actividad → Tarea → Subtarea**, con gestión de usuarios (`app_user`) y asignación de trabajadores a tareas (`task_assignment`), autenticación JWT y control de acceso por roles (Jefe / Encargado / trabajador).

### 2.2 Contexto del sistema preexistente al EC4

Antes del EC4 el sistema ya existía (arquitectura hexagonal backend Java 21 / Spring Boot 4.1.0, SPA Angular 22.1, PostgreSQL 18). Las tablas `app_user` y `task_assignment` estaban modeladas (migraciones V004 y V006) con implementaciones parciales: `app_user` solo tenía creación (`POST /api/users`) y UI de creación; `task_assignment` tenía creación, listado y revocación con diálogo en la tarea. Faltaban consulta individual, listado, actualización y desactivación de usuarios, y consulta individual y actualización del motivo de asignaciones. No existía infraestructura BDD ni archivos `.feature`.

### 2.3 Objetivo del trabajo de calidad y automatización

Aplicar BDD con Gherkin sobre pruebas de integración reales contra PostgreSQL, completar el CRUD full-stack (backend + frontend/UI) de las dos tablas existentes sin añadir funcionalidades ajenas, medir cobertura (JaCoCo backend, Vitest frontend) con umbrales del 85 %, y dejar evidencia ejecutable y documentada para la defensa académica.

### 2.4 Qué se probó y por qué

Se probaron los 19 escenarios de la matriz académica (1 proceso principal + 9 `app_user` + 9 `task_assignment`) porque cubren el proceso principal y el CRUD completo de las dos tablas, incluidos caminos de error con un único dato incorrecto. Cada escenario es una prueba de integración real: HTTP contra el servidor Spring Boot en puerto aleatorio y verificación de persistencia en `gestor_tareas_test`, sin mocks de repositorio.

### 2.5 Alcance concreto del EC4

- Proceso principal: creación y persistencia de la jerarquía (1 Happy Path).
- CRUD `app_user`: INSERT (2H+1U), UPDATE (2H+1U), DELETE (1H), SELECT individual (1H), SELECT listado (1H).
- CRUD `task_assignment`: INSERT (2H+1U), UPDATE (2H+1U), DELETE (1H), SELECT individual (1H), SELECT listado (1H).
- Integración real contra `gestor_tareas_test` (nunca `gestor_tareas` / producción).
- BDD con Cucumber-JVM 7.18.0 y Gherkin; cobertura JaCoCo y Vitest; UI completa para ambos CRUD.

### 2.6 Límites de alcance

No se añadieron funcionalidades de negocio ajenas, no se crearon tablas ni migraciones de negocio, no hay despliegue continuo (CD) por falta de destino real, y `main` no forma parte del flujo de CI de EC4.

---

## 3. Desarrollo del sistema: descripción de las funcionalidades

### 3.1 Arquitectura y tecnologías verificadas

Backend hexagonal: `adapter/in/web` (controladores REST), `adapter/out/persistence` (adaptadores JPA y repositorios Spring Data), `domain/model` (entidades), `domain/port` (puertos de salida), `domain/policy` (reglas de negocio), `application/usecase` / `application/port/in` / `application/command` / `application/result` (casos de uso, comandos, resultados), `configuration`.

Tecnologías verificadas:

| Componente | Versión | Origen |
|---|---|---|
| Java | 21 (pom); entorno JDK 25.0.2 | `backend/pom.xml`, `java -version` |
| Spring Boot | 4.1.0 | `backend/pom.xml` |
| Maven | 3.9.16 | ejecución real |
| Cucumber-JVM | 7.18.0 | `backend/pom.xml` |
| PostgreSQL | 18 | `database/docker-compose.yml` |
| JaCoCo | 0.8.15 | `backend/pom.xml` |
| Angular | 22.1.5 | `frontend/package.json` |
| TypeScript | 6.x | `frontend/package.json` |
| Vitest | 4.1.12 | `frontend/package.json` |
| Proveedor cobertura | v8 (`@vitest/coverage-v8`) | `frontend/package.json` |
| Playwright | 1.58.x | `frontend/package.json` |
| Node | v24.15.0, npm 11.12.1 | entorno real |

### 3.2 Autenticación y autorización

JWT (HS256) vía `POST /api/auth/login`; token `Bearer` en llamadas protegidas. `authGuard` y `chiefGuard` en Angular; la autorización se revalida en backend en cada caso de uso (`ProjectAccessPolicy.requireChief`, `AssignmentPolicy.requireCanAssign`). Usuario `is_active = false` recibe 403 al login y sus tokens son rechazados en operaciones protegidas.

### 3.3 Proceso principal y jerarquía

Flujo: Proyecto → Etapa → Actividad → Tarea → Subtarea. PP-01 verifica códigos HTTP 2xx y persistencia real en PostgreSQL mediante `JdbcTemplate` (`COUNT` por nivel con FK válidas).

### 3.4 Gestión de usuarios `app_user`

Tabla `task_manager.app_user`: `user_id` PK, `email` UK, `password_hash`, `given_names`, `family_names`, `is_chief`, `is_active`, `created_at`, `updated_at`.

| Operación | Endpoint | Estado |
|---|---|---|
| CREATE | `POST /api/users` | Preexistente, preservado |
| READ individual | `GET /api/users/{userId}` | Implementado EC4 |
| READ listado | `GET /api/users` | Implementado EC4 |
| UPDATE | `PUT /api/users/{userId}` | Implementado EC4 (solo perfil, sin mass assignment) |
| DELETE | `DELETE /api/users/{userId}` | Implementado EC4 (desactivación lógica `is_active = false`) |

Reglas: solo Jefe activo gestiona usuarios; email único y normalizado; respuesta nunca expone contraseña ni hash; eliminación física bloqueada por FK y falta de permiso `DELETE` del rol `gestor_tareas_app`.

### 3.5 Asignaciones `task_assignment`

Tabla `task_manager.task_assignment`: PK compuesta `(task_id, worker_user_id)`, `assigned_at`, `assigned_by_user_id`, `reason` (varchar 500, nullable).

| Operación | Endpoint | Estado |
|---|---|---|
| CREATE | `POST /api/tasks/{taskId}/assignments` | Preexistente, preservado |
| READ individual | `GET /api/tasks/{taskId}/assignments/{workerUserId}` | Implementado EC4 |
| READ listado | `GET /api/tasks/{taskId}/assignments` | Preexistente, preservado |
| UPDATE | `PUT /api/tasks/{taskId}/assignments/{workerUserId}` | Implementado EC4 (solo `reason`) |
| DELETE | `DELETE /api/tasks/{taskId}/assignments/{workerUserId}` | Preexistente, preservado |

Reglas: solo Jefe/Encargado asignan/revocar; trabajador activo; no autoasignación; proyecto abierto; no duplicidad (PK); motivo normalizado (trim, vacío/nulo → `DEFAULT_REASON = "Asignación de Personal"`, máximo 500); UPDATE inmutable excepto `reason`.

### 3.6 Preexistente vs EC4

Se detalla en `BASE_DOCUMENTAL_EC4.md` sección 3.6. Resumen: CREATE y listado/DELETE de asignaciones y CREATE de usuarios ya existían; el resto (GET individual/UPDATE/DELETE de usuarios, GET individual/UPDATE motivo de asignaciones, UI de ambos CRUD, archivos `.feature` y Step Definitions) se implementó en EC4.

---

## 4. Formulación de los escenarios

Matriz de 19 escenarios (códigos del plan preservados como tags en los `.feature`):

| Código | Tabla/Proceso | Operación | Tipo | Resultado esperado | Resultado real | Requisito |
|---|---|---|---|---|---|---|
| PP-01 | Proceso principal | Jerarquía | Happy | 2xx + persistencia BD | PASSED | R4, R5 |
| USR-INS-01 | app_user | INSERT | Happy | 201, sin secretos | PASSED | R4, R6 |
| USR-INS-02 | app_user | INSERT | Happy | 201 | PASSED | R4, R6 |
| USR-INS-03 | app_user | INSERT | Unhappy (email inválido) | 400, sin creación | PASSED | R4, R6 |
| USR-UPD-01 | app_user | UPDATE | Happy | 200, datos actualizados | PASSED | R4, R6 |
| USR-UPD-02 | app_user | UPDATE | Happy | 200, email normalizado | PASSED | R4, R6 |
| USR-UPD-03 | app_user | UPDATE | Unhappy (email inválido) | 400, sin cambio | PASSED | R4, R6 |
| USR-DEL-01 | app_user | DELETE | Happy | 200, inactivo, fila preservada | PASSED | R4, R6 |
| USR-SEL-01 | app_user | SELECT individual | Happy | 200, sin password_hash | PASSED | R4, R6 |
| USR-SEL-02 | app_user | SELECT listado | Happy | 200, sin secretos | PASSED | R4, R6 |
| ASG-INS-01 | task_assignment | INSERT | Happy | 200, razón persistida | PASSED | R4, R6 |
| ASG-INS-02 | task_assignment | INSERT | Happy | 200, DEFAULT_REASON | PASSED | R4, R6 |
| ASG-INS-03 | task_assignment | INSERT | Unhappy (razón >500) | 400, sin persistencia | PASSED | R4, R6 |
| ASG-UPD-01 | task_assignment | UPDATE | Happy | 200, motivo actualizado | PASSED | R4, R6 |
| ASG-UPD-02 | task_assignment | UPDATE | Happy | 200, DEFAULT_REASON | PASSED | R4, R6 |
| ASG-UPD-03 | task_assignment | UPDATE | Unhappy (razón >500) | 400, conserva previo | PASSED | R4, R6 |
| ASG-DEL-01 | task_assignment | DELETE | Happy | 204, revocada | PASSED | R4, R6 |
| ASG-SEL-01 | task_assignment | SELECT individual | Happy | 200, detalle clave compuesta | PASSED | R4, R6 |
| ASG-SEL-02 | task_assignment | SELECT listado | Happy | 200, lista de tarea | PASSED | R4, R6 |

Total: 19 ejecuciones = 14 Happy Path + 5 Unhappy Path. Cada Unhappy Path tiene un único dato incorrecto. DELETE y SELECT son exclusivamente Happy Path.

**Resultado real:** 19/19 aprobados, 123 pasos, 0 fallos, 0 omitidos. Fuente: salida Cucumber (`19 Scenarios (19 passed), 123 Steps (123 passed)`) y `backend/target/surefire-reports/TEST-...CucumberIntegrationTest.xml`. Fecha de ejecución: 01/12/2026. Entorno: local, JDK 25.0.2, Maven 3.9.9, PostgreSQL 18 `gestor_tareas_test`. Comando: `mvn test -Dtest=CucumberIntegrationTest`.

Los `.feature` reales son: `proceso-principal.feature` (`@PP-01`), `app-user-crud.feature` (`@USR` + tags por escenario), `task-assignment-crud.feature` (`@ASG` + tags por escenario). Rutas relativas desde `docs/EC4/`: `../../backend/src/test/resources/features/ec4/`.

### Código de los escenarios (Gherkin), agrupado por tabla y proceso

Texto íntegro de los tres archivos `.feature` ejecutados (`backend/src/test/resources/features/ec4/`). Los tags `@PP-01`, `@USR-*` y `@ASG-*` son los códigos de la matriz anterior.

#### Proceso principal — `proceso-principal.feature` (1 escenario Happy Path)

```gherkin
# language: en
@PP-01
Feature: Main process for creating work hierarchy
  As a project chief
  I want to create a complete work hierarchy Project - Stage - Activity - Task - Subtask
  So that I can organize my team's work

  @PP-01
  Scenario: Create complete work hierarchy (Happy Path)
    Given an authenticated chief user with email "chief.ec4@test.gestor.local" and password "ChiefPass123!"
    When I create a project with name "Proyecto EC4" and description "Proyecto de prueba para EC4"
    And I create a stage with name "Etapa EC4" in the project
    And I create an activity with name "Actividad EC4" in the stage
    And I create a task with title "Tarea EC4" in the activity
    And I create a subtask with title "Subtarea EC4" in the task
    Then the hierarchy Project - Stage - Activity - Task - Subtask is persisted
    And the project has 1 stage
    And the stage has 1 activity
    And the activity has 1 task
    And the task has 1 subtask
```

#### Tabla `app_user` — `app-user-crud.feature` (INSERT 2+1, UPDATE 2+1, DELETE 1, SELECT 2)

```gherkin
# language: en
@USR
Feature: User management CRUD (app_user)
  As a system chief
  I want to create, consult, update and deactivate users
  So that I can administer access to the task manager

  Background:
    Given an authenticated chief user

  @USR @USR-INS-01
  Scenario: Create a valid user (Happy Path)
    When I create a valid user with given names "Ana" and family names "Pérez"
    Then the user is created with status 201
    And the response has no password_hash, password or token
    And the user is stored in PostgreSQL as active and non-chief

  @USR @USR-INS-02
  Scenario: Create a second valid and distinct user (Happy Path)
    When I create a valid user with given names "Luis" and family names "Gómez"
    Then the user is created with status 201
    And the response has no password_hash, password or token
    And the user is stored in PostgreSQL as active and non-chief

  @USR @USR-INS-03
  Scenario: Reject creation with invalid email (Unhappy Path)
    When I create a user with email "invalido" and valid names and password
    Then the response is 400
    And no user is stored in PostgreSQL

  @USR @USR-UPD-01
  Scenario: Update names and family names (Happy Path)
    Given a user exists with given names "Ana" and family names "Pérez"
    When I update the user's names to "María" and "López"
    Then the response is 200
    And the user's names are "María" and "López" in PostgreSQL

  @USR @USR-UPD-02
  Scenario: Update email to a valid unique email (Happy Path)
    Given a user exists with given names "Ana" and family names "Pérez"
    When I update the user's email to "MARIA.NUEVA@GESTOR.LOCAL"
    Then the response is 200
    And the user's email is stored normalized in PostgreSQL

  @USR @USR-UPD-03
  Scenario: Reject update with invalid email and preserve previous data (Unhappy Path)
    Given a user exists with given names "Ana" and family names "Pérez"
    When I update the user's email to "invalido"
    Then the response is 400
    And the user's previous names are preserved in PostgreSQL

  @USR @USR-DEL-01
  Scenario: Deactivate a non-referenced test user (Happy Path)
    Given a user exists with given names "Ana" and family names "Pérez"
    When I deactivate the user
    Then the response is 200
    And the user is inactive in PostgreSQL
    And the user row is preserved and not physically deleted

  @USR @USR-SEL-01
  Scenario: Consult an existing individual user without secrets (Happy Path)
    Given a user exists with given names "Ana" and family names "Pérez"
    When I consult the user by id
    Then the response is 200
    And the response shows given names, family names, email and status
    And the response has no password_hash, password or token

  @USR @USR-SEL-02
  Scenario: List users representing status without secrets (Happy Path)
    Given a user exists with given names "Ana" and family names "Pérez"
    And a second user exists with given names "Luis" and family names "Gómez"
    When I list users
    Then the response is 200
    And the list contains the created users
    And no entry exposes password_hash, password or token
```

#### Tabla `task_assignment` — `task-assignment-crud.feature` (INSERT 2+1, UPDATE 2+1, DELETE 1, SELECT 2)

```gherkin
# language: en
@ASG
Feature: Task assignment CRUD (task_assignment)
  As a project manager or chief
  I want to create, consult, update and revoke task assignments
  So that I can manage which workers execute each task

  Background:
    Given an authenticated chief user

  @ASG @ASG-INS-01
  Scenario: Create an assignment with explicit reason (Happy Path)
    Given a task exists for the authenticated chief's project
    And an active worker exists
    When I assign the worker to the task with reason "  Experiencia en cimentación  "
    Then the assignment is created with status 200
    And the response reason is normalized to "Experiencia en cimentación"
    And the assignment is stored in PostgreSQL with the normalized reason

  @ASG @ASG-INS-02
  Scenario: Create an assignment without reason uses default (Happy Path)
    Given a task exists for the authenticated chief's project
    And an active worker exists
    When I assign the worker to the task without a reason
    Then the assignment is created with status 200
    And the response reason is the default "Asignación de Personal"
    And the assignment is stored in PostgreSQL with the default reason

  @ASG @ASG-INS-03
  Scenario: Reject assignment with reason over 500 characters (Unhappy Path)
    Given a task exists for the authenticated chief's project
    And an active worker exists
    When I assign the worker to the task with a reason of 501 characters
    Then the response is 400
    And no assignment is stored in PostgreSQL for that worker

  @ASG @ASG-UPD-01
  Scenario: Update the reason of an existing assignment (Happy Path)
    Given a task exists for the authenticated chief's project
    And an active worker exists
    And the worker is assigned to the task with reason "Motivo original"
    When I update the assignment reason to "Motivo actualizado"
    Then the response is 200
    And the response reason is "Motivo actualizado"
    And the assignment keeps the same task, worker and audit fields

  @ASG @ASG-UPD-02
  Scenario: Update assignment reason to empty uses default (Happy Path)
    Given a task exists for the authenticated chief's project
    And an active worker exists
    And the worker is assigned to the task with reason "Motivo previo"
    When I update the assignment reason to an empty value
    Then the response is 200
    And the response reason is the default "Asignación de Personal"
    And the assignment keeps the same task, worker and audit fields

  @ASG @ASG-UPD-03
  Scenario: Reject reason over 500 characters on update and preserve previous reason (Unhappy Path)
    Given a task exists for the authenticated chief's project
    And an active worker exists
    And the worker is assigned to the task with reason "Motivo vigente"
    When I update the assignment reason to a value of 501 characters
    Then the response is 400
    And the assignment still has reason "Motivo vigente" in PostgreSQL

  @ASG @ASG-DEL-01
  Scenario: Revoke an existing assignment (Happy Path)
    Given a task exists for the authenticated chief's project
    And an active worker exists
    And the worker is assigned to the task
    When I revoke the worker's assignment from the task
    Then the response is 204
    And the assignment no longer exists in PostgreSQL

  @ASG @ASG-SEL-01
  Scenario: Consult an individual assignment by composite key (Happy Path)
    Given a task exists for the authenticated chief's project
    And an active worker exists
    And the worker is assigned to the task with reason "Motivo de consulta"
    When I consult the assignment by task and worker
    Then the response is 200
    And the response shows the worker, task and reason

  @ASG @ASG-SEL-02
  Scenario: List assignments of a task (Happy Path)
    Given a task exists for the authenticated chief's project
    And two active workers exist
    And both workers are assigned to the task
    When I list assignments of the task
    Then the response is 200
    And the list contains both assignments
```

---

## 5. Formulación de los Step Definitions

El catálogo completo de código fuente de cada método único, la matriz de trazabilidad 19 escenarios → pasos/métodos/clases/archivos, y los Hooks/Contexto/ApiClient se encuentran en `BASE_DOCUMENTAL_EC4.md` sección 5 (Formulación de los Step Definitions). A continuación se resume el mapeo por integrante y se señalan los archivos clave.

### 5.1 Arquitectura de integración (resumen)

Punto de entrada: `CucumberIntegrationTest.java` (`@Test` JUnit 5, `Main.run()`, tags `@PP-01 or @USR or @ASG`, tres archivos `.feature`). Contexto Spring: `CucumberSpringConfiguration.java` (`@SpringBootTest RANDOM_PORT`, `gestor_tareas_test`). Cliente HTTP: `ApiClient.java` (`RestTemplate`, llamadas reales). Contexto aislado: `ScenarioContext.java` (`@Component`, `reset()` en `@Before`). Limpieza y jefe por escenario: `Hooks.java`.

### 5.2 Clases de Step Definitions

| Escenarios | Clase | Archivo (relativo desde `docs/EC4/`) |
|---|---|---|
| PP-01 | `PrincipalProcessSteps` | `../../backend/src/test/java/com/hardcoders/taskmanager/bdd/steps/PrincipalProcessSteps.java` |
| USR-INS-01..03, USR-UPD-01..03, USR-DEL-01, USR-SEL-01, USR-SEL-02 | `UserCrudSteps` | `../../backend/src/test/java/com/hardcoders/taskmanager/bdd/steps/UserCrudSteps.java` |
| ASG-INS-01..03, ASG-UPD-01..03, ASG-DEL-01, ASG-SEL-01, ASG-SEL-02 | `AssignmentCrudSteps` | `../../backend/src/test/java/com/hardcoders/taskmanager/bdd/steps/AssignmentCrudSteps.java` |

### 5.3 Matriz de trazabilidad escenario → método (resumen)

Cada escenario mapea a pasos concretos de las clases anteriores (código fuente completo en `BASE_DOCUMENTAL_EC4.md` sección 5.3). Ejemplo de correspondencia:

- USR-INS-01 → `i_create_a_valid_user_with_given_names_and_family_names` + `the_user_is_created_with_status_201` + `the_response_has_no_password_hash_password_or_token` + `the_user_is_stored_in_postgresql_as_active_and_non_chief` (`UserCrudSteps`).
- USR-UPD-03 → `i_update_the_user_s_email_to` + `the_response_is_400` + `the_user_s_previous_names_are_preserved_in_postgresql` (`UserCrudSteps`).
- ASG-INS-03 → `i_assign_the_worker_to_the_task_with_a_reason_of_501_characters` + verificación 400 + `no_assignment_is_stored_in_postgresql_for_that_worker` (`AssignmentCrudSteps`).
- ASG-UPD-01 → `i_update_the_assignment_reason_to` + `the_assignment_keeps_the_same_task_worker_and_audit_fields` (`AssignmentCrudSteps`).
- PP-01 → 11 pasos en `PrincipalProcessSteps` con verificación JDBC de los 5 niveles de la jerarquía.

Evidencia de integración real: no hay mocks de repositorio; cada paso atraviesa HTTP real → controlador → casos de uso → dominio → políticas → JPA/JDBC → PostgreSQL `gestor_tareas_test`, y los `@Then` de BD verifican con `JdbcTemplate`.

### Código fuente de los Step Definitions

Código real del repositorio (solo se omiten los `import`). Cada método anotado con `@Given`/`@When`/`@Then` implementa el paso Gherkin cuyo texto aparece en su anotación; la matriz de trazabilidad indica qué escenarios lo usan.

#### `PrincipalProcessSteps.java` — proceso principal (PP-01)

```java
package com.hardcoders.taskmanager.bdd.steps;

// (imports omitidos por brevedad)

/**
 * Step Definitions del proceso principal PP-01:
 * Proyecto -> Etapa -> Actividad -> Tarea -> Subtarea.
 * Todas las llamadas son HTTP reales contra la API del backend en ejecucion.
 * Nota: sin @Component; Cucumber-Spring registra las glue classes como beans Spring.
 */
public class PrincipalProcessSteps {

    @Autowired
    private Environment env;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private ScenarioContext context;

    private ApiClient apiClient;

    @PostConstruct
    void init() {
        int port = env.getProperty("local.server.port", Integer.class, 8080);
        this.apiClient = new ApiClient(port);
    }

    @Given("an authenticated chief user with email {string} and password {string}")
    public void an_authenticated_chief_user_with_email_and_password(String email, String password) {
        // El usuario ya se creo y autentico en Hooks.beforeScenario();
        // este step solo valida que el token exista.
        String token = context.getAuthToken();
        if (token == null || token.isBlank()) {
            throw new IllegalStateException("No hay token de autenticacion. El usuario jefe no se autentico.");
        }
        // No sobrescribir context.chiefEmail: el email real es el generado en Hooks
        // (el email del Gherkin es solo documentacion).
    }

    @When("I create a project with name {string} and description {string}")
    public void i_create_a_project_with_name_and_description(String name, String description) {
        Integer managerUserId = jdbc.queryForObject(
                "SELECT user_id FROM task_manager.app_user WHERE email = ? AND is_chief = true AND is_active = true",
                Integer.class, context.getChiefEmail()
        );
        if (managerUserId == null) {
            throw new IllegalStateException("No se encontro usuario jefe activo para el email: " + context.getChiefEmail());
        }

        Integer projectId = apiClient.createProject(
                context.getAuthToken(),
                name, description, managerUserId,
                "10000.00", "120", "Plan inicial del proyecto"
        );
        context.setProjectId(projectId);
    }

    @And("I create a stage with name {string} in the project")
    public void i_create_a_stage_with_name_in_the_project(String stageName) {
        Integer stageId = apiClient.createStage(
                context.getAuthToken(),
                context.getProjectId(),
                stageName, "Etapa de prueba para EC4"
        );
        context.setStageId(stageId);
    }

    @And("I create an activity with name {string} in the stage")
    public void i_create_an_activity_with_name_in_the_stage(String activityName) {
        Integer activityId = apiClient.createActivity(
                context.getAuthToken(),
                context.getStageId(),
                activityName, "Actividad de prueba para EC4"
        );
        context.setActivityId(activityId);
    }

    @And("I create a task with title {string} in the activity")
    public void i_create_a_task_with_title_in_the_activity(String taskTitle) {
        Integer taskId = apiClient.createTask(
                context.getAuthToken(),
                context.getActivityId(),
                taskTitle, "MEDIA", "500.00", "60"
        );
        context.setTaskId(taskId);
    }

    @And("I create a subtask with title {string} in the task")
    public void i_create_a_subtask_with_title_in_the_task(String subtaskTitle) {
        Integer subtaskId = apiClient.createSubtask(
                context.getAuthToken(),
                context.getTaskId(),
                subtaskTitle, "Subtarea de prueba para EC4"
        );
        context.setSubtaskId(subtaskId);
    }

    @Then("the hierarchy Project - Stage - Activity - Task - Subtask is persisted")
    public void the_hierarchy_is_persisted() {
        if (!context.isComplete()) {
            throw new IllegalStateException("La jerarquia no esta completa. Falta identificadores: " + context);
        }

        Integer projectCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM task_manager.project WHERE project_id = ?",
                Integer.class, context.getProjectId()
        );
        if (projectCount == null || projectCount != 1) {
            throw new IllegalStateException("Proyecto no persistido: project_id=" + context.getProjectId());
        }

        Integer stageCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM task_manager.stage WHERE stage_id = ? AND project_id = ?",
                Integer.class, context.getStageId(), context.getProjectId()
        );
        if (stageCount == null || stageCount != 1) {
            throw new IllegalStateException("Etapa no persistida: stage_id=" + context.getStageId());
        }

        Integer activityCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM task_manager.activity WHERE activity_id = ? AND stage_id = ?",
                Integer.class, context.getActivityId(), context.getStageId()
        );
        if (activityCount == null || activityCount != 1) {
            throw new IllegalStateException("Actividad no persistida: activity_id=" + context.getActivityId());
        }

        Integer taskCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM task_manager.task WHERE task_id = ? AND activity_id = ?",
                Integer.class, context.getTaskId(), context.getActivityId()
        );
        if (taskCount == null || taskCount != 1) {
            throw new IllegalStateException("Tarea no persistida: task_id=" + context.getTaskId());
        }

        Integer subtaskCount = jdbc.queryForObject(
                "SELECT COUNT(*) FROM task_manager.subtask WHERE subtask_id = ? AND task_id = ?",
                Integer.class, context.getSubtaskId(), context.getTaskId()
        );
        if (subtaskCount == null || subtaskCount != 1) {
            throw new IllegalStateException("Subtarea no persistida: subtask_id=" + context.getSubtaskId());
        }
    }

    @And("the project has 1 stage")
    public void the_project_has_1_stage() {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM task_manager.stage WHERE project_id = ?",
                Integer.class, context.getProjectId()
        );
        if (count == null || count != 1) {
            throw new IllegalStateException("El proyecto deberia tener exactamente 1 etapa, tiene: " + count);
        }
    }

    @And("the stage has 1 activity")
    public void the_stage_has_1_activity() {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM task_manager.activity WHERE stage_id = ?",
                Integer.class, context.getStageId()
        );
        if (count == null || count != 1) {
            throw new IllegalStateException("La etapa deberia tener exactamente 1 actividad, tiene: " + count);
        }
    }

    @And("the activity has 1 task")
    public void the_activity_has_1_task() {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM task_manager.task WHERE activity_id = ?",
                Integer.class, context.getActivityId()
        );
        if (count == null || count != 1) {
            throw new IllegalStateException("La actividad deberia tener exactamente 1 tarea, tiene: " + count);
        }
    }

    @And("the task has 1 subtask")
    public void the_task_has_1_subtask() {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM task_manager.subtask WHERE task_id = ?",
                Integer.class, context.getTaskId()
        );
        if (count == null || count != 1) {
            throw new IllegalStateException("La tarea deberia tener exactamente 1 subtarea, tiene: " + count);
        }
    }
}
```

#### `UserCrudSteps.java` — CRUD `app_user` (USR-*)

```java
package com.hardcoders.taskmanager.bdd.steps;

// (imports omitidos por brevedad)

/**
 * Step Definitions del CRUD de {@code app_user} (USR-INS-01..03, USR-UPD-01..03, USR-DEL-01,
 * USR-SEL-01, USR-SEL-02). Todas las llamadas son HTTP reales contra la API del backend y la
 * verificacion de persistencia se hace contra PostgreSQL de integracion (gestor_tareas_test).
 */
public class UserCrudSteps {

    @Autowired
    private Environment env;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private ScenarioContext context;

    private ApiClient apiClient;

    @jakarta.annotation.PostConstruct
    void init() {
        int port = env.getProperty("local.server.port", Integer.class, 8080);
        this.apiClient = new ApiClient(port);
    }

    @Given("an authenticated chief user")
    public void an_authenticated_chief_user() {
        String token = context.getAuthToken();
        if (token == null || token.isBlank()) {
            throw new IllegalStateException("No hay token de autenticacion. El usuario jefe no se autentico.");
        }
    }

    @When("I create a valid user with given names {string} and family names {string}")
    public void i_create_a_valid_user_with_given_names_and_family_names(String givenNames, String familyNames) {
        String email = "usr." + UUID.randomUUID() + "@gestor.local";
        ResponseEntity r = apiClient.postUser(context.getAuthToken(),
                Map.of("email", email, "givenNames", givenNames, "familyNames", familyNames, "password", "UserPass123!"));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Map body = (Map) r.getBody();
        assertNoSecrets(body);
        assertThat(body.get("email")).isEqualTo(email.toLowerCase());
        assertThat(body.get("chief")).isEqualTo(false);
        assertThat(body.get("active")).isEqualTo(true);
        context.setCreatedUserId(((Number) body.get("userId")).intValue());
        context.setLastPutResponse(r);
    }

    @When("I create a user with email {string} and valid names and password")
    public void i_create_a_user_with_email_and_valid_names_and_password(String email) {
        ResponseEntity r = apiClient.postUser(context.getAuthToken(),
                Map.of("email", email, "givenNames", "Ana", "familyNames", "Perez", "password", "UserPass123!"));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        context.setLastPutResponse(r);
    }

    @And("a user exists with given names {string} and family names {string}")
    public void a_user_exists_with_given_names_and_family_names(String givenNames, String familyNames) {
        String email = "usr." + UUID.randomUUID() + "@gestor.local";
        ResponseEntity r = apiClient.postUser(context.getAuthToken(),
                Map.of("email", email, "givenNames", givenNames, "familyNames", familyNames, "password", "UserPass123!"));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        context.setCreatedUserId(((Number) ((Map) r.getBody()).get("userId")).intValue());
    }

    @And("a second user exists with given names {string} and family names {string}")
    public void a_second_user_exists_with_given_names_and_family_names(String givenNames, String familyNames) {
        String email = "usr." + UUID.randomUUID() + "@gestor.local";
        ResponseEntity r = apiClient.postUser(context.getAuthToken(),
                Map.of("email", email, "givenNames", givenNames, "familyNames", familyNames, "password", "UserPass123!"));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.CREATED);
    }

    @When("I update the user's names to {string} and {string}")
    public void i_update_the_user_s_names_to_and(String givenNames, String familyNames) {
        Integer userId = requireUserId();
        ResponseEntity r = apiClient.putUser(context.getAuthToken(), userId,
                Map.of("givenNames", givenNames, "familyNames", familyNames));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.OK);
        context.setLastPutResponse(r);
        Map body = (Map) r.getBody();
        assertThat(body.get("givenNames")).isEqualTo(givenNames);
        assertThat(body.get("familyNames")).isEqualTo(familyNames);
    }

    @When("I update the user's email to {string}")
    public void i_update_the_user_s_email_to(String email) {
        Integer userId = requireUserId();
        ResponseEntity r = apiClient.putUser(context.getAuthToken(), userId,
                Map.of("email", email));
        context.setLastPutResponse(r);
    }

    @When("I deactivate the user")
    public void i_deactivate_the_user() {
        Integer userId = requireUserId();
        ResponseEntity r = apiClient.deleteUser(context.getAuthToken(), userId);
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.OK);
        context.setLastPutResponse(r);
    }

    @When("I consult the user by id")
    public void i_consult_the_user_by_id() {
        Integer userId = requireUserId();
        ResponseEntity r = apiClient.getUser(context.getAuthToken(), userId);
        context.setLastGetResponse(r);
    }

    @When("I list users")
    public void i_list_users() {
        ResponseEntity r = apiClient.listUsers(context.getAuthToken());
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.OK);
        context.setLastListResponse(r);
    }

    @Then("the user is created with status 201")
    public void the_user_is_created_with_status_201() {
        // Afirmacion explicita del comportamiento ya verificado en el paso When.
    }

    @Then("the response has no password_hash, password or token")
    public void the_response_has_no_password_hash_password_or_token() {
        Map body = lastBody();
        assertThat(body.keySet()).doesNotContain("password", "passwordHash", "password_hash", "token");
    }

    @Then("the user is stored in PostgreSQL as active and non-chief")
    public void the_user_is_stored_in_postgresql_as_active_and_non_chief() {
        Integer userId = requireUserId();
        Boolean active = jdbc.queryForObject("SELECT is_active FROM task_manager.app_user WHERE user_id = ?",
                Boolean.class, userId);
        Boolean chief = jdbc.queryForObject("SELECT is_chief FROM task_manager.app_user WHERE user_id = ?",
                Boolean.class, userId);
        assertThat(active).isTrue();
        assertThat(chief).isFalse();
    }

    @Then("the response is 400")
    public void the_response_is_400() {
        assertThat(context.getLastPutResponse().getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
    }

    @Then("no user is stored in PostgreSQL")
    public void no_user_is_stored_in_postgresql() {
        Integer count = jdbc.queryForObject("SELECT count(*) FROM task_manager.app_user WHERE email = 'invalido'",
                Integer.class);
        assertThat(count).isZero();
    }

    @Then("the response is 200")
    public void the_response_is_200() {
        ResponseEntity r = context.getLastPutResponse();
        if (r == null) {
            r = context.getLastGetResponse();
        }
        if (r == null) {
            r = context.getLastListResponse();
        }
        assertThat(r).isNotNull();
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    @Then("the user's names are {string} and {string} in PostgreSQL")
    public void the_user_s_names_are_and_in_postgresql(String givenNames, String familyNames) {
        Integer userId = requireUserId();
        String g = jdbc.queryForObject("SELECT given_names FROM task_manager.app_user WHERE user_id = ?",
                String.class, userId);
        String f = jdbc.queryForObject("SELECT family_names FROM task_manager.app_user WHERE user_id = ?",
                String.class, userId);
        assertThat(g).isEqualTo(givenNames);
        assertThat(f).isEqualTo(familyNames);
    }

    @Then("the user's email is stored normalized in PostgreSQL")
    public void the_user_s_email_is_stored_normalized_in_postgresql() {
        Integer userId = requireUserId();
        String email = jdbc.queryForObject("SELECT email FROM task_manager.app_user WHERE user_id = ?",
                String.class, userId);
        assertThat(email).isEqualTo("maria.nueva@gestor.local");
    }

    @Then("the user's previous names are preserved in PostgreSQL")
    public void the_user_s_previous_names_are_preserved_in_postgresql() {
        Integer userId = requireUserId();
        String g = jdbc.queryForObject("SELECT given_names FROM task_manager.app_user WHERE user_id = ?",
                String.class, userId);
        String f = jdbc.queryForObject("SELECT family_names FROM task_manager.app_user WHERE user_id = ?",
                String.class, userId);
        assertThat(g).isEqualTo("Ana");
        assertThat(f).isEqualTo("P\u00E9rez");
    }

    @Then("the user is inactive in PostgreSQL")
    public void the_user_is_inactive_in_postgresql() {
        Integer userId = requireUserId();
        Boolean active = jdbc.queryForObject("SELECT is_active FROM task_manager.app_user WHERE user_id = ?",
                Boolean.class, userId);
        assertThat(active).isFalse();
    }

    @Then("the user row is preserved and not physically deleted")
    public void the_user_row_is_preserved_not_physically_deleted() {
        Integer userId = requireUserId();
        Integer count = jdbc.queryForObject("SELECT count(*) FROM task_manager.app_user WHERE user_id = ?",
                Integer.class, userId);
        assertThat(count).isEqualTo(1);
    }

    @Then("the response shows given names, family names, email and status")
    public void the_response_shows_given_names_family_names_email_and_status() {
        Map body = lastBody();
        assertThat(body.get("givenNames")).isNotNull();
        assertThat(body.get("familyNames")).isNotNull();
        assertThat(body.get("email")).isNotNull();
        assertThat(body.get("active")).isNotNull();
    }

    @Then("the list contains the created users")
    public void the_list_contains_the_created_users() {
        ResponseEntity r = context.getLastListResponse();
        List body = (List) r.getBody();
        assertThat(body).hasSize(3); // jefe del escenario + 2 usuarios creados
        assertThat(body).extracting(m -> ((Map) m).get("givenNames")).contains("Ana", "Luis");
        for (Object row : body) {
            assertThat(((Map) row).keySet()).doesNotContain("password", "passwordHash", "password_hash", "token");
        }
    }

    @Then("no entry exposes password_hash, password or token")
    public void no_entry_exposes_password_hash_password_or_token() {
        ResponseEntity r = context.getLastListResponse();
        List body = (List) r.getBody();
        assertThat(body).isNotNull();
        for (Object row : body) {
            assertThat(((Map) row).keySet()).doesNotContain("password", "passwordHash", "password_hash", "token");
        }
    }

    /* ---------------- helpers ---------------- */

    private Integer requireUserId() {
        Integer userId = context.getCreatedUserId();
        if (userId == null) {
            throw new IllegalStateException("No hay un usuario creado en el contexto del escenario.");
        }
        return userId;
    }

    private void assertNoSecrets(Map body) {
        assertThat(body.keySet()).doesNotContain("password", "passwordHash", "password_hash", "token");
    }

    @SuppressWarnings("unchecked")
    private Map lastBody() {
        ResponseEntity r = context.getLastPutResponse();
        if (r != null && r.getBody() != null) {
            return (Map) r.getBody();
        }
        ResponseEntity g = context.getLastGetResponse();
        if (g != null && g.getBody() != null) {
            return (Map) g.getBody();
        }
        throw new IllegalStateException("No hay respuesta de cuerpo en el contexto del escenario.");
    }
}
```

#### `AssignmentCrudSteps.java` — CRUD `task_assignment` (ASG-*)

```java
package com.hardcoders.taskmanager.bdd.steps;

// (imports omitidos por brevedad)

/**
 * Step Definitions del CRUD de {@code task_assignment} (ASG-INS-01..03, ASG-UPD-01..03,
 * ASG-DEL-01, ASG-SEL-01, ASG-SEL-02). Todas las llamadas son HTTP reales contra la API del
 * backend y la verificacion de persistencia se hace contra PostgreSQL de integracion
 * (gestor_tareas_test).
 */
public class AssignmentCrudSteps {

    @Autowired
    private Environment env;

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private ScenarioContext context;

    private ApiClient apiClient;

    @jakarta.annotation.PostConstruct
    void init() {
        int port = env.getProperty("local.server.port", Integer.class, 8080);
        this.apiClient = new ApiClient(port);
    }

    /* ==================== Given ==================== */

    @Given("a task exists for the authenticated chief's project")
    public void a_task_exists_for_the_authenticated_chiefs_project() {
        // Obtener el userId del jefe autenticado.
        Integer chiefUserId = jdbc.queryForObject(
                "SELECT user_id FROM task_manager.app_user WHERE email = ? AND is_chief = true AND is_active = true",
                Integer.class, context.getChiefEmail());
        if (chiefUserId == null) {
            throw new IllegalStateException("No se encontro usuario jefe activo para el email: " + context.getChiefEmail());
        }

        // Crear proyecto, etapa, actividad y tarea usando el jefe autenticado.
        Integer projectId = apiClient.createProject(
                context.getAuthToken(),
                "Proyecto ASG " + UUID.randomUUID(),
                "Proyecto para pruebas de asignacion",
                chiefUserId, "1000.00", "120", "Plan inicial");
        context.setProjectId(projectId);

        Integer stageId = apiClient.createStage(
                context.getAuthToken(), projectId, "Etapa ASG", null);
        context.setStageId(stageId);

        Integer activityId = apiClient.createActivity(
                context.getAuthToken(), stageId, "Actividad ASG", null);
        context.setActivityId(activityId);

        Integer taskId = apiClient.createTask(
                context.getAuthToken(), activityId, "Tarea ASG", "MEDIA", "100.00", "60");
        context.setTaskId(taskId);
    }

    @Given("an active worker exists")
    public void an_active_worker_exists() {
        String email = "worker." + UUID.randomUUID() + "@gestor.local";
        ResponseEntity r = apiClient.postUser(context.getAuthToken(),
                Map.of("email", email, "givenNames", "Worker", "familyNames", "Test", "password", "UserPass123!"));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        context.setWorkerUserId(((Number) ((Map) r.getBody()).get("userId")).intValue());
    }

    @Given("two active workers exist")
    public void two_active_workers_exist() {
        // Primer trabajador (ya puede existir del Given anterior, pero creamos dos nuevos).
        createActiveWorker("worker.a");
        createActiveWorker("worker.b");
    }

    private void createActiveWorker(String prefix) {
        String email = prefix + "." + UUID.randomUUID() + "@gestor.local";
        ResponseEntity r = apiClient.postUser(context.getAuthToken(),
                Map.of("email", email, "givenNames", prefix, "familyNames", "Test", "password", "UserPass123!"));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.CREATED);
    }

    @Given("the worker is assigned to the task")
    public void the_worker_is_assigned_to_the_task() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        ResponseEntity r = apiClient.postAssignment(context.getAuthToken(), taskId,
                Map.of("workerUserId", workerId, "reason", "Motivo de asignacion previa"));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    @Given("the worker is assigned to the task with reason {string}")
    public void the_worker_is_assigned_to_the_task_with_reason(String reason) {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        ResponseEntity r = apiClient.postAssignment(context.getAuthToken(), taskId,
                Map.of("workerUserId", workerId, "reason", reason));
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.OK);
        context.setLastPutResponse(r);
    }

    @Given("both workers are assigned to the task")
    public void both_workers_are_assigned_to_the_task() {
        // Los dos trabajadores creados en el Given anterior se asignan a la tarea.
        // Recuperamos los userId de app_user creados recientemente.
        List<Map<String, Object>> users = jdbc.queryForList(
                "SELECT user_id FROM task_manager.app_user WHERE email LIKE 'worker.%@gestor.local' ORDER BY user_id DESC LIMIT 2");
        assertThat(users).hasSize(2);
        Integer taskId = requireTaskId();
        for (Map<String, Object> row : users) {
            Integer workerId = ((Number) row.get("user_id")).intValue();
            ResponseEntity r = apiClient.postAssignment(context.getAuthToken(), taskId,
                    Map.of("workerUserId", workerId, "reason", "Motivo de asignacion"));
            assertThat(r.getStatusCode()).isEqualTo(HttpStatus.OK);
        }
    }

    /* ==================== When ==================== */

    @When("I assign the worker to the task with reason {string}")
    public void i_assign_the_worker_to_the_task_with_reason(String reason) {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        ResponseEntity r = apiClient.postAssignment(context.getAuthToken(), taskId,
                Map.of("workerUserId", workerId, "reason", reason));
        context.setLastPutResponse(r);
    }

    @When("I assign the worker to the task without a reason")
    public void i_assign_the_worker_to_the_task_without_a_reason() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        Map<String, Object> body = new java.util.LinkedHashMap<>();
        body.put("workerUserId", workerId);
        body.put("reason", null);
        ResponseEntity r = apiClient.postAssignment(context.getAuthToken(), taskId, body);
        context.setLastPutResponse(r);
    }

    @When("I assign the worker to the task with a reason of 501 characters")
    public void i_assign_the_worker_to_the_task_with_a_reason_of_501_characters() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        String longReason = "x".repeat(501);
        ResponseEntity r = apiClient.postAssignment(context.getAuthToken(), taskId,
                Map.of("workerUserId", workerId, "reason", longReason));
        context.setLastPutResponse(r);
    }

    @When("I update the assignment reason to {string}")
    public void i_update_the_assignment_reason_to(String reason) {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        ResponseEntity r = apiClient.putAssignmentReason(context.getAuthToken(), taskId, workerId,
                Map.of("reason", reason));
        context.setLastPutResponse(r);
    }

    @When("I update the assignment reason to an empty value")
    public void i_update_the_assignment_reason_to_an_empty_value() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        ResponseEntity r = apiClient.putAssignmentReason(context.getAuthToken(), taskId, workerId,
                Map.of("reason", ""));
        context.setLastPutResponse(r);
    }

    @When("I update the assignment reason to a value of {int} characters")
    public void i_update_the_assignment_reason_to_a_value_of_characters(int length) {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        String longReason = "x".repeat(length);
        ResponseEntity r = apiClient.putAssignmentReason(context.getAuthToken(), taskId, workerId,
                Map.of("reason", longReason));
        context.setLastPutResponse(r);
    }

    @When("I revoke the worker's assignment from the task")
    public void i_revoke_the_workers_assignment_from_the_task() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        ResponseEntity r = apiClient.deleteAssignment(context.getAuthToken(), taskId, workerId);
        context.setLastPutResponse(r);
    }

    @When("I consult the assignment by task and worker")
    public void i_consult_the_assignment_by_task_and_worker() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        ResponseEntity r = apiClient.getAssignment(context.getAuthToken(), taskId, workerId);
        context.setLastGetResponse(r);
    }

    @When("I list assignments of the task")
    public void i_list_assignments_of_the_task() {
        Integer taskId = requireTaskId();
        ResponseEntity r = apiClient.listAssignments(context.getAuthToken(), taskId);
        assertThat(r.getStatusCode()).isEqualTo(HttpStatus.OK);
        context.setLastListResponse(r);
    }

    /* ==================== Then ==================== */

    @Then("the assignment is created with status 200")
    public void the_assignment_is_created_with_status_200() {
        assertThat(context.getLastPutResponse().getStatusCode()).isEqualTo(HttpStatus.OK);
    }

    @Then("the response reason is normalized to {string}")
    public void the_response_reason_is_normalized_to(String expectedReason) {
        Map body = (Map) context.getLastPutResponse().getBody();
        assertThat(body).isNotNull();
        assertThat(body.get("reason")).isEqualTo(expectedReason);
    }

    @Then("the response reason is the default {string}")
    public void the_response_reason_is_the_default(String expectedReason) {
        Map body = (Map) context.getLastPutResponse().getBody();
        assertThat(body).isNotNull();
        assertThat(body.get("reason")).isEqualTo(expectedReason);
    }

    @Then("the assignment is stored in PostgreSQL with the normalized reason")
    public void the_assignment_is_stored_in_postgresql_with_the_normalized_reason() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        String reason = jdbc.queryForObject(
                "SELECT reason FROM task_manager.task_assignment WHERE task_id = ? AND worker_user_id = ?",
                String.class, taskId, workerId);
        assertThat(reason).isEqualTo("Experiencia en cimentación");
    }

    @Then("the assignment is stored in PostgreSQL with the default reason")
    public void the_assignment_is_stored_in_postgresql_with_the_default_reason() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        String reason = jdbc.queryForObject(
                "SELECT reason FROM task_manager.task_assignment WHERE task_id = ? AND worker_user_id = ?",
                String.class, taskId, workerId);
        assertThat(reason).isEqualTo("Asignación de Personal");
    }

    @Then("no assignment is stored in PostgreSQL for that worker")
    public void no_assignment_is_stored_in_postgresql_for_that_worker() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        Integer count = jdbc.queryForObject(
                "SELECT count(*) FROM task_manager.task_assignment WHERE task_id = ? AND worker_user_id = ?",
                Integer.class, taskId, workerId);
        assertThat(count).isZero();
    }

    @Then("the response reason is {string}")
    public void the_response_reason_is(String expectedReason) {
        Map body = (Map) context.getLastPutResponse().getBody();
        assertThat(body).isNotNull();
        assertThat(body.get("reason")).isEqualTo(expectedReason);
    }

    @Then("the assignment keeps the same task, worker and audit fields")
    public void the_assignment_keeps_the_same_task_worker_and_audit_fields() {
        // Verifica que la consulta individual devuelve los mismos identificadores de tarea y trabajador.
        Map body = (Map) context.getLastPutResponse().getBody();
        assertThat(body.get("taskId")).isEqualTo(requireTaskId());
        assertThat(body.get("workerUserId")).isEqualTo(requireWorkerId());
        assertThat(body.get("assignedAt")).isNotNull();
        assertThat(body.get("assignedByUserId")).isNotNull();
    }

    @Then("the assignment still has reason {string} in PostgreSQL")
    public void the_assignment_still_has_reason_in_postgresql(String expectedReason) {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        String reason = jdbc.queryForObject(
                "SELECT reason FROM task_manager.task_assignment WHERE task_id = ? AND worker_user_id = ?",
                String.class, taskId, workerId);
        assertThat(reason).isEqualTo(expectedReason);
    }

    @Then("the response is 204")
    public void the_response_is_204() {
        assertThat(context.getLastPutResponse().getStatusCode()).isEqualTo(HttpStatus.NO_CONTENT);
    }

    @Then("the assignment no longer exists in PostgreSQL")
    public void the_assignment_no_longer_exists_in_postgresql() {
        Integer taskId = requireTaskId();
        Integer workerId = requireWorkerId();
        Integer count = jdbc.queryForObject(
                "SELECT count(*) FROM task_manager.task_assignment WHERE task_id = ? AND worker_user_id = ?",
                Integer.class, taskId, workerId);
        assertThat(count).isZero();
    }

    @Then("the response shows the worker, task and reason")
    public void the_response_shows_the_worker_task_and_reason() {
        Map body = (Map) context.getLastGetResponse().getBody();
        assertThat(body).isNotNull();
        assertThat(body.get("taskId")).isEqualTo(requireTaskId());
        assertThat(body.get("workerUserId")).isEqualTo(requireWorkerId());
        assertThat(body.get("reason")).isEqualTo("Motivo de consulta");
        assertThat(body.get("workerName")).isNotNull();
    }

    @Then("the list contains both assignments")
    public void the_list_contains_both_assignments() {
        ResponseEntity r = context.getLastListResponse();
        List body = (List) r.getBody();
        assertThat(body).hasSize(2);
    }

    /* ==================== Helpers ==================== */

    private Integer requireTaskId() {
        Integer taskId = context.getTaskId();
        if (taskId == null) {
            throw new IllegalStateException("No hay una tarea en el contexto del escenario.");
        }
        return taskId;
    }

    private Integer requireWorkerId() {
        Integer workerId = context.getWorkerUserId();
        if (workerId == null) {
            throw new IllegalStateException("No hay un trabajador en el contexto del escenario.");
        }
        return workerId;
    }
}
```

#### `Hooks.java` — ciclo de vida por escenario (limpieza de BD y jefe autenticado)

```java
package com.hardcoders.taskmanager.bdd.hooks;

// (imports omitidos por brevedad)

/**
 * Hooks de ciclo de vida de escenarios Cucumber.
 * Limpia la base de datos de integración antes de cada escenario y crea un usuario
 * jefe autenticado cuyo token JWT se reutiliza en los steps del escenario.
 * No hay estado estático compartido entre escenarios.
 * Nota: sin @Component; Cucumber-Spring registra las glue classes como beans Spring.
 */
public class Hooks {

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private Environment env;

    @Autowired
    private ScenarioContext context;

    private static boolean contextInitialized = false;

    @BeforeAll
    public static void beforeAll() {
        // No hay operación de clase necesaria; el contexto Spring se carga vía CucumberSpringConfiguration.
    }

    @Before
    public void beforeScenario() {
        int port = env.getProperty("local.server.port", Integer.class, 8080);
        ApiClient apiClient = new ApiClient(port);

        // 1. Limpiar tablas en orden inverso de FK (patrón de PostgresIntegrationTest)
        jdbc.execute("DELETE FROM task_manager.task_assignment");
        jdbc.execute("DELETE FROM task_manager.task_plan_history");
        jdbc.execute("DELETE FROM task_manager.task_status_history");
        jdbc.execute("DELETE FROM task_manager.subtask");
        jdbc.execute("DELETE FROM task_manager.task");
        jdbc.execute("DELETE FROM task_manager.activity");
        jdbc.execute("DELETE FROM task_manager.stage");
        jdbc.execute("DELETE FROM task_manager.project");
        jdbc.execute("DELETE FROM task_manager.project_plan_history");
        jdbc.execute("DELETE FROM task_manager.app_user");

        // 2. Crear usuario jefe activo para autenticación
        String email = "chief.ec4." + System.currentTimeMillis() + "@gestor.local";
        String hash = passwordEncoder.encode("ChiefPass123!");
        jdbc.update(
                "INSERT INTO task_manager.app_user (email, password_hash, given_names, family_names, is_chief, is_active, created_at, updated_at) " +
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                email.toLowerCase(), hash, "Chief", "EC4", true, true, Timestamp.from(Instant.now()), Timestamp.from(Instant.now())
        );

        // 3. Login y almacenar token en el contexto de escenario
        String token = apiClient.login(email.toLowerCase(), "ChiefPass123!");
        context.setAuthToken(token);
        context.setChiefEmail(email.toLowerCase());

        // 4. Resetear estado de escenario
        context.reset();
        context.setAuthToken(token);
        context.setChiefEmail(email.toLowerCase());
    }

    @After
    public void afterScenario() {
        // No hay operación necesaria tras cada escenario; la limpieza ocurre antes del siguiente.
    }

    @AfterAll
    public static void afterAll() {
        // No hay operación de clase necesaria.
    }
}
```

---

## 6. Ejecución de pruebas

### 6.1 Resultado por escenario (19 escenarios)

Idéntico a la tabla de la sección 4 (todos PASSED, 01/12/2026, comando `mvn test -Dtest=CucumberIntegrationTest`). Fuente única de verdad: `BASE_DOCUMENTAL_EC4.md` sección 6.1.

### 6.2 Resumen consolidado

| Nivel | Planificados | Ejecutados | Aprobados | Fallados | Omitidos | Pendientes / no ejecutados | Fuente |
|---|---:|---:|---:|---:|---:|---|---|
| BDD Cucumber (19 escenarios) | 19 | 19 | 19 | 0 | 0 | 0 | salida Cucumber + surefire XML |
| Backend unitarias (Surefire) | ~343 | ~343 | ~343 | 0 | 0 | 0 | `backend/target/surefire-reports/` |
| Backend integración (`PostgresIntegrationTest`) | 44 | 44 | 44 | 0 | 0 | 0 | `backend/target/surefire-reports/` |
| Backend total (`mvn verify`) | 412 | 412 | 412 | 0 | 0 | 0 | `mvn verify` BUILD SUCCESS |
| Frontend Vitest | 377 | 377 | 377 | 0 | 0 | 0 | `npx ng test --watch=false --coverage` |
| E2E Playwright Chromium | 25 | 25 | 25 | 0 | 0 | 0 | `npx playwright test --output <temp>` |

No se contó ningún escenario dos veces por ejecución local y CI: no existe run real de GitHub Actions para esta rama. El workflow `.github/workflows/ec4-quality.yml` está definido (Etapa 5) pero no se ha disparado en GitHub (ver sección 9 y `docs/EC4/CI_EC4.md`). Todos los resultados son de **validación local**.

### 6.3 Pruebas complementarias

- `PostgresIntegrationTest`: 44 pruebas de integración (CA-USR-01..22, CA-ASG-01..19), 0 fallos.
- Vitest: 24 archivos, 377 pruebas, 0 fallos.
- Playwright E2E: 6 specs, 25 pruebas (`auth` 6, `main-flow` 1, `task-assignment` 3, `validations` 3, `user-create` 4, `user-crud` 8), 0 fallos. Salida redirigida a directorio temporal para no sobrescribir `frontend/playwright-report/index.html` (archivo protegido, 20/11/2026).

### Evidencia de la ejecución

Re-ejecución del 01/12/2026 sobre el commit `d63b422` (JDK 25.0.2, Maven 3.9.9, PostgreSQL 18.6): `19 Scenarios (19 passed)`, `123 Steps (123 passed)`; `mvn -B verify` → 412 pruebas, 0 fallos, BUILD SUCCESS.

![Ejecución Cucumber: 19 escenarios aprobados](evidencias/bdd/cucumber-19-escenarios.png)

Salida completa: `evidencias/bdd/cucumber-salida-consola.txt`. Pruebas manuales de la interfaz sobre los mismos flujos (39 casos con capturas, API y BD): `evidencias/capturas/README.md`.

---

## 7. Cobertura de pruebas

### 7.1 Herramientas y qué mide cada métrica

**Backend — JaCoCo 0.8.15** (`backend/pom.xml`): instrumenta bytecode durante `mvn verify` y ejecuta `jacoco:check`. Mide cobertura de instrucciones, líneas, ramas, métodos y complejidad sobre el código de producción ejecutado por pruebas (unitarias + integración + Cucumber).

**Frontend — Vitest 4.1.12 con proveedor v8** (`@vitest/coverage-v8`, `frontend/vitest.config.ts`): ejecuta specs de Angular y genera cobertura sobre código fuente instrumentado. Mide Statements, Branches, Functions, Lines. `@vitest/coverage-v8` es el proveedor v8; Vitest es la versión 4.x.

### 7.2 Umbrales configurados

| Nivel | Métrica | Umbral | Origen |
|---|---|---|---|
| Backend JaCoCo | LINE | ≥ 85 % | `backend/pom.xml` |
| Backend JaCoCo | BRANCH | ≥ 85 % | `backend/pom.xml` |
| Frontend Vitest/v8 | Statements | ≥ 85 % | `frontend/vitest.config.ts` |
| Frontend Vitest/v8 | Branches | ≥ 85 % | `frontend/vitest.config.ts` |
| Frontend Vitest/v8 | Functions | ≥ 85 % | `frontend/vitest.config.ts` |
| Frontend Vitest/v8 | Lines | ≥ 85 % | `frontend/vitest.config.ts` |

### 7.3 Resultados reales (fecha y SHA del reporte)

Generados en validación local del 01/12/2026 sobre la rama `Refactor-E2` (código equivalente a HEAD `d63b4220d9d213ed6d0288bfed083876bb3914b2`). `backend/target/` y `frontend/coverage/` están en `.gitignore`.

**Backend — JaCoCo (suma de `backend/target/site/jacoco/jacoco.csv`, 167 clases):**

| Métrica | Cubiertas | Total | % | Umbral | Estado |
|---|---:|---:|---:|---:|---|
| LINE | 2820 | 2964 | 95,14 % | ≥ 85 % | CUMPLE |
| BRANCH | 642 | 753 | 85,26 % | ≥ 85 % | CUMPLE |

`mvn verify` → `jacoco:check`: "All coverage checks have been met."

**Frontend — Vitest/v8 (suma de `frontend/coverage/gestor-tareas/coverage-final.json`, 28 archivos):**

| Métrica | Cubiertas | Total | % | Umbral | Estado |
|---|---:|---:|---:|---:|---|
| Statements | 3979 | 4274 | 93,09 % | ≥ 85 % | CUMPLE |
| Branches | 1207 | 1356 | 89,01 % | ≥ 85 % | CUMPLE |
| Functions | 598 | 683 | 87,55 % | ≥ 85 % | CUMPLE |
| Lines | 3090 | 3275 | 94,35 % | ≥ 85 % | CUMPLE |

Todas las métricas superan el umbral del 85 %.

### 7.4 Capturas de cobertura

**Capturas de cobertura (generadas el 29/11/2026 desde los reportes HTML locales con Chromium headless):**

- Backend JaCoCo: ![JaCoCo](evidencias/cobertura/jacoco-resumen.png)
- Frontend Vitest (v8/istanbul): ![Vitest](evidencias/cobertura/vitest-resumen.png)
- Ejecución Cucumber (19 escenarios, 123 pasos): ![Cucumber](evidencias/bdd/cucumber-19-escenarios.png) — salida completa en `evidencias/bdd/cucumber-salida-consola.txt`

Reportes de origen (rutas relativas desde `docs/EC4/`):
- JaCoCo: `../../backend/target/site/jacoco/index.html` (`jacoco.csv`, `jacoco.xml`)
- Vitest: `../../frontend/coverage/gestor-tareas/index.html` (`coverage-final.json`, `clover.xml`)

**Cobertura de código vs cantidad de pruebas:** la cobertura mide fracción de código de producción ejecutado, no el número de pruebas. Backend: 412 pruebas y JaCoCo LINE 95,14 % / BRANCH 85,26 %. Frontend: 377 pruebas Vitest y Statements 93,09 % / Lines 94,35 %.

---

## 8. Conclusiones y lecciones aprendidas

### 8.1 Conclusiones técnicas (hechos verificables)

- Los 19 escenarios BDD planificados se ejecutaron y aprobaron (19/19, 123 pasos, 0 fallos) como pruebas de integración reales contra API Spring Boot y PostgreSQL `gestor_tareas_test`.
- El CRUD completo de `app_user` y `task_assignment` quedó implementado en backend y frontend, sin añadir funcionalidades ajenas al sistema.
- Cobertura por encima del 85 % en backend (JaCoCo LINE 95,14 %, BRANCH 85,26 %) y frontend (Vitest Statements 93,09 %, Branches 89,01 %, Functions 87,55 %, Lines 94,35 %).
- 412 pruebas backend, 377 pruebas frontend y 25 pruebas E2E Playwright pasaron sin fallos en la validación local del 01/12/2026.
- La desactivación lógica (`is_active = false`) de usuarios fue necesaria por falta de permiso `DELETE` del rol `gestor_tareas_app` y FK con ON DELETE RESTRICT.
- No existe run real de GitHub Actions: el workflow `.github/workflows/ec4-quality.yml` está definido y validado sintácticamente, pero no se ha disparado en GitHub.

### 8.2 Lecciones aprendidas

- Cucumber-JVM es el framework BDD adecuado para este stack Java/Spring Boot; ReqnRoll es para C# y no aplica.
- Una prueba de integración real requiere servidor arrancado (`@SpringBootTest RANDOM_PORT`), HTTP real y base de datos aislada (`gestor_tareas_test`); los mocks de repositorio no demuestran integración.
- El aislamiento de datos por escenario (limpieza de BD en `@Before`, emails únicos) evita filtraciones entre escenarios.
- La cobertura de código es útil pero insuficiente por sí sola: cumplir umbrales no garantiza que se hayan probado todos los requisitos de negocio.
- Los guards del frontend no sustituyen la autorización en backend; cada caso de uso revalida permisos y reglas de dominio.

### 8.3 Reflexiones personales

**[REFLEXIÓN PERSONAL A VALIDAR POR CADA INTEGRANTE]** Bloque reservado para que cada integrante registre su experiencia subjetiva durante el EC4 (dificultades, resoluciones, trabajo en equipo, limitaciones pendientes). No hay evidencia objetiva en el historial para atribuir experiencias individuales; cada integrante debe completar y validar este apartado antes de la entrega.

### 8.4 Limitaciones pendientes

- Pipeline de GitHub Actions definido pero no ejecutado en GitHub (sin run real verificable).
- Validación de navegador real vía Playwright MCP no disponible en esta sesión (bitacora Etapa 3, BLOCKED); las pruebas E2E sí se ejecutaron con Playwright Test (25/25).
- Datos de prueba acumulados en `gestor_tareas_test` (emails únicos, sin colisiones; limpieza manual opcional).

---

## 9. Anexos

### 9.1 Repositorio y versión

| Ítem | Valor |
|---|---|
| URL del repositorio | https://github.com/CalebBav234/Hard_Coders_SCRUM_Gestor_de_Tareas_Personales_Release_1 |
| Rama | `Refactor-E2` |
| SHA documentada | `d63b4220d9d213ed6d0288bfed083876bb3914b2` |
| Fecha del SHA | 2026-12-01 08:47:46 -0400 |
| Estado de trabajo | Limpio, sincronizado con `origin/Refactor-E2` |
| PDFs | Se exporta a PDF para la entrega (Anexo 2) |
| Modificaciones de producto | Correcciones derivadas de las pruebas manuales del 01/12/2026 (H-01 confirmación al retirar, H-02 jefe no asignable, formato de fecha) y ajustes de interfaz (duración en días, buscador de encargado); ver `docs/EC4/evidencias/capturas/README.md` |

### 9.2 Enlaces a archivos fuente (relativos desde `docs/EC4/`)

Véase `BASE_DOCUMENTAL_EC4.md` sección 9.2 (Feature, Step Definitions, Hooks, ApiClient, ScenarioContext, CucumberIntegrationTest, CucumberSpringConfiguration, Workflow CI, Migraciones, README).

### 9.3 Enlaces a reportes de ejecución y cobertura

Véase `BASE_DOCUMENTAL_EC4.md` sección 9.3 (JaCoCo, Surefire, Cucumber, Vitest, Playwright histórico). Los reportes de `target/` y `coverage/` son artefactos locales del 01/12/2026, no versionados en Git (`.gitignore`). No existen links a runs de GitHub Actions porque el workflow no se ha disparado.

### 9.4 Documentación relacionada (docs/EC4/)

- `BASE_DOCUMENTAL_EC4.md` — documento canónico maestro.
- `BASELINE_EC4.md` — auditoría, línea base e infraestructura BDD (Etapas 0 y 1).
- `IMPLEMENTACION_EC4_BITACORA.md` — decisiones, cambios y resultados por etapa (Etapas 1 a 5).
- `REPORTE_REGRESION_EC4.md` — resultados de integración y regresión (Etapa 4).
- `CI_EC4.md` — configuración del pipeline GitHub Actions (Etapa 5).
- `informes/INFORME_EC4_INTEGRANTE_{1,2,3}.md` — informes individuales.
- `evidencias/README.md` — índice de evidencias.

### 9.5 Glosario

Véase `BASE_DOCUMENTAL_EC4.md` sección 9.5.

### 9.6 Referencias técnicas de apoyo

Véase `BASE_DOCUMENTAL_EC4.md` sección 9.6 (referencias industriales, no académicas).

### 9.7 Preguntas para la defensa (dos por integrante)

Véase `BASE_DOCUMENTAL_EC4.md` sección 9.7 (Integrante 1, 2 y 3, con respuestas basadas en código y evidencias reales).

---
*Fin del INFORME FINAL EC4.*
