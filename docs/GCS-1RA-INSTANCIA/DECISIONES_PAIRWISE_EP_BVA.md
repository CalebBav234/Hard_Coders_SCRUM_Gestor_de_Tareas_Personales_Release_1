# Decisiones Pairwise, EP y BVA

**Gestion de Calidad — 1ra Instancia — Etapa 1: Diseño BDD, Pairwise y arquitectura POM**  
**Proyecto:** Gestor de Tareas Personales — Release 1  
**Rama:** `Refactor-E2`  
**Fecha:** 05/12/2026  
**Idioma:** Espanol  

---

## 1. Metodo para verificar la cobertura de pares (Pairwise)

Se sigue la referencia técnica NIST SP 800-142 (Kuhn, Kacker y Lei, *Practical Combinatorial Testing*) para el diseno de pruebas combinatorias Pairwise (2-way).

**Regla de aceptacion:** una matriz se considera Pairwise valida solo si, para cada par de valores de cada par de factores del modelo, existe al menos un caso de prueba que contenga esa combinacion, considerando restricciones y combinaciones imposibles (no se generan combinaciones invalidas por restricciones de negocio).

**Procedimiento determinista (no aleatorio):**
1. Identificar los factores de entrada reales del campo/operacion, derivados del codigo de backend, DTO, validaciones y restricciones de base de datos (no se suponen validaciones inexistentes).
2. Para cada factor, definir los niveles (valores / particiones / limites).
3. Generar una matriz de casos determinista que cubra todos los pares factor-valor al menos una vez.
4. Verificar con un script/herramienta que cada par aparezca al menos una vez (verificador de cobertura de pares).
5. Guardar el modelo, las restricciones, los casos generados y el verificador como evidencia (`docs/GCS-1RA-INSTANCIA/evidencias/pairwise/`).

**No se acepta** una tabla como Pairwise solo porque contenga varias filas. Debe demostrarse la cobertura de pares.

---

## 2. Separacion de tecnicas

| Tecnica | Alcance | Aplicacion |
|---|---|---|
| Pairwise | Combinaciones de pares entre factores independientes | INSERT y UPDATE de ambas tablas, cuando haya >= 2 factores independientes |
| Particion de Equivalencia (EP) | Cubrir cada particion valida e invalida de cada atributo | Todos los atributos de entrada de INSERT y UPDATE |
| Analisis de Valor Limite (BVA) | Cubrir valores alrededor de cada frontera (min-1, min, min+1, max-1, max, max+1) | Campos con limites numericos o de longitud verificados en codigo/DB |

Se evita mezclar varios datos invalidos en un solo caso si eso impide identificar la causa del rechazo, salvo que exista un objetivo explícito de interaccion y el resultado esperado este definido.

---

## 3. Caso especial: `task_assignment` UPDATE

**Analisis de factores reales:**
- El endpoint `PUT /api/tasks/{taskId}/assignments/{workerUserId}` permite modificar **unicamente** el campo `reason` (motivo de asignacion).
- Los campos `task_id`, `worker_user_id`, `assigned_at`, `assigned_by_user_id` son inmutables (claves compuestas y campos de auditoria). No se incluyen como factores artificiales del payload de actualizacion (prohibido por el plan, seccion 11.2).
- No hay factores de contexto independientes y legítimos que varíen de forma independiente en el payload de UPDATE.

**Conclusión:** Pairwise se degenera a una **unica dimensión de entrada** (`reason`). No existe un Pairwise 2-way genuino para `task_assignment` UPDATE porque no hay un segundo factor independiente real.

**Decisión documentada:** No se falsifica cobertura Pairwise inventando campos. Se aplica **EP + BVA de forma completa** sobre `reason`:
- Particiones validas: texto válido 1..500 caracteres.
- Particiones invalidas: vacío, nulo, solo espacios en blanco, >500 caracteres.
- BVA alrededor de los límites verificados en codigo: 0 (vacío → default), 1 carácter, 499, 500 (máximo), 501 (máximo+1).
- Valor predeterminado: `Asignación de Personal` (DEFAULT_REASON).
- Normalización: trim de espacios al inicio y final; vacío/nulo/solo-blancos → default.
- Verificacion de inmutables: `task_id`, `worker_user_id`, `assigned_at`, `assigned_by_user_id` permanecen iguales tras el UPDATE.

Si en una etapa futura se identifica un segundo factor independiente real (por ejemplo, el estado anterior del motivo cambia el comportamiento verificable de preservacion ante rechazo), se podria proponer como factor de estado con justificación funcional.

---

## 4. Factores y matrices planificadas (etapas 3 y 4)

Las matrices detalladas se encuentran en el plan de implementacion (`docs/GCS-1RA-INSTANCIA/ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md`, secciones 21-29):

- `app_user` INSERT: Email, Nombres, Apellidos, Contraseña (con unicidad, longitudes, formato).
- `app_user` UPDATE: Email, Nombres, Apellidos (sin mass assignment de `is_chief`, `is_active`, `password_hash`, `password`).
- `task_assignment` INSERT: Trabajador, Motivo, Autorizacion, Estado del proyecto, Duplicidad (con PK compuesta).
  - **Implementado (07/12/2026):** como trabajador, duplicidad y estado cerrado no son seleccionables desde la UI, la matriz ejecutada usa motivo (4) × estado del proyecto abierto (3) × actor Jefe/Encargado (2) × Personal previo (2): 12 casos, 44/44 pares. Ver `IMPLEMENTACION_ETAPA_4_TASK_ASSIGNMENT.md`, adenda del 07/12.
- `task_assignment` UPDATE: unica dimensión `reason` (EP + BVA, ver sección 3).

Cada matriz incluye: codigo, factor, valores/particiones, limites, resultado esperado, y verificacion de cobertura de pares.

---

## 5. Evidencias requeridas

Para cada etapa de automatizacion (3 y 4), se guarda en `docs/GCS-1RA-INSTANCIA/evidencias/pairwise/`:
1. Modelo de factores y niveles (tabla).
2. Restricciones y combinaciones imposibles.
3. Matriz de casos generados (determinista).
4. Resultado del verificador de cobertura de pares (cada par cubierto al menos una vez).
5. Justificacion de particiones EP y limites BVA.
6. Para `task_assignment` UPDATE: documentacion de la degeneración a una sola dimensión.
