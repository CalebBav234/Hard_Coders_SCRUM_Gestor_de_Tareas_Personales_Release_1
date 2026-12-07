# language: es

Característica: Smoke de arquitectura BDD + POM

  Como ingeniero de calidad
  Quiero verificar que la infraestructura BDD, Gherkin y Page Object Model funciona
  Para poder automatizar las pruebas UI Based del sistema

  Escenario: La página de login se carga y muestra el formulario de ingreso

    Dado que navego a la página de login
    Entonces el formulario de inicio de sesión está visible
    Y el botón de ingreso está habilitado
