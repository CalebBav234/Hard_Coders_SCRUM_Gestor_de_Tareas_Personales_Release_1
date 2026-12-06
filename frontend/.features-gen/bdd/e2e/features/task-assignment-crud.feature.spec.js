// Generated from: e2e/features/task-assignment-crud.feature
import { test } from "../../../../e2e/fixtures/test-fixtures.ts";

test.describe('CRUD de asignaciones de Personal (task_assignment)', () => {

  test.describe('', () => {

    test.describe('Asignar Personal con motivo válido (Pairwise + BVA)', () => {

      test('Ejemplos: #1', { tag: ['@asg', '@insert', '@ASG-INS-001', '@pairwise'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una tarea abierta del proyecto con Personal disponible', null, { request, scenarioContext }); 
        await When('asigno al trabajador disponible con motivo "explícito"', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await Then('la asignación se crea correctamente', null, { assignmentDialogPage, scenarioContext }); 
        await And('el motivo se muestra "explícito"', null, { assignmentDialogPage, scenarioContext }); 
      });

      test('Ejemplos: #2', { tag: ['@asg', '@insert', '@ASG-INS-001', '@pairwise'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una tarea abierta del proyecto con Personal disponible', null, { request, scenarioContext }); 
        await When('asigno al trabajador disponible con motivo "vacío"', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await Then('la asignación se crea correctamente', null, { assignmentDialogPage, scenarioContext }); 
        await And('el motivo se muestra "vacío"', null, { assignmentDialogPage, scenarioContext }); 
      });

      test('Ejemplos: #3', { tag: ['@asg', '@insert', '@ASG-INS-001', '@pairwise'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una tarea abierta del proyecto con Personal disponible', null, { request, scenarioContext }); 
        await When('asigno al trabajador disponible con motivo "500"', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await Then('la asignación se crea correctamente', null, { assignmentDialogPage, scenarioContext }); 
        await And('el motivo se muestra "500"', null, { assignmentDialogPage, scenarioContext }); 
      });

      test('Ejemplos: #4', { tag: ['@asg', '@insert', '@ASG-INS-001', '@pairwise'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una tarea abierta del proyecto con Personal disponible', null, { request, scenarioContext }); 
        await When('asigno al trabajador disponible con motivo "espacios"', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await Then('la asignación se crea correctamente', null, { assignmentDialogPage, scenarioContext }); 
        await And('el motivo se muestra "espacios"', null, { assignmentDialogPage, scenarioContext }); 
      });

      test('Ejemplos: #5', { tag: ['@asg', '@insert', '@ASG-INS-001', '@bva'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una tarea abierta del proyecto con Personal disponible', null, { request, scenarioContext }); 
        await When('asigno al trabajador disponible con motivo "1"', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await Then('la asignación se crea correctamente', null, { assignmentDialogPage, scenarioContext }); 
        await And('el motivo se muestra "1"', null, { assignmentDialogPage, scenarioContext }); 
      });

      test('Ejemplos: #6', { tag: ['@asg', '@insert', '@ASG-INS-001', '@bva'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una tarea abierta del proyecto con Personal disponible', null, { request, scenarioContext }); 
        await When('asigno al trabajador disponible con motivo "499"', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await Then('la asignación se crea correctamente', null, { assignmentDialogPage, scenarioContext }); 
        await And('el motivo se muestra "499"', null, { assignmentDialogPage, scenarioContext }); 
      });

    });

    test('Motivo de 501 caracteres es rechazado (BVA máximo + 1)', { tag: ['@asg', '@insert', '@bva', '@ASG-INS-004'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
      await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
      await And('existe una tarea abierta del proyecto con Personal disponible', null, { request, scenarioContext }); 
      await When('asigno al trabajador disponible con motivo "501"', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
      await Then('la asignación es rechazada con error de longitud máxima', null, { assignmentDialogPage }); 
      await And('no se crea ninguna asignación', null, { assignmentDialogPage, scenarioContext }); 
    });

    test('Personal sin autorización no puede asignar', { tag: ['@asg', '@insert', '@ep', '@ASG-INS-007'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
      await Given('que inicio sesión como Personal', null, { loginPage, page }); 
      await And('existe una tarea abierta del proyecto con Personal disponible', null, { request, scenarioContext }); 
      await When('abro el área de trabajo del proyecto', null, { projectWorkspacePage, scenarioContext }); 
      await Then('el botón de asignar no está visible', null, { assignmentDialogPage, projectWorkspacePage, scenarioContext }); 
      await And('no se puede abrir el diálogo de asignación', null, { assignmentDialogPage }); 
    });

    test.describe('Actualizar el motivo con un valor válido (EP + BVA)', () => {

      test('Ejemplos: #1', { tag: ['@asg', '@update', '@ASG-UPD-001', '@ep'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una asignación de prueba con motivo "Motivo original"', null, { request, scenarioContext }); 
        await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await And('abro el detalle del trabajador "Trabajador Uno"', null, { assignmentDialogPage, scenarioContext }); 
        await And('edito el motivo a "Motivo actualizado"', null, { assignmentDialogPage, page, scenarioContext }); 
        await Then('el motivo se actualiza con "Motivo actualizado"', null, { assignmentDialogPage, scenarioContext }); 
        await And('la identidad y auditoría de la asignación se conservan', null, { request, scenarioContext }); 
      });

      test('Ejemplos: #2', { tag: ['@asg', '@update', '@ASG-UPD-001', '@bva'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una asignación de prueba con motivo "Motivo vigente"', null, { request, scenarioContext }); 
        await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await And('abro el detalle del trabajador "Trabajador Uno"', null, { assignmentDialogPage, scenarioContext }); 
        await And('edito el motivo a "1"', null, { assignmentDialogPage, page, scenarioContext }); 
        await Then('el motivo se actualiza con "1"', null, { assignmentDialogPage, scenarioContext }); 
        await And('la identidad y auditoría de la asignación se conservan', null, { request, scenarioContext }); 
      });

      test('Ejemplos: #3', { tag: ['@asg', '@update', '@ASG-UPD-001', '@bva'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una asignación de prueba con motivo "Motivo vigente"', null, { request, scenarioContext }); 
        await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await And('abro el detalle del trabajador "Trabajador Uno"', null, { assignmentDialogPage, scenarioContext }); 
        await And('edito el motivo a "499"', null, { assignmentDialogPage, page, scenarioContext }); 
        await Then('el motivo se actualiza con "499"', null, { assignmentDialogPage, scenarioContext }); 
        await And('la identidad y auditoría de la asignación se conservan', null, { request, scenarioContext }); 
      });

      test('Ejemplos: #4', { tag: ['@asg', '@update', '@ASG-UPD-001', '@bva'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una asignación de prueba con motivo "Motivo vigente"', null, { request, scenarioContext }); 
        await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await And('abro el detalle del trabajador "Trabajador Uno"', null, { assignmentDialogPage, scenarioContext }); 
        await And('edito el motivo a "500"', null, { assignmentDialogPage, page, scenarioContext }); 
        await Then('el motivo se actualiza con "500"', null, { assignmentDialogPage, scenarioContext }); 
        await And('la identidad y auditoría de la asignación se conservan', null, { request, scenarioContext }); 
      });

    });

    test.describe('Motivo vacío o en blanco se normaliza al valor predeterminado al actualizar', () => {

      test('Ejemplos: #1', { tag: ['@asg', '@update', '@ep', '@ASG-UPD-002'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una asignación de prueba con motivo "Motivo vigente"', null, { request, scenarioContext }); 
        await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await And('abro el detalle del trabajador "Trabajador Uno"', null, { assignmentDialogPage, scenarioContext }); 
        await And('edito el motivo a "vacío"', null, { assignmentDialogPage, page, scenarioContext }); 
        await Then('el motivo se muestra como "Asignación de Personal"', null, { assignmentDialogPage, scenarioContext }); 
        await And('la identidad y auditoría de la asignación se conservan', null, { request, scenarioContext }); 
      });

      test('Ejemplos: #2', { tag: ['@asg', '@update', '@ep', '@ASG-UPD-002'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
        await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
        await And('existe una asignación de prueba con motivo "Motivo vigente"', null, { request, scenarioContext }); 
        await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
        await And('abro el detalle del trabajador "Trabajador Uno"', null, { assignmentDialogPage, scenarioContext }); 
        await And('edito el motivo a "espacios"', null, { assignmentDialogPage, page, scenarioContext }); 
        await Then('el motivo se muestra como "Asignación de Personal"', null, { assignmentDialogPage, scenarioContext }); 
        await And('la identidad y auditoría de la asignación se conservan', null, { request, scenarioContext }); 
      });

    });

    test('Motivo de 501 caracteres es rechazado y se conserva el previo (BVA máximo + 1)', { tag: ['@asg', '@update', '@bva', '@ASG-UPD-004'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
      await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
      await And('existe una asignación de prueba con motivo "Motivo vigente"', null, { request, scenarioContext }); 
      await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
      await And('abro el detalle del trabajador "Trabajador Uno"', null, { assignmentDialogPage, scenarioContext }); 
      await And('edito el motivo a "501"', null, { assignmentDialogPage, page, scenarioContext }); 
      await Then('la actualización es rechazada con error de longitud máxima', null, { assignmentDialogPage }); 
      await And('el motivo se conserva como "Motivo vigente"', null, { assignmentDialogPage, scenarioContext }); 
      await And('la identidad y auditoría de la asignación se conservan', null, { request, scenarioContext }); 
    });

    test('Revocar una asignación existente desde la UI', { tag: ['@asg', '@delete', '@happy-path', '@ASG-DEL-001'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
      await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
      await And('existe una asignación de prueba', null, { request, scenarioContext }); 
      await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
      await And('revoco al trabajador "Trabajador Uno"', null, { assignmentDialogPage, scenarioContext }); 
      await And('confirmo la revocación', null, { assignmentDialogPage, scenarioContext }); 
      await Then('la asignación desaparece del listado', null, { assignmentDialogPage, scenarioContext }); 
      await And('el sistema confirma la revocación', null, { assignmentDialogPage }); 
      await And('la asignación no reaparece tras recargar el diálogo', null, { assignmentDialogPage, projectWorkspacePage, scenarioContext }); 
    });

    test('Visualizar listado de asignaciones de una tarea', { tag: ['@asg', '@select', '@happy-path', '@ASG-SEL-LIST-001'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
      await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
      await And('existe una asignación de prueba', null, { request, scenarioContext }); 
      await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
      await Then('el listado muestra el trabajador asignado', null, { assignmentDialogPage, scenarioContext }); 
      await And('cada fila muestra trabajador, motivo y datos de auditoría', null, { assignmentDialogPage, scenarioContext }); 
    });

    test('Abrir detalle individual de una asignación existente', { tag: ['@asg', '@select', '@happy-path', '@ASG-SEL-DETAIL-001'] }, async ({ Given, When, Then, And, assignmentDialogPage, loginPage, page, projectWorkspacePage, request, scenarioContext }) => { 
      await Given('que inicio sesión como Jefe', null, { loginPage, page }); 
      await And('existe una asignación de prueba', null, { request, scenarioContext }); 
      await When('abro las asignaciones de la tarea', null, { assignmentDialogPage, page, projectWorkspacePage, scenarioContext }); 
      await And('abro el detalle del trabajador "Trabajador Uno"', null, { assignmentDialogPage, scenarioContext }); 
      await Then('el detalle muestra trabajador, tarea, motivo y auditoría', null, { assignmentDialogPage, scenarioContext }); 
      await And('el motivo coincide con el asignado', null, { assignmentDialogPage, scenarioContext }); 
    });

  });

});

// == technical section ==

test.use({
  $test: [({}, use) => use(test), { scope: 'test', box: true }],
  $uri: [({}, use) => use('e2e/features/task-assignment-crud.feature'), { scope: 'test', box: true }],
  $bddFileData: [({}, use) => use(bddFileData), { scope: "test", box: true }],
});

const bddFileData = [ // bdd-data-start
  {"pwTestLine":10,"pickleLine":50,"tags":["@asg","@insert","@ASG-INS-001","@pairwise"],"steps":[{"pwStepLine":11,"gherkinStepLine":41,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":12,"gherkinStepLine":42,"keywordType":"Context","textWithKeyword":"Y existe una tarea abierta del proyecto con Personal disponible","stepMatchArguments":[]},{"pwStepLine":13,"gherkinStepLine":43,"keywordType":"Action","textWithKeyword":"Cuando asigno al trabajador disponible con motivo \"explícito\"","stepMatchArguments":[{"group":{"start":43,"value":"\"explícito\"","children":[{"start":44,"value":"explícito","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":14,"gherkinStepLine":44,"keywordType":"Outcome","textWithKeyword":"Entonces la asignación se crea correctamente","stepMatchArguments":[]},{"pwStepLine":15,"gherkinStepLine":45,"keywordType":"Outcome","textWithKeyword":"Y el motivo se muestra \"explícito\"","stepMatchArguments":[{"group":{"start":21,"value":"\"explícito\"","children":[{"start":22,"value":"explícito","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":18,"pickleLine":51,"tags":["@asg","@insert","@ASG-INS-001","@pairwise"],"steps":[{"pwStepLine":19,"gherkinStepLine":41,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":20,"gherkinStepLine":42,"keywordType":"Context","textWithKeyword":"Y existe una tarea abierta del proyecto con Personal disponible","stepMatchArguments":[]},{"pwStepLine":21,"gherkinStepLine":43,"keywordType":"Action","textWithKeyword":"Cuando asigno al trabajador disponible con motivo \"vacío\"","stepMatchArguments":[{"group":{"start":43,"value":"\"vacío\"","children":[{"start":44,"value":"vacío","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":22,"gherkinStepLine":44,"keywordType":"Outcome","textWithKeyword":"Entonces la asignación se crea correctamente","stepMatchArguments":[]},{"pwStepLine":23,"gherkinStepLine":45,"keywordType":"Outcome","textWithKeyword":"Y el motivo se muestra \"vacío\"","stepMatchArguments":[{"group":{"start":21,"value":"\"vacío\"","children":[{"start":22,"value":"vacío","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":26,"pickleLine":52,"tags":["@asg","@insert","@ASG-INS-001","@pairwise"],"steps":[{"pwStepLine":27,"gherkinStepLine":41,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":28,"gherkinStepLine":42,"keywordType":"Context","textWithKeyword":"Y existe una tarea abierta del proyecto con Personal disponible","stepMatchArguments":[]},{"pwStepLine":29,"gherkinStepLine":43,"keywordType":"Action","textWithKeyword":"Cuando asigno al trabajador disponible con motivo \"500\"","stepMatchArguments":[{"group":{"start":43,"value":"\"500\"","children":[{"start":44,"value":"500","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":30,"gherkinStepLine":44,"keywordType":"Outcome","textWithKeyword":"Entonces la asignación se crea correctamente","stepMatchArguments":[]},{"pwStepLine":31,"gherkinStepLine":45,"keywordType":"Outcome","textWithKeyword":"Y el motivo se muestra \"500\"","stepMatchArguments":[{"group":{"start":21,"value":"\"500\"","children":[{"start":22,"value":"500","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":34,"pickleLine":53,"tags":["@asg","@insert","@ASG-INS-001","@pairwise"],"steps":[{"pwStepLine":35,"gherkinStepLine":41,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":36,"gherkinStepLine":42,"keywordType":"Context","textWithKeyword":"Y existe una tarea abierta del proyecto con Personal disponible","stepMatchArguments":[]},{"pwStepLine":37,"gherkinStepLine":43,"keywordType":"Action","textWithKeyword":"Cuando asigno al trabajador disponible con motivo \"espacios\"","stepMatchArguments":[{"group":{"start":43,"value":"\"espacios\"","children":[{"start":44,"value":"espacios","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":38,"gherkinStepLine":44,"keywordType":"Outcome","textWithKeyword":"Entonces la asignación se crea correctamente","stepMatchArguments":[]},{"pwStepLine":39,"gherkinStepLine":45,"keywordType":"Outcome","textWithKeyword":"Y el motivo se muestra \"espacios\"","stepMatchArguments":[{"group":{"start":21,"value":"\"espacios\"","children":[{"start":22,"value":"espacios","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":42,"pickleLine":58,"tags":["@asg","@insert","@ASG-INS-001","@bva"],"steps":[{"pwStepLine":43,"gherkinStepLine":41,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":44,"gherkinStepLine":42,"keywordType":"Context","textWithKeyword":"Y existe una tarea abierta del proyecto con Personal disponible","stepMatchArguments":[]},{"pwStepLine":45,"gherkinStepLine":43,"keywordType":"Action","textWithKeyword":"Cuando asigno al trabajador disponible con motivo \"1\"","stepMatchArguments":[{"group":{"start":43,"value":"\"1\"","children":[{"start":44,"value":"1","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":46,"gherkinStepLine":44,"keywordType":"Outcome","textWithKeyword":"Entonces la asignación se crea correctamente","stepMatchArguments":[]},{"pwStepLine":47,"gherkinStepLine":45,"keywordType":"Outcome","textWithKeyword":"Y el motivo se muestra \"1\"","stepMatchArguments":[{"group":{"start":21,"value":"\"1\"","children":[{"start":22,"value":"1","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":50,"pickleLine":59,"tags":["@asg","@insert","@ASG-INS-001","@bva"],"steps":[{"pwStepLine":51,"gherkinStepLine":41,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":52,"gherkinStepLine":42,"keywordType":"Context","textWithKeyword":"Y existe una tarea abierta del proyecto con Personal disponible","stepMatchArguments":[]},{"pwStepLine":53,"gherkinStepLine":43,"keywordType":"Action","textWithKeyword":"Cuando asigno al trabajador disponible con motivo \"499\"","stepMatchArguments":[{"group":{"start":43,"value":"\"499\"","children":[{"start":44,"value":"499","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":54,"gherkinStepLine":44,"keywordType":"Outcome","textWithKeyword":"Entonces la asignación se crea correctamente","stepMatchArguments":[]},{"pwStepLine":55,"gherkinStepLine":45,"keywordType":"Outcome","textWithKeyword":"Y el motivo se muestra \"499\"","stepMatchArguments":[{"group":{"start":21,"value":"\"499\"","children":[{"start":22,"value":"499","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]}]},
  {"pwTestLine":60,"pickleLine":62,"tags":["@asg","@insert","@bva","@ASG-INS-004"],"steps":[{"pwStepLine":61,"gherkinStepLine":64,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":62,"gherkinStepLine":65,"keywordType":"Context","textWithKeyword":"Y existe una tarea abierta del proyecto con Personal disponible","stepMatchArguments":[]},{"pwStepLine":63,"gherkinStepLine":66,"keywordType":"Action","textWithKeyword":"Cuando asigno al trabajador disponible con motivo \"501\"","stepMatchArguments":[{"group":{"start":43,"value":"\"501\"","children":[{"start":44,"value":"501","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":64,"gherkinStepLine":67,"keywordType":"Outcome","textWithKeyword":"Entonces la asignación es rechazada con error de longitud máxima","stepMatchArguments":[]},{"pwStepLine":65,"gherkinStepLine":68,"keywordType":"Outcome","textWithKeyword":"Y no se crea ninguna asignación","stepMatchArguments":[]}]},
  {"pwTestLine":68,"pickleLine":71,"tags":["@asg","@insert","@ep","@ASG-INS-007"],"steps":[{"pwStepLine":69,"gherkinStepLine":73,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Personal","stepMatchArguments":[]},{"pwStepLine":70,"gherkinStepLine":74,"keywordType":"Context","textWithKeyword":"Y existe una tarea abierta del proyecto con Personal disponible","stepMatchArguments":[]},{"pwStepLine":71,"gherkinStepLine":75,"keywordType":"Action","textWithKeyword":"Cuando abro el área de trabajo del proyecto","stepMatchArguments":[]},{"pwStepLine":72,"gherkinStepLine":76,"keywordType":"Outcome","textWithKeyword":"Entonces el botón de asignar no está visible","stepMatchArguments":[]},{"pwStepLine":73,"gherkinStepLine":77,"keywordType":"Outcome","textWithKeyword":"Y no se puede abrir el diálogo de asignación","stepMatchArguments":[]}]},
  {"pwTestLine":78,"pickleLine":100,"tags":["@asg","@update","@ASG-UPD-001","@ep"],"steps":[{"pwStepLine":79,"gherkinStepLine":89,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":80,"gherkinStepLine":90,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba con motivo \"Motivo original\"","stepMatchArguments":[{"group":{"start":43,"value":"\"Motivo original\"","children":[{"start":44,"value":"Motivo original","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":81,"gherkinStepLine":91,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":82,"gherkinStepLine":92,"keywordType":"Action","textWithKeyword":"Y abro el detalle del trabajador \"Trabajador Uno\"","stepMatchArguments":[{"group":{"start":31,"value":"\"Trabajador Uno\"","children":[{"start":32,"value":"Trabajador Uno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":83,"gherkinStepLine":93,"keywordType":"Action","textWithKeyword":"Y edito el motivo a \"Motivo actualizado\"","stepMatchArguments":[{"group":{"start":18,"value":"\"Motivo actualizado\"","children":[{"start":19,"value":"Motivo actualizado","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":84,"gherkinStepLine":94,"keywordType":"Outcome","textWithKeyword":"Entonces el motivo se actualiza con \"Motivo actualizado\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Motivo actualizado\"","children":[{"start":28,"value":"Motivo actualizado","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":85,"gherkinStepLine":95,"keywordType":"Outcome","textWithKeyword":"Y la identidad y auditoría de la asignación se conservan","stepMatchArguments":[]}]},
  {"pwTestLine":88,"pickleLine":105,"tags":["@asg","@update","@ASG-UPD-001","@bva"],"steps":[{"pwStepLine":89,"gherkinStepLine":89,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":90,"gherkinStepLine":90,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba con motivo \"Motivo vigente\"","stepMatchArguments":[{"group":{"start":43,"value":"\"Motivo vigente\"","children":[{"start":44,"value":"Motivo vigente","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":91,"gherkinStepLine":91,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":92,"gherkinStepLine":92,"keywordType":"Action","textWithKeyword":"Y abro el detalle del trabajador \"Trabajador Uno\"","stepMatchArguments":[{"group":{"start":31,"value":"\"Trabajador Uno\"","children":[{"start":32,"value":"Trabajador Uno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":93,"gherkinStepLine":93,"keywordType":"Action","textWithKeyword":"Y edito el motivo a \"1\"","stepMatchArguments":[{"group":{"start":18,"value":"\"1\"","children":[{"start":19,"value":"1","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":94,"gherkinStepLine":94,"keywordType":"Outcome","textWithKeyword":"Entonces el motivo se actualiza con \"1\"","stepMatchArguments":[{"group":{"start":27,"value":"\"1\"","children":[{"start":28,"value":"1","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":95,"gherkinStepLine":95,"keywordType":"Outcome","textWithKeyword":"Y la identidad y auditoría de la asignación se conservan","stepMatchArguments":[]}]},
  {"pwTestLine":98,"pickleLine":106,"tags":["@asg","@update","@ASG-UPD-001","@bva"],"steps":[{"pwStepLine":99,"gherkinStepLine":89,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":100,"gherkinStepLine":90,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba con motivo \"Motivo vigente\"","stepMatchArguments":[{"group":{"start":43,"value":"\"Motivo vigente\"","children":[{"start":44,"value":"Motivo vigente","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":101,"gherkinStepLine":91,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":102,"gherkinStepLine":92,"keywordType":"Action","textWithKeyword":"Y abro el detalle del trabajador \"Trabajador Uno\"","stepMatchArguments":[{"group":{"start":31,"value":"\"Trabajador Uno\"","children":[{"start":32,"value":"Trabajador Uno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":103,"gherkinStepLine":93,"keywordType":"Action","textWithKeyword":"Y edito el motivo a \"499\"","stepMatchArguments":[{"group":{"start":18,"value":"\"499\"","children":[{"start":19,"value":"499","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":104,"gherkinStepLine":94,"keywordType":"Outcome","textWithKeyword":"Entonces el motivo se actualiza con \"499\"","stepMatchArguments":[{"group":{"start":27,"value":"\"499\"","children":[{"start":28,"value":"499","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":105,"gherkinStepLine":95,"keywordType":"Outcome","textWithKeyword":"Y la identidad y auditoría de la asignación se conservan","stepMatchArguments":[]}]},
  {"pwTestLine":108,"pickleLine":107,"tags":["@asg","@update","@ASG-UPD-001","@bva"],"steps":[{"pwStepLine":109,"gherkinStepLine":89,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":110,"gherkinStepLine":90,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba con motivo \"Motivo vigente\"","stepMatchArguments":[{"group":{"start":43,"value":"\"Motivo vigente\"","children":[{"start":44,"value":"Motivo vigente","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":111,"gherkinStepLine":91,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":112,"gherkinStepLine":92,"keywordType":"Action","textWithKeyword":"Y abro el detalle del trabajador \"Trabajador Uno\"","stepMatchArguments":[{"group":{"start":31,"value":"\"Trabajador Uno\"","children":[{"start":32,"value":"Trabajador Uno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":113,"gherkinStepLine":93,"keywordType":"Action","textWithKeyword":"Y edito el motivo a \"500\"","stepMatchArguments":[{"group":{"start":18,"value":"\"500\"","children":[{"start":19,"value":"500","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":114,"gherkinStepLine":94,"keywordType":"Outcome","textWithKeyword":"Entonces el motivo se actualiza con \"500\"","stepMatchArguments":[{"group":{"start":27,"value":"\"500\"","children":[{"start":28,"value":"500","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":115,"gherkinStepLine":95,"keywordType":"Outcome","textWithKeyword":"Y la identidad y auditoría de la asignación se conservan","stepMatchArguments":[]}]},
  {"pwTestLine":122,"pickleLine":122,"tags":["@asg","@update","@ep","@ASG-UPD-002"],"steps":[{"pwStepLine":123,"gherkinStepLine":112,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":124,"gherkinStepLine":113,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba con motivo \"Motivo vigente\"","stepMatchArguments":[{"group":{"start":43,"value":"\"Motivo vigente\"","children":[{"start":44,"value":"Motivo vigente","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":125,"gherkinStepLine":114,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":126,"gherkinStepLine":115,"keywordType":"Action","textWithKeyword":"Y abro el detalle del trabajador \"Trabajador Uno\"","stepMatchArguments":[{"group":{"start":31,"value":"\"Trabajador Uno\"","children":[{"start":32,"value":"Trabajador Uno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":127,"gherkinStepLine":116,"keywordType":"Action","textWithKeyword":"Y edito el motivo a \"vacío\"","stepMatchArguments":[{"group":{"start":18,"value":"\"vacío\"","children":[{"start":19,"value":"vacío","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":128,"gherkinStepLine":117,"keywordType":"Outcome","textWithKeyword":"Entonces el motivo se muestra como \"Asignación de Personal\"","stepMatchArguments":[{"group":{"start":26,"value":"\"Asignación de Personal\"","children":[{"start":27,"value":"Asignación de Personal","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":129,"gherkinStepLine":118,"keywordType":"Outcome","textWithKeyword":"Y la identidad y auditoría de la asignación se conservan","stepMatchArguments":[]}]},
  {"pwTestLine":132,"pickleLine":123,"tags":["@asg","@update","@ep","@ASG-UPD-002"],"steps":[{"pwStepLine":133,"gherkinStepLine":112,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":134,"gherkinStepLine":113,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba con motivo \"Motivo vigente\"","stepMatchArguments":[{"group":{"start":43,"value":"\"Motivo vigente\"","children":[{"start":44,"value":"Motivo vigente","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":135,"gherkinStepLine":114,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":136,"gherkinStepLine":115,"keywordType":"Action","textWithKeyword":"Y abro el detalle del trabajador \"Trabajador Uno\"","stepMatchArguments":[{"group":{"start":31,"value":"\"Trabajador Uno\"","children":[{"start":32,"value":"Trabajador Uno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":137,"gherkinStepLine":116,"keywordType":"Action","textWithKeyword":"Y edito el motivo a \"espacios\"","stepMatchArguments":[{"group":{"start":18,"value":"\"espacios\"","children":[{"start":19,"value":"espacios","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":138,"gherkinStepLine":117,"keywordType":"Outcome","textWithKeyword":"Entonces el motivo se muestra como \"Asignación de Personal\"","stepMatchArguments":[{"group":{"start":26,"value":"\"Asignación de Personal\"","children":[{"start":27,"value":"Asignación de Personal","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":139,"gherkinStepLine":118,"keywordType":"Outcome","textWithKeyword":"Y la identidad y auditoría de la asignación se conservan","stepMatchArguments":[]}]},
  {"pwTestLine":144,"pickleLine":126,"tags":["@asg","@update","@bva","@ASG-UPD-004"],"steps":[{"pwStepLine":145,"gherkinStepLine":128,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":146,"gherkinStepLine":129,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba con motivo \"Motivo vigente\"","stepMatchArguments":[{"group":{"start":43,"value":"\"Motivo vigente\"","children":[{"start":44,"value":"Motivo vigente","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":147,"gherkinStepLine":130,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":148,"gherkinStepLine":131,"keywordType":"Action","textWithKeyword":"Y abro el detalle del trabajador \"Trabajador Uno\"","stepMatchArguments":[{"group":{"start":31,"value":"\"Trabajador Uno\"","children":[{"start":32,"value":"Trabajador Uno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":149,"gherkinStepLine":132,"keywordType":"Action","textWithKeyword":"Y edito el motivo a \"501\"","stepMatchArguments":[{"group":{"start":18,"value":"\"501\"","children":[{"start":19,"value":"501","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":150,"gherkinStepLine":133,"keywordType":"Outcome","textWithKeyword":"Entonces la actualización es rechazada con error de longitud máxima","stepMatchArguments":[]},{"pwStepLine":151,"gherkinStepLine":134,"keywordType":"Outcome","textWithKeyword":"Y el motivo se conserva como \"Motivo vigente\"","stepMatchArguments":[{"group":{"start":27,"value":"\"Motivo vigente\"","children":[{"start":28,"value":"Motivo vigente","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":152,"gherkinStepLine":135,"keywordType":"Outcome","textWithKeyword":"Y la identidad y auditoría de la asignación se conservan","stepMatchArguments":[]}]},
  {"pwTestLine":155,"pickleLine":143,"tags":["@asg","@delete","@happy-path","@ASG-DEL-001"],"steps":[{"pwStepLine":156,"gherkinStepLine":145,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":157,"gherkinStepLine":146,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba","stepMatchArguments":[]},{"pwStepLine":158,"gherkinStepLine":147,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":159,"gherkinStepLine":148,"keywordType":"Action","textWithKeyword":"Y revoco al trabajador \"Trabajador Uno\"","stepMatchArguments":[{"group":{"start":21,"value":"\"Trabajador Uno\"","children":[{"start":22,"value":"Trabajador Uno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":160,"gherkinStepLine":149,"keywordType":"Action","textWithKeyword":"Y confirmo la revocación","stepMatchArguments":[]},{"pwStepLine":161,"gherkinStepLine":150,"keywordType":"Outcome","textWithKeyword":"Entonces la asignación desaparece del listado","stepMatchArguments":[]},{"pwStepLine":162,"gherkinStepLine":151,"keywordType":"Outcome","textWithKeyword":"Y el sistema confirma la revocación","stepMatchArguments":[]},{"pwStepLine":163,"gherkinStepLine":152,"keywordType":"Outcome","textWithKeyword":"Y la asignación no reaparece tras recargar el diálogo","stepMatchArguments":[]}]},
  {"pwTestLine":166,"pickleLine":160,"tags":["@asg","@select","@happy-path","@ASG-SEL-LIST-001"],"steps":[{"pwStepLine":167,"gherkinStepLine":162,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":168,"gherkinStepLine":163,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba","stepMatchArguments":[]},{"pwStepLine":169,"gherkinStepLine":164,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":170,"gherkinStepLine":165,"keywordType":"Outcome","textWithKeyword":"Entonces el listado muestra el trabajador asignado","stepMatchArguments":[]},{"pwStepLine":171,"gherkinStepLine":166,"keywordType":"Outcome","textWithKeyword":"Y cada fila muestra trabajador, motivo y datos de auditoría","stepMatchArguments":[]}]},
  {"pwTestLine":174,"pickleLine":169,"tags":["@asg","@select","@happy-path","@ASG-SEL-DETAIL-001"],"steps":[{"pwStepLine":175,"gherkinStepLine":171,"keywordType":"Context","textWithKeyword":"Dado que inicio sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":176,"gherkinStepLine":172,"keywordType":"Context","textWithKeyword":"Y existe una asignación de prueba","stepMatchArguments":[]},{"pwStepLine":177,"gherkinStepLine":173,"keywordType":"Action","textWithKeyword":"Cuando abro las asignaciones de la tarea","stepMatchArguments":[]},{"pwStepLine":178,"gherkinStepLine":174,"keywordType":"Action","textWithKeyword":"Y abro el detalle del trabajador \"Trabajador Uno\"","stepMatchArguments":[{"group":{"start":31,"value":"\"Trabajador Uno\"","children":[{"start":32,"value":"Trabajador Uno","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":179,"gherkinStepLine":175,"keywordType":"Outcome","textWithKeyword":"Entonces el detalle muestra trabajador, tarea, motivo y auditoría","stepMatchArguments":[]},{"pwStepLine":180,"gherkinStepLine":176,"keywordType":"Outcome","textWithKeyword":"Y el motivo coincide con el asignado","stepMatchArguments":[]}]},
]; // bdd-data-end