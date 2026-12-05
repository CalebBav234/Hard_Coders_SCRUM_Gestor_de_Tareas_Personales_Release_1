# Evidencias de pruebas manuales — EC4

**Fecha:** 01/12/2026 · **Rama:** `Refactor-E2` · **Entorno:** backend local `:8081` (BD de desarrollo `gestor_tareas`), frontend `ng serve` `:4200`.

**Método:** los casos de la guía de pruebas manuales se ejecutaron sobre la aplicación real. La interfaz se manejó con Playwright (Chromium, ventana de 1440×900) y cada captura se tomó en el momento en que se comprobó el resultado esperado. En cada paso se verificó además la respuesta HTTP del backend. Las pruebas por API (sección 6) y la verificación en base de datos se guardaron como texto.

Datos creados para las pruebas (prefijo `MANUAL-`): proyecto `MANUAL-Proyecto EC4 Evidencias` → `MANUAL-Etapa` → `MANUAL-Actividad` → `MANUAL-Tarea` → `MANUAL-Subtarea`; usuarios `maria.nueva@gestor.local` (creada como Ana, id 16) y `luis.manual@gestor.local` (id 17, desactivado).

**Resultado global: 39 casos ejecutados (incluidos los extra).** En la primera pasada aprobaron 38 y T-03b pasó solo en parte. Se registraron **2 hallazgos funcionales** (H-01, H-02) y 3 observaciones. H-01, H-02, O-02 y O-03 se **corrigieron el mismo día** y se volvieron a verificar en la app (capturas `*_corregido_*`), con lo que quedan **39/39 aprobados**. Los 19 escenarios BDD tienen su caso manual equivalente y todos se comportan como el escenario.

## 1. Autenticación

| Caso | Captura | Resultado |
|---|---|---|
| — | `01_A-00_pantalla_login.png` | Pantalla de inicio de sesión |
| A-01 | `01_A-01_login_jefe_menu_usuarios.png` | ✅ El Jefe entra (va a *Mis tareas*, la ruta `/`) y ve el menú **Usuarios** |
| A-02 | `01_A-02_login_inactivo_rechazado.png` | ✅ "Tu usuario está inactivo. Contacta al administrador." (HTTP 403) |
| A-03 | `01_A-03a_login_personal_sin_menu_usuarios.png`, `01_A-03b_personal_acceso_users_bloqueado.png` | ✅ Personal no ve el menú Usuarios y `/users` lo redirige a `/` |
| A-04 | `01_A-04_credenciales_invalidas.png` | ✅ "Correo o contraseña incorrectos." (HTTP 401) |

## 2. Proceso principal PP-01 (jerarquía)

| Caso | Captura | Resultado |
|---|---|---|
| PP-01.1 | `02_PP-01.1a_formulario_nuevo_proyecto.png`, `02_PP-01.1b_proyecto_creado_en_lista.png` | ✅ POST 201, el proyecto aparece en la lista |
| PP-01.2 | `02_PP-01.2_etapa_creada.png` | ✅ Etapa creada en la WBS |
| PP-01.3 | `02_PP-01.3_actividad_creada.png` | ✅ Actividad creada bajo la etapa |
| PP-01.4 | `02_PP-01.4_tarea_creada.png` | ✅ Tarea de prioridad MEDIA creada (POST 201) |
| PP-01.5 | `02_PP-01.5_subtarea_creada.png` | ✅ Subtarea creada (POST 201, contador "Subtareas 1") |
| PP-01.6 | `02_PP-01.6_jerarquia_persiste_tras_recarga.png`, `02_PP-01.6b_estructura_tras_recarga.png` | ✅ Tras recargar, la jerarquía sigue completa; confirmado en BD (`06_bd_verificacion.txt`) |

## 3. CRUD `app_user`

| Caso | BDD | Captura | Resultado |
|---|---|---|---|
| U-01 | USR-INS-01 | `03_U-01a_formulario_crear_ana.png`, `03_U-01b_usuario_ana_creado.png` | ✅ 201, Activo, rol Personal, la respuesta no incluye contraseña |
| U-02 | USR-INS-02 | `03_U-02_usuario_luis_creado.png` | ✅ 201, segundo usuario distinto |
| U-03 | USR-INS-03 | `03_U-03_email_invalido_rechazado.png` | ✅ Error de validación, 0 peticiones POST enviadas |
| U-03b | extra | `03_U-03b_email_duplicado_rechazado.png` | ✅ 400 "El correo ya está registrado" |
| U-04 | USR-SEL-02 | `03_U-04_listado_usuarios.png` | ✅ Listado sin contraseñas ni hashes |
| U-05 | USR-SEL-01 | `03_U-05_detalle_usuario_ana.png` | ✅ Detalle completo con "No se muestran credenciales, contraseñas ni tokens." |
| U-05b | extra | `03_U-05b_usuario_inexistente.png` | ✅ "No se encontró el usuario solicitado." |
| U-06 | USR-UPD-01 | `03_U-06_editar_nombres_ok.png` | ✅ Nombre cambiado a María MANUAL-López |
| U-07 | USR-UPD-02 | `03_U-07_email_normalizado_minusculas.png` | ✅ `MARIA.NUEVA@GESTOR.LOCAL` se guarda como `maria.nueva@gestor.local` |
| U-08 | USR-UPD-03 | `03_U-08a_editar_email_invalido_rechazado.png`, `03_U-08a2_datos_intactos_tras_error.png` | ✅ Error de validación, 0 PUT enviados, datos intactos |
| U-08b | extra | `03_U-08b_formulario_edicion_sin_password.png` | ✅ El formulario de edición no tiene campo de contraseña |
| U-09 | USR-DEL-01 | `03_U-09_1_dialogo_confirmar_desactivar.png`, `03_U-09_2_luis_inactivo.png` | ✅ Confirmación y luego estado **Inactivo** con "Ya inactivo"; en BD la fila sigue con `is_active = f` |
| U-09b | extra | `03_U-09b_luis_no_puede_iniciar_sesion.png` | ✅ El usuario desactivado no puede iniciar sesión |
| U-09c | extra | `03_U-09c_cancelar_no_cambia.png` | ✅ Cancelar no cambia nada |

## 4. CRUD `task_assignment`

| Caso | BDD | Captura | Resultado |
|---|---|---|---|
| — | — | `04_T-00_dialogo_asignar_vacio.png` | Diálogo de asignación sin asignaciones |
| T-01 | ASG-INS-01 | `04_T-01a_asignar_pedro_motivo_con_espacios.png`, `04_T-01b_pedro_asignado_motivo_sin_espacios.png` | ✅ `"  Experiencia en cimentación  "` se guarda sin los espacios sobrantes |
| T-02 | ASG-INS-02 | `04_T-02_luis_asignado_motivo_por_defecto.png` | ✅ Con motivo vacío se guarda "Asignación de Personal" |
| T-03 | ASG-INS-03 | `04_T-03_motivo_501_cortado_a_500.png` | ✅ La UI corta el texto a 500 caracteres; el backend responde 400 (ver `06_api_pruebas_sec6.txt`) |
| T-03b | extra | `04_H-02_corregido_jefe_no_aparece_como_asignable.png` | ✅ No aparecen los usuarios inactivos (Iván Soto, Luis MANUAL-Gómez) ni el propio usuario (tras corregir H-02) |
| T-04 | ASG-SEL-02 | `04_T-04_listado_asignaciones.png` | ✅ Lista con trabajador, "asignado por" y motivo (la fecha se ve en el detalle) |
| T-05 | ASG-SEL-01 | `04_T-05_detalle_asignacion.png` | ✅ Trabajador, asignado por, fecha (`1 dic de 2026, 8:11 a. m.`, tras corregir O-02) y motivo |
| T-06 | ASG-UPD-01 | `04_T-06a_editar_motivo.png`, `04_T-06b_motivo_actualizado_fecha_igual.png` | ✅ PUT 200, motivo nuevo; fecha y "asignado por" sin cambios |
| T-07 | ASG-UPD-02 | `04_T-07_motivo_vacio_vuelve_a_defecto.png` | ✅ Con motivo vacío vuelve a "Asignación de Personal" |
| T-08 | ASG-UPD-03 | `04_T-08_editar_motivo_501_cortado_a_500.png` | ✅ La UI corta a 500; el backend responde 400 y conserva el motivo anterior (API) |
| T-09 | ASG-DEL-01 | `04_T-09a_confirmar_retiro.png`, `04_T-09b_luis_retirado.png`, `04_H-01_corregido_1..3_*.png` | ✅ "¿Retirar esta asignación?" y luego la asignación desaparece; el contador baja a 1. Tras corregir H-01, el botón del listado también pide confirmación |
| T-09b | extra | `04_T-09c_tras_recarga_sigue_retirado.png` | ✅ Tras recargar sigue retirada |
| T-10 | extra | `04_T-10_personal_ve_tarea_sin_boton_asignar.png` | ✅ Personal ve la tarea asignada sin el botón 👥 Asignar |

## 5. Regresión

| Caso | Captura | Resultado |
|---|---|---|
| R-01 | `05_R-01a_tarea_antes.png`, `05_R-01b_tarea_activada.png`, `05_R-01c_subtareas_de_la_tarea.png` | ✅ La tarea pasa de INACTIVA a ACTIVA (corre el cronómetro) y la subtarea aparece |
| R-02 | `05_R-02_historial.png` | ✅ El historial carga sin errores |
| R-03 | — | ✅ Solo aparecen en consola los errores HTTP provocados a propósito (401, 403, 400, 404); no hay excepciones JavaScript |

## 6. API y base de datos

- `06_api_pruebas_sec6.txt`: listado y detalle de usuarios sin campos de contraseña; PUT/POST con email inválido → 400 con los datos intactos; motivo de 501 caracteres → 400 en POST y PUT, con el motivo anterior intacto; Personal intentando asignar → 403; sin token → 401.
- `06_bd_verificacion.txt`: la jerarquía PP-01 está completa en BD; `luis.manual` sigue existiendo con `is_active = f` (baja lógica).

## Hallazgos

| ID | Caso | Qué pasó | Esperado | Severidad | Estado | Evidencia |
|---|---|---|---|---|---|---|
| H-01 | T-09 | En el listado de asignaciones, el botón **Retirar** borraba la asignación al instante (DELETE 204) **sin confirmación**. La confirmación solo aparecía entrando por *Ver detalle → Retirar asignación*. | Que todo retiro pida confirmación | Media | ✅ **Corregido:** el botón del listado abre la misma confirmación; se eliminó el método `unassign()`, que borraba directo. Hay un test nuevo y la verificación en la app: la confirmación aparece, *Cancelar* no envía DELETE y *Confirmar retiro* devuelve 204 | Antes: `04_H-01_antes_*.png` · Después: `04_H-01_corregido_1..3_*.png` |
| H-02 | T-03b | El selector "Trabajador" ofrecía al propio usuario logueado ("Julia Mendoza (Jefe)") y el backend lo rechazaba con 403 "No puedes asignarte trabajo a ti mismo". | Que el propio usuario no aparezca como asignable | Baja | ✅ **Corregido:** `availableWorkers` excluye al usuario de la sesión (`AuthService.user()`). Test nuevo y verificado en la app | Antes: `04_H-02_antes_*.png` · Después: `04_H-02_corregido_*.png` |
| O-01 | — | La BD de desarrollo tiene usuarios y proyectos sobrantes de corridas e2e anteriores ("Dup User" ×5, "Usuario E2E Prueba Cinco" ×5, "Proyecto UI …"), y aparecen en las capturas. | BD de desarrollo limpia | Baja (datos) | ⏸ **Abierto:** son datos, no código. Vienen de los e2e `main-flow`, `task-assignment` y `validations`, que usan las credenciales de la BD de desarrollo (a diferencia de `user-crud`, que usa `gestor_tareas_test`) | `03_U-04_*.png` |
| O-02 | T-05 | La fecha del detalle se mostraba en formato inglés (`12/1/26, 8:11 AM`) porque el `DatePipe` usaba el locale `en-US`. | Formato en español | Cosmética | ✅ **Corregido:** se usa `Intl.DateTimeFormat('es-BO')`, igual que en proyectos e historial | `04_T-05_detalle_asignacion.png` |
| O-03 | — | Código muerto: `assignment-dialog.html/.css` y `task-list.html/.css` (más un `.issue2-backup`) no se usaban porque los componentes tienen template y estilos inline; además existía el getter duplicado con errata `availableWorkerss`. | Eliminar código no usado | Cosmética | ✅ **Corregido:** archivos y getter eliminados | — |

**Verificación tras las correcciones y mejoras (01/12/2026):** `ng test --coverage` da 24 archivos y **377 pruebas** (359 originales + 3 de regresión de H-01/H-02/O-02 + 15 de las mejoras M-01/M-02), con cobertura St 93,09 % · Br 89,01 % · Fu 87,55 % · Li 94,35 % (todas ≥ 85 %). `npm run build` compila correctamente; los avisos de presupuesto de tamaño (bundle inicial y CSS de `task-history`/`task-list`) ya existían antes de estos cambios. El backend no cambió (412 pruebas, JaCoCo LINE 95,14 % / BRANCH 85,26 %).

## 7. Mejoras solicitadas tras las pruebas (01/12/2026)

| ID | Mejora | Captura | Resultado |
|---|---|---|---|
| M-01 | **Duración del proyecto en días.** Los formularios de *Nuevo proyecto* y *Editar plan* piden "Duración estimada (días)" (admite decimales, p. ej. 2,5; máximo 3650) y muestran debajo las horas de trabajo equivalentes. La lista y el historial del plan muestran "15 días". La API y la BD **siguen guardando minutos**: 1 día = jornada de 8 h = 480 min (constante `WORKDAY_MINUTES`, la misma convención de "horas de jornada" de las tareas). Al replanificar sin tocar la duración se conservan los minutos originales, así que un plan antiguo que no cae en días exactos no cambia. | `07_N-01a_buscador_encargado_y_duracion_en_dias.png`, `07_N-01b_proyecto_muestra_15_dias.png`, `07_N-03_sin_coincidencias_y_duracion_fuera_de_rango.png` | ✅ 15 días → POST con `estimatedDurationMinutes: 7200`; la tarjeta muestra "15 días"; 4000 días se rechaza con "Entre 0 y 3650 días" |
| M-02 | **Buscador de encargado.** Sobre el desplegable de *Encargado* (nuevo proyecto) y de *Nuevo Encargado* (delegar) hay un campo "Buscar" que filtra por nombre o correo, sin distinguir tildes ni mayúsculas ("maria" encuentra "María"; "jefe" encuentra al Jefe). La selección siempre corresponde a lo buscado: si queda un único resultado se elige ese (aunque antes hubiera otro elegido); si el elegido deja de coincidir, se deselecciona; si no hay resultados, el desplegable dice "Sin coincidencias". Cuando hay homónimos, la opción muestra también el correo ("Dup User — …@test.local") y se puede buscar por él. | `07_N-01a_*.png` ("vaca" → Luis Vaca), `07_N-02_buscador_en_delegacion.png` (homónimos distinguidos por correo), `07_N-03_*.png` ("vaca" → "zzz" → sin selección) | ✅ Verificado en la app: "pedro" → Pedro Rojas; borrar y "ana" → Ana Paz (sin restos del anterior); el correo de un "Dup User" elige a ese y no al primero |

**Otras correcciones de la misma tanda:**
- Se eliminó un token de SonarQube que estaba versionado en `frontend/sonar-project.properties`; el escaneo ya lo recibe por la variable `SONAR_TOKEN` (`scripts/sonar/Invoke-SonarScan.ps1`).
- Se eliminaron los 20 `.html`/`.css` de `src/app` que ningún componente usaba (todos tienen template y estilos inline) y el backup `e2e/tasks/main-flow.spec.ts.bak`.
