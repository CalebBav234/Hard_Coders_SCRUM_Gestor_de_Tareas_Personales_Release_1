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
  # Códigos: ASG-INS-001 .. ASG-INS-018 (ver documentación de Etapa 4).
  # Modelo Pairwise (factores ejecutables desde la UI, todos válidos):
  #   motivo{explícito, vacío, espacios, 500}
  #   × estado_proyecto{Planificado, En ejecución, En pausa}  (estados abiertos)
  #   × actor{Jefe, Encargado}            (Jefe, o Encargado no-Jefe del proyecto)
  #   × personal_previo{ninguno, otro}    (la tarea ya tiene otro Personal asignado)
  # 4·3 + 4·2 + 4·2 + 3·2 + 3·2 + 2·2 = 44 pares; cobertura 100 % en 12 casos
  # (verificado con docs/GCS-1RA-INSTANCIA/evidencias/pairwise/verificar_pares.py).
  # Restricciones (niveles NO ejecutables desde el diálogo, documentadas):
  #   - El select solo ofrece trabajadores activos, no asignados y distintos al
  #     actor: inactivo, inexistente, ya asignado y autoasignación NO son
  #     seleccionables desde la UI (reglas de backend, cubiertas por AssignmentPolicy).
  #   - Proyecto cerrado (Finalizado/Cancelado): la UI oculta "Asignar"; es una
  #     partición inválida, no un nivel de la matriz de combinaciones válidas.
  #   - Duplicidad: el trabajador ya asignado desaparece del select, no se puede
  #     re-seleccionar desde la UI (regla de backend, cubierta por la clave compuesta).
  # ================================================================

  @asg @insert @ASG-INS-001
  Esquema del escenario: Asignar Personal con combinación válida (Pairwise + BVA)

    Dado que existe una tarea en un proyecto "<estado_proyecto>" a cargo del "<actor>" con Personal previo "<personal_previo>"
    Y que inicio sesión como el "<actor>" del proyecto
    Cuando asigno al trabajador disponible con motivo "<motivo>"
    Entonces la asignación se crea correctamente
    Y el motivo se muestra "<motivo>"
    Y la tarea conserva el Personal previo "<personal_previo>" junto al nuevo asignado

    @pairwise
    Ejemplos: Combinaciones válidas (Pairwise)
      | código      | motivo    | estado_proyecto | actor     | personal_previo |
      | ASG-INS-001 | explícito | Planificado     | Jefe      | ninguno         |
      | ASG-INS-011 | explícito | En ejecución    | Encargado | otro            |
      | ASG-INS-012 | explícito | En pausa        | Jefe      | otro            |
      | ASG-INS-002 | vacío     | Planificado     | Encargado | otro            |
      | ASG-INS-013 | vacío     | En ejecución    | Jefe      | ninguno         |
      | ASG-INS-014 | vacío     | En pausa        | Encargado | ninguno         |
      | ASG-INS-008 | espacios  | Planificado     | Jefe      | otro            |
      | ASG-INS-015 | espacios  | En ejecución    | Encargado | ninguno         |
      | ASG-INS-016 | espacios  | En pausa        | Encargado | otro            |
      | ASG-INS-003 | 500       | Planificado     | Encargado | ninguno         |
      | ASG-INS-017 | 500       | En ejecución    | Jefe      | otro            |
      | ASG-INS-018 | 500       | En pausa        | Jefe      | ninguno         |

    @bva
    Ejemplos: Límites válidos del motivo (BVA)
      | código      | motivo | estado_proyecto | actor | personal_previo |
      | ASG-INS-009 | 1      | En ejecución    | Jefe  | ninguno         |
      | ASG-INS-010 | 499    | En ejecución    | Jefe  | ninguno         |

  @asg @insert @bva @ASG-INS-004
  Escenario: Motivo de 501 caracteres es rechazado (BVA máximo + 1)

    Dado que inicio sesión como Jefe
    Y existe una tarea abierta del proyecto con Personal disponible
    Cuando asigno al trabajador disponible con motivo "501"
    Entonces la asignación es rechazada con error de longitud máxima
    Y no se crea ninguna asignación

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

  @asg @update @ASG-UPD-001
  Esquema del escenario: Actualizar el motivo con un valor válido (EP + BVA)

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba con motivo "<motivo_previo>"
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Y edito el motivo a "<motivo_nuevo>"
    Entonces el motivo se actualiza con "<motivo_nuevo>"
    Y la identidad y auditoría de la asignación se conservan

    @ep
    Ejemplos: Partición válida (EP)
      | código      | motivo_previo   | motivo_nuevo       |
      | ASG-UPD-001 | Motivo original | Motivo actualizado |

    @bva
    Ejemplos: Límites válidos del motivo (BVA)
      | código      | motivo_previo  | motivo_nuevo |
      | ASG-UPD-006 | Motivo vigente | 1            |
      | ASG-UPD-007 | Motivo vigente | 499          |
      | ASG-UPD-003 | Motivo vigente | 500          |

  @asg @update @ep @ASG-UPD-002
  Esquema del escenario: Motivo vacío o en blanco se normaliza al valor predeterminado al actualizar

    Dado que inicio sesión como Jefe
    Y existe una asignación de prueba con motivo "Motivo vigente"
    Cuando abro las asignaciones de la tarea
    Y abro el detalle del trabajador "Trabajador Uno"
    Y edito el motivo a "<motivo_nuevo>"
    Entonces el motivo se muestra como "Asignación de Personal"
    Y la identidad y auditoría de la asignación se conservan

    Ejemplos:
      | código      | motivo_nuevo |
      | ASG-UPD-002 | vacío        |
      | ASG-UPD-005 | espacios     |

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
