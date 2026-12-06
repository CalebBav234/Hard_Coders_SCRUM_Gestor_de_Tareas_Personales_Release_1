# language: es

Característica: CRUD de asignaciones de Personal (task_assignment)

  Como Jefe o Encargado del proyecto
  Quiero asignar, editar el motivo, revocar y consultar el Personal de una tarea
  Para gestionar la ejecución de tareas (US2.3) desde la interfaz

  Regla de negocio:
    - Clave compuesta (task_id, worker_user_id).
    - Motivo opcional, varchar(500); vacío/nulo/solo blancos se normalizan al
      valor predeterminado "Asignación de Personal" tras trim.
    - El trabajador debe existir y estar activo.
    - No se permite autoasignación.
    - Solo Jefe u Encargado autorizado del proyecto puede asignar.
    - El proyecto debe estar abierto.
    - No se permite duplicidad (misma tarea y mismo trabajador).
    - La actualización solo cambia el motivo; task_id, worker_user_id,
      assigned_at y assigned_by_user_id son inmutables.

  # ================================================================
  # INSERT — Pairwise + EP + BVA
  # Códigos: ASG-INS-001 .. ASG-INS-008 (ver documentación de Etapa 4).
  # Pares factibles modelados sobre el diálogo UI: trabajador(activo) × motivo,
  # trabajador × autorización, motivo × autorización, trabajador × estado proyecto,
  # motivo × estado proyecto, trabajador × duplicidad, motivo × duplicidad,
  # autorización × estado proyecto, autorización × duplicidad, estado proyecto × duplicidad.
  # Restricciones (pares NO ejecutables desde el diálogo, documentadas):
  #   - El select solo ofrece trabajadores activos, no asignados y distintos al
  #     actor: inactivo, inexistente, ya asignado y autoasignación NO son
  #     seleccionables desde la UI (reglas de backend, cubiertas por AssignmentPolicy).
  #   - Proyecto cerrado: no ejecutado en esta matriz (códigos del plan usan
  #     proyecto abierto); declarado como factor no ejecutado.
  #   - Duplicidad: el trabajador ya asignado desaparece del select, no se puede
  #     re-seleccionar desde la UI (regla de backend, cubierta por la clave compuesta).
  # ================================================================

  @asg @insert @pairwise @ASG-INS-001
  Esquema del escenario: Asignar Personal con combinación válida (Pairwise)

    Dado que inicio sesión como Jefe
    Y existe una tarea abierta del proyecto con Personal disponible
    Cuando asigno al trabajador disponible con motivo "<motivo>"
    Entonces la asignación se crea correctamente
    Y el motivo se muestra "<motivo>"

    Ejemplos:
      | código      | motivo      |
      | ASG-INS-001 | explícito   |
      | ASG-INS-002 | vacío       |
      | ASG-INS-003 | 500         |
      | ASG-INS-008 | espacios    |

  @asg @insert @bva @ASG-INS-004
  Escenario: Motivo de 501 caracteres es rechazado (BVA máximo + 1)

    Dado que inicio sesión como Jefe
    Y existe una tarea abierta del proyecto con Personal disponible
    Cuando asigno al trabajador disponible con motivo "501"
    Entonces la asignación es rechazada con error de longitud máxima
    Y no se crea ninguna asignación

  @asg @insert @bva @ASG-INS-009
  Escenario: Motivo de 1 caracter se acepta (BVA mínimo)

    Dado que inicio sesión como Jefe
    Y existe una tarea abierta del proyecto con Personal disponible
    Cuando asigno al trabajador disponible con motivo "1"
    Entonces la asignación se crea correctamente
    Y el motivo se muestra "1"

  @asg @insert @bva @ASG-INS-010
  Escenario: Motivo de 499 caracteres se acepta (BVA máximo - 1)

    Dado que inicio sesión como Jefe
    Y existe una tarea abierta del proyecto con Personal disponible
    Cuando asigno al trabajador disponible con motivo "499"
    Entonces la asignación se crea correctamente
    Y el motivo se muestra "499"

  @asg @insert @ep @ASG-INS-007
  Escenario: Personal sin autorización no puede asignar

    Dado que inicio sesión como Personal
    Y existe una tarea abierta del proyecto con Personal disponible
    Cuando abro el área de trabajo del proyecto
    Entonces el botón de asignar no está visible
    Y no se puede abrir el diálogo de asignación

  # ================================================================
  # UPDATE — una única dimensión editable (motivo); EP + BVA completa.
  # Pairwise 2-way NO es aplicable: no hay factores independientes reales
  # además del motivo (documentado en la sección de degeneración).
  # Códigos: ASG-UPD-001 .. ASG-UPD-005.
  # ================================================================

  @asg @update @ep @ASG-UPD-001
  Escenario: Actualizar motivo con texto válido

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba con motivo "Motivo original"
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Y edito el motivo a "Motivo actualizado"
    Entonces el motivo se actualiza con "Motivo actualizado"
    Y la identidad y auditoría de la asignación se conservan

  @asg @update @ep @ASG-UPD-002
  Escenario: Motivo vacío se normaliza al valor predeterminado al actualizar

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba con motivo "Motivo vigente"
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Y edito el motivo a "vacío"
    Entonces el motivo se muestra como "Asignación de Personal"
    Y la identidad y auditoría de la asignación se conservan

  @asg @update @bva @ASG-UPD-003
  Escenario: Motivo de 500 caracteres se acepta al actualizar (BVA máximo)

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba con motivo "Motivo vigente"
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Y edito el motivo a "500"
    Entonces el motivo se actualiza con "500"
    Y la identidad y auditoría de la asignación se conservan

  @asg @update @bva @ASG-UPD-004
  Escenario: Motivo de 501 caracteres es rechazado y se conserva el previo (BVA máximo + 1)

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba con motivo "Motivo vigente"
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Y edito el motivo a "501"
    Entonces la actualización es rechazada con error de longitud máxima
    Y el motivo se conserva como "Motivo vigente"
    Y la identidad y auditoría de la asignación se conservan

  @asg @update @bva @ASG-UPD-006
  Escenario: Motivo de 1 caracter se acepta al actualizar (BVA mínimo)

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba con motivo "Motivo vigente"
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Y edito el motivo a "1"
    Entonces el motivo se actualiza con "1"
    Y la identidad y auditoría de la asignación se conservan

  @asg @update @bva @ASG-UPD-007
  Escenario: Motivo de 499 caracteres se acepta al actualizar (BVA máximo - 1)

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba con motivo "Motivo vigente"
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Y edito el motivo a "499"
    Entonces el motivo se actualiza con "499"
    Y la identidad y auditoría de la asignación se conservan

  @asg @update @ep @ASG-UPD-005
  Escenario: Motivo solo espacios se normaliza al valor predeterminado al actualizar

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba con motivo "Motivo vigente"
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Y edito el motivo a "espacios"
    Entonces el motivo se muestra como "Asignación de Personal"
    Y la identidad y auditoría de la asignación se conservan

  # ================================================================
  # DELETE — solo Happy Path
  # Código: ASG-DEL-001.
  # ================================================================

  @asg @delete @happy-path @ASG-DEL-001
  Escenario: Revocar una asignación existente desde la UI

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba
    Cuando abro las asignaciones de la tarea
    Y revoco al trabajador "Trabajador Uno"
    Y confirmo la revocación
    Entonces la asignación desaparece del listado
    Y el sistema confirma la revocación
    Y la asignación no reaparece tras recargar el diálogo

  # ================================================================
  # SELECT — solo Happy Path
  # Códigos: ASG-SEL-LIST-001, ASG-SEL-DETAIL-001.
  # ================================================================

  @asg @select @happy-path @ASG-SEL-LIST-001
  Escenario: Visualizar listado de asignaciones de una tarea

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba
    Cuando abro las asignaciones de la tarea
    Entonces el listado muestra el trabajador asignado
    Y cada fila muestra trabajador, motivo y datos de auditoría

  @asg @select @happy-path @ASG-SEL-DETAIL-001
  Escenario: Abrir detalle individual de una asignación existente

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Entonces el detalle muestra trabajador, tarea, motivo y auditoría
    Y el motivo coincide con el asignado
