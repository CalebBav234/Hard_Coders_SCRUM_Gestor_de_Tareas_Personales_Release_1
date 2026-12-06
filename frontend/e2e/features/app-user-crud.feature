# language: es

Característica: CRUD de app_user (usuarios de la aplicación)

  Como Jefe del sistema
  Quiero crear, editar, desactivar y consultar usuarios desde la interfaz
  Para administrar el acceso de Personal y Jefes sin exponer credenciales

  Regla de negocio:
    - Solo un Jefe activo puede crear, editar o desactivar usuarios.
    - La creación requiere correo, nombres, apellidos y contraseña (8-200 caracteres, límite real 72 bytes).
    - El correo se normaliza a minúsculas, es obligatorio, único y máximo 254 caracteres.
    - Nombres y apellidos son obligatorios, máximo 100 caracteres cada uno.
    - La edición de perfil sólo permite correo, nombres y apellidos.
    - La contraseña, el rol Jefe (is_chief), el estado (is_active) y el hash no son editables desde este CRUD.
    - La desactivación es lógica: el usuario pasa a inactivo, conserva su fila y no puede iniciar sesión.

  # ---------------------------------------------------------------
  # INSERT app_user — Pairwise (fuerza 2) sobre factores válidos
  # Modelo: correo{x_válido_único, máximo_254} × nombres{x_válido, máximo_100} ×
  #         apellidos{x_válido, máximo_100} × contraseña{x_nominal, mínimo_8, máximo_72_bytes}
  # Cobertura de pares: 100% (30/30 pares cubiertos en 7 casos)
  # ---------------------------------------------------------------

  @app_user @insert @pairwise @USR-INS-001
  Esquema del escenario: Crear usuario con combinación válida de atributos (Pairwise)

    Dado que he iniciado sesión como Jefe
    Cuando creo un usuario con correo "<correo>", nombres "<nombres>", apellidos "<apellidos>" y contraseña "<contraseña>"
    Entonces el usuario se crea correctamente
    Y el nuevo usuario puede iniciar sesión con sus credenciales
    Y no se expone la contraseña ni el hash en la respuesta

    Ejemplos:
      | conjunto     | correo         | nombres    | apellidos  | contraseña     |
      | USR-INS-001  | válido_único   | válido     | válido     | nominal        |
      | USR-INS-002  | válido_único   | máximo_100 | máximo_100 | mínimo_8       |
      | USR-INS-003  | máximo_254     | válido     | máximo_100 | máximo_72_bytes|
      | USR-INS-004  | máximo_254     | máximo_100 | válido     | nominal        |
      | USR-INS-005  | válido_único   | máximo_100 | válido     | máximo_72_bytes|
      | USR-INS-006  | máximo_254     | válido     | válido     | mínimo_8       |
      | USR-INS-007  | válido_único   | válido     | máximo_100 | nominal        |

  # ---------------------------------------------------------------
  # INSERT app_user — EP / BVA dirigidos (particiones inválidas y límites)
  # ---------------------------------------------------------------

  @app_user @insert @ep @USR-INS-008
  Escenario: Correo con formato inválido no se crea

    Dado que he iniciado sesión como Jefe
    Cuando intento crear un usuario con correo "formato_invalido"
    Entonces el sistema rechaza el correo con error de formato
    Y no se crea ningún usuario adicional

  @app_user @insert @ep @USR-INS-009
  Escenario: Correo duplicado no se crea (precondición: cuenta existente)

    Dado que he iniciado sesión como Jefe
    Y existe una cuenta de prueba con correo "duplicado@test.local"
    Cuando intento crear un usuario con correo "duplicado@test.local"
    Entonces el sistema rechaza el correo duplicado con error
    Y no se crea ningún usuario adicional

  @app_user @insert @ep @USR-INS-010
  Escenario: Correo vacío no se crea

    Dado que he iniciado sesión como Jefe
    Cuando intento crear un usuario con correo "vacío"
    Entonces el sistema rechaza el correo vacío con error
    Y no se crea ningún usuario adicional

  @app_user @insert @ep @USR-INS-011
  Escenario: Nombres vacíos o en blanco no se crean

    Dado que he iniciado sesión como Jefe
    Cuando intento crear un usuario con nombres "vacíos"
    Entonces el sistema rechaza los nombres vacíos con error
    Y no se crea ningún usuario adicional

  @app_user @insert @ep @USR-INS-012
  Escenario: Apellidos vacíos o en blanco no se crean

    Dado que he iniciado sesión como Jefe
    Cuando intento crear un usuario con apellidos "vacíos"
    Entonces el sistema rechaza los apellidos vacíos con error
    Y no se crea ningún usuario adicional

  @app_user @insert @bva @USR-INS-013
  Escenario: Contraseña por debajo del mínimo (7 < 8) no se crea

    Dado que he iniciado sesión como Jefe
    Cuando intento crear un usuario con contraseña "mínimo_menos_1"
    Entonces el sistema rechaza la contraseña corta con error
    Y no se crea ningún usuario adicional

  @app_user @insert @bva @USR-INS-014
  Escenario: Contraseña por encima del límite de bytes (73 > 72) no se crea

    Dado que he iniciado sesión como Jefe
    Cuando intento crear un usuario con contraseña "máximo_mas_1_bytes"
    Entonces el sistema rechaza la contraseña demasiado larga con error
    Y no se crea ningún usuario adicional

  # ---------------------------------------------------------------
  # UPDATE app_user — Pairwise sobre campos editables (correo, nombres, apellidos)
  # ---------------------------------------------------------------

  @app_user @update @pairwise @USR-UPD-001
  Esquema del escenario: Editar perfil con combinación válida de campos (Pairwise)

    Dado que he iniciado sesión como Jefe
    Y existe un usuario de prueba para editar
    Cuando edito el usuario con correo "<correo>", nombres "<nombres>" y apellidos "<apellidos>"
    Entonces los cambios se guardan correctamente
    Y el detalle muestra los valores actualizados
    Y no se expone contraseña, hash ni token

    Ejemplos:
      | conjunto     | correo         | nombres    | apellidos  |
      | USR-UPD-001  | válido_único   | válido     | válido     |
      | USR-UPD-002  | válido_único   | máximo_100 | máximo_100 |
      | USR-UPD-003  | máximo_254     | válido     | máximo_100 |
      | USR-UPD-004  | máximo_254     | máximo_100 | válido     |

  # ---------------------------------------------------------------
  # UPDATE app_user — EP / BVA negativos (valores previos preservados)
  # ---------------------------------------------------------------

  @app_user @update @ep @USR-UPD-005
  Escenario: Correo inválido en edición no modifica y conserva valores previos

    Dado que he iniciado sesión como Jefe
    Y existe un usuario de prueba con correo "original@test.local" y nombres "Original" apellidos "Usuario"
    Cuando edito el correo a "invalido"
    Entonces el sistema rechaza el correo inválido con error
    Y el detalle sigue mostrando nombres "Original" y apellidos "Usuario"
    Y el detalle sigue mostrando el correo original

  @app_user @update @ep @USR-UPD-006
  Escenario: Correo duplicado de otro usuario no modifica y conserva valores previos

    Dado que he iniciado sesión como Jefe
    Y existe un usuario de prueba con correo "original@test.local"
    Y existe otra cuenta con correo "otro@test.local"
    Cuando edito el correo a "otro@test.local"
    Entonces el sistema rechaza el correo duplicado de otro con error
    Y el detalle sigue mostrando el correo original

  @app_user @update @ep @USR-UPD-007
  Escenario: Nombres vacíos en edición no modifican y conservan valores previos

    Dado que he iniciado sesión como Jefe
    Y existe un usuario de prueba con nombres "Original" apellidos "Usuario"
    Cuando edito los nombres a "vacíos"
    Entonces el sistema rechaza los nombres vacíos al editar con error
    Y el detalle sigue mostrando nombres "Original"

  @app_user @update @ep @USR-UPD-008
  Escenario: Apellidos vacíos en edición no modifican y conservan valores previos

    Dado que he iniciado sesión como Jefe
    Y existe un usuario de prueba con apellidos "Original"
    Cuando edito los apellidos a "vacíos"
    Entonces el sistema rechaza los apellidos vacíos al editar con error
    Y el detalle sigue mostrando apellidos "Original"

  @app_user @update @bva @USR-UPD-009
  Escenario: Correo al máximo válido (254) se actualiza

    Dado que he iniciado sesión como Jefe
    Y existe un usuario de prueba para editar
    Cuando edito el correo a "máximo_254"
    Entonces los cambios se guardan correctamente
    Y el detalle muestra los valores actualizados

  @app_user @update @seguridad @USR-UPD-010
  Escenario: El formulario de edición no expone campos protegidos (sin mass assignment)

    Dado que he iniciado sesión como Jefe
    Y existe un usuario de prueba para editar
    Cuando abro el formulario de edición del usuario
    Entonces el formulario no tiene campo de contraseña
    Y el formulario no tiene campo de rol Jefe
    Y el formulario no tiene campo de estado

  # ---------------------------------------------------------------
  # DELETE app_user — sólo Happy Path (desactivación lógica)
  # ---------------------------------------------------------------

  @app_user @delete @happy-path @USR-DEL-001
  Escenario: Desactivar un usuario activo desde la UI (desactivación lógica)

    Dado que he iniciado sesión como Jefe
    Y existe un usuario activo de prueba para desactivar
    Cuando abro el listado de usuarios
    Y solicito desactivar al usuario de prueba
    Y confirmo la desactivación en el diálogo
    Entonces el sistema muestra confirmación de desactivación
    Y el estado del usuario pasa a Inactivo en la UI
    Y la fila del usuario se conserva en el listado
    Y el usuario desactivado no puede iniciar sesión

  # ---------------------------------------------------------------
  # SELECT app_user — sólo Happy Path (listado y detalle)
  # ---------------------------------------------------------------

  @app_user @select @happy-path @USR-SEL-LIST-001
  Escenario: Listado de usuarios visible con nombres, apellidos, correo y estado

    Dado que he iniciado sesión como Jefe
    Y existen usuarios de prueba en el sistema
    Cuando abro el listado de usuarios
    Entonces el listado muestra los usuarios de prueba
    Y cada fila muestra nombres, apellidos, correo y estado
    Y no se expone contraseña, hash ni token

  @app_user @select @happy-path @USR-SEL-DETAIL-001
  Escenario: Detalle de un usuario existente desde la UI

    Dado que he iniciado sesión como Jefe
    Y existe un usuario de prueba para consultar
    Cuando abro el detalle de un usuario existente
    Entonces el detalle muestra nombres, apellidos, correo, estado y rol
    Y no se expone contraseña, hash ni token
