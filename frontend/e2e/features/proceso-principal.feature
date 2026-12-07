# language: es

Característica: Gestión del proceso principal

  Como Jefe del sistema
  Quiero crear la estructura de trabajo de un proyecto
  Para organizar las actividades y tareas del equipo

  @proceso_principal @happy-path
  Esquema del escenario: Crear una jerarquía de trabajo completa mediante la interfaz

    Dado que he iniciado sesión como Jefe
    Cuando creo el proyecto "<proyecto>" con presupuesto "<presupuesto>" Bs y duración de "<duración>" días
    Y creo la etapa "<etapa>" dentro del proyecto
    Y creo la actividad "<actividad>" dentro de la etapa
    Y creo la tarea "<tarea>" de "<horas>" h, "<presupuesto_tarea>" Bs y prioridad "<prioridad>" en la actividad
    Y creo la subtarea "<subtarea>" de la tarea
    Entonces la jerarquía completa debe mostrarse en la UI
    Y al recargar la página la jerarquía debe persistir

    # Cada fila es una entrada válida distinta: nombres, montos, duraciones y prioridad.
    # A los nombres se les añade un sufijo único en tiempo de ejecución para poder re-ejecutar.
    Ejemplos: Tres entradas Happy Path
      | conjunto | proyecto   | presupuesto | duración | etapa   | actividad   | tarea   | horas | presupuesto_tarea | prioridad | subtarea   |
      | PP-01    | Proyecto A | 1000.00     | 5        | Etapa A | Actividad A | Tarea A | 2.0   | 500.00            | Alta      | Subtarea A |
      | PP-02    | Proyecto B | 25000.50    | 30       | Etapa B | Actividad B | Tarea B | 8.5   | 12000.25          | Media     | Subtarea B |
      | PP-03    | Proyecto C | 150000.00   | 90       | Etapa C | Actividad C | Tarea C | 40.0  | 75000.00          | Baja      | Subtarea C |
