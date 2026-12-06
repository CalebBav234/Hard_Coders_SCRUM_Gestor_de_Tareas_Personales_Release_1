# language: es

Característica: Gestión del proceso principal

  Como Jefe del sistema
  Quiero crear la estructura de trabajo de un proyecto
  Para organizar las actividades y tareas del equipo

  @proceso_principal @happy-path
  Esquema del escenario: Crear una jerarquía de trabajo completa mediante la interfaz

    Dado que he iniciado sesión como Jefe
    Cuando creo un proyecto con los datos de "<proyecto>"
    Y creo la etapa "<etapa>" dentro del proyecto
    Y creo la actividad "<actividad>" dentro de la etapa
    Y creo la tarea "<tarea>" en la actividad
    Y creo la subtarea "<subtarea>" de la tarea
    Entonces la jerarquía completa debe mostrarse en la UI
    Y al recargar la página la jerarquía debe persistir

    Ejemplos: Tres entradas Happy Path
      | conjunto | proyecto | etapa   | actividad | tarea   | subtarea  |
      | PP-01    | Proyecto A | Etapa A | Actividad A | Tarea A | Subtarea A |
      | PP-02    | Proyecto B | Etapa B | Actividad B | Tarea B | Subtarea B |
      | PP-03    | Proyecto C | Etapa C | Actividad C | Tarea C | Subtarea C |
