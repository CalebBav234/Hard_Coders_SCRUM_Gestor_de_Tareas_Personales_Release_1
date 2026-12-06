// Generated from: e2e/features/proceso-principal.feature
import { test } from "../../../../e2e/fixtures/test-fixtures.ts";

test.describe('Gestión del proceso principal', () => {

  test.describe('Crear una jerarquía de trabajo completa mediante la interfaz', () => {

    test('Ejemplos: #1', { tag: ['@proceso_principal', '@happy-path'] }, async ({ Given, When, Then, And, chiefEmail, chiefPassword, loginPage, projectListPage, projectWorkspacePage, scenarioContext, taskFormComponent, wbsComponent }) => { 
      await Given('que he iniciado sesión como Jefe', null, { chiefEmail, chiefPassword, loginPage, scenarioContext }); 
      await When('creo un proyecto con los datos de "Proyecto A"', null, { projectListPage, scenarioContext }); 
      await And('creo la etapa "Etapa A" dentro del proyecto', null, { projectListPage, projectWorkspacePage, scenarioContext, wbsComponent }); 
      await And('creo la actividad "Actividad A" dentro de la etapa', null, { projectWorkspacePage, scenarioContext, wbsComponent }); 
      await And('creo la tarea "Tarea A" en la actividad', null, { projectWorkspacePage, scenarioContext, taskFormComponent }); 
      await And('creo la subtarea "Subtarea A" de la tarea', null, { scenarioContext, taskFormComponent }); 
      await Then('la jerarquía completa debe mostrarse en la UI', null, { projectWorkspacePage, scenarioContext, taskFormComponent, wbsComponent }); 
      await And('al recargar la página la jerarquía debe persistir', null, { projectWorkspacePage, scenarioContext, taskFormComponent, wbsComponent }); 
    });

    test('Ejemplos: #2', { tag: ['@proceso_principal', '@happy-path'] }, async ({ Given, When, Then, And, chiefEmail, chiefPassword, loginPage, projectListPage, projectWorkspacePage, scenarioContext, taskFormComponent, wbsComponent }) => { 
      await Given('que he iniciado sesión como Jefe', null, { chiefEmail, chiefPassword, loginPage, scenarioContext }); 
      await When('creo un proyecto con los datos de "Proyecto B"', null, { projectListPage, scenarioContext }); 
      await And('creo la etapa "Etapa B" dentro del proyecto', null, { projectListPage, projectWorkspacePage, scenarioContext, wbsComponent }); 
      await And('creo la actividad "Actividad B" dentro de la etapa', null, { projectWorkspacePage, scenarioContext, wbsComponent }); 
      await And('creo la tarea "Tarea B" en la actividad', null, { projectWorkspacePage, scenarioContext, taskFormComponent }); 
      await And('creo la subtarea "Subtarea B" de la tarea', null, { scenarioContext, taskFormComponent }); 
      await Then('la jerarquía completa debe mostrarse en la UI', null, { projectWorkspacePage, scenarioContext, taskFormComponent, wbsComponent }); 
      await And('al recargar la página la jerarquía debe persistir', null, { projectWorkspacePage, scenarioContext, taskFormComponent, wbsComponent }); 
    });

    test('Ejemplos: #3', { tag: ['@proceso_principal', '@happy-path'] }, async ({ Given, When, Then, And, chiefEmail, chiefPassword, loginPage, projectListPage, projectWorkspacePage, scenarioContext, taskFormComponent, wbsComponent }) => { 
      await Given('que he iniciado sesión como Jefe', null, { chiefEmail, chiefPassword, loginPage, scenarioContext }); 
      await When('creo un proyecto con los datos de "Proyecto C"', null, { projectListPage, scenarioContext }); 
      await And('creo la etapa "Etapa C" dentro del proyecto', null, { projectListPage, projectWorkspacePage, scenarioContext, wbsComponent }); 
      await And('creo la actividad "Actividad C" dentro de la etapa', null, { projectWorkspacePage, scenarioContext, wbsComponent }); 
      await And('creo la tarea "Tarea C" en la actividad', null, { projectWorkspacePage, scenarioContext, taskFormComponent }); 
      await And('creo la subtarea "Subtarea C" de la tarea', null, { scenarioContext, taskFormComponent }); 
      await Then('la jerarquía completa debe mostrarse en la UI', null, { projectWorkspacePage, scenarioContext, taskFormComponent, wbsComponent }); 
      await And('al recargar la página la jerarquía debe persistir', null, { projectWorkspacePage, scenarioContext, taskFormComponent, wbsComponent }); 
    });

  });

});

// == technical section ==

test.use({
  $test: [({}, use) => use(test), { scope: 'test', box: true }],
  $uri: [({}, use) => use('e2e/features/proceso-principal.feature'), { scope: 'test', box: true }],
  $bddFileData: [({}, use) => use(bddFileData), { scope: "test", box: true }],
});

const bddFileData = [ // bdd-data-start
  {"pwTestLine":8,"pickleLine":23,"tags":["@proceso_principal","@happy-path"],"steps":[{"pwStepLine":9,"gherkinStepLine":12,"keywordType":"Context","textWithKeyword":"Dado que he iniciado sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":10,"gherkinStepLine":13,"keywordType":"Action","textWithKeyword":"Cuando creo un proyecto con los datos de \"Proyecto A\"","stepMatchArguments":[{"group":{"start":34,"value":"\"Proyecto A\"","children":[{"start":35,"value":"Proyecto A","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":11,"gherkinStepLine":14,"keywordType":"Action","textWithKeyword":"Y creo la etapa \"Etapa A\" dentro del proyecto","stepMatchArguments":[{"group":{"start":14,"value":"\"Etapa A\"","children":[{"start":15,"value":"Etapa A","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":12,"gherkinStepLine":15,"keywordType":"Action","textWithKeyword":"Y creo la actividad \"Actividad A\" dentro de la etapa","stepMatchArguments":[{"group":{"start":18,"value":"\"Actividad A\"","children":[{"start":19,"value":"Actividad A","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":13,"gherkinStepLine":16,"keywordType":"Action","textWithKeyword":"Y creo la tarea \"Tarea A\" en la actividad","stepMatchArguments":[{"group":{"start":14,"value":"\"Tarea A\"","children":[{"start":15,"value":"Tarea A","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":14,"gherkinStepLine":17,"keywordType":"Action","textWithKeyword":"Y creo la subtarea \"Subtarea A\" de la tarea","stepMatchArguments":[{"group":{"start":17,"value":"\"Subtarea A\"","children":[{"start":18,"value":"Subtarea A","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":15,"gherkinStepLine":18,"keywordType":"Outcome","textWithKeyword":"Entonces la jerarquía completa debe mostrarse en la UI","stepMatchArguments":[]},{"pwStepLine":16,"gherkinStepLine":19,"keywordType":"Outcome","textWithKeyword":"Y al recargar la página la jerarquía debe persistir","stepMatchArguments":[]}]},
  {"pwTestLine":19,"pickleLine":24,"tags":["@proceso_principal","@happy-path"],"steps":[{"pwStepLine":20,"gherkinStepLine":12,"keywordType":"Context","textWithKeyword":"Dado que he iniciado sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":21,"gherkinStepLine":13,"keywordType":"Action","textWithKeyword":"Cuando creo un proyecto con los datos de \"Proyecto B\"","stepMatchArguments":[{"group":{"start":34,"value":"\"Proyecto B\"","children":[{"start":35,"value":"Proyecto B","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":22,"gherkinStepLine":14,"keywordType":"Action","textWithKeyword":"Y creo la etapa \"Etapa B\" dentro del proyecto","stepMatchArguments":[{"group":{"start":14,"value":"\"Etapa B\"","children":[{"start":15,"value":"Etapa B","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":23,"gherkinStepLine":15,"keywordType":"Action","textWithKeyword":"Y creo la actividad \"Actividad B\" dentro de la etapa","stepMatchArguments":[{"group":{"start":18,"value":"\"Actividad B\"","children":[{"start":19,"value":"Actividad B","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":24,"gherkinStepLine":16,"keywordType":"Action","textWithKeyword":"Y creo la tarea \"Tarea B\" en la actividad","stepMatchArguments":[{"group":{"start":14,"value":"\"Tarea B\"","children":[{"start":15,"value":"Tarea B","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":25,"gherkinStepLine":17,"keywordType":"Action","textWithKeyword":"Y creo la subtarea \"Subtarea B\" de la tarea","stepMatchArguments":[{"group":{"start":17,"value":"\"Subtarea B\"","children":[{"start":18,"value":"Subtarea B","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":26,"gherkinStepLine":18,"keywordType":"Outcome","textWithKeyword":"Entonces la jerarquía completa debe mostrarse en la UI","stepMatchArguments":[]},{"pwStepLine":27,"gherkinStepLine":19,"keywordType":"Outcome","textWithKeyword":"Y al recargar la página la jerarquía debe persistir","stepMatchArguments":[]}]},
  {"pwTestLine":30,"pickleLine":25,"tags":["@proceso_principal","@happy-path"],"steps":[{"pwStepLine":31,"gherkinStepLine":12,"keywordType":"Context","textWithKeyword":"Dado que he iniciado sesión como Jefe","stepMatchArguments":[]},{"pwStepLine":32,"gherkinStepLine":13,"keywordType":"Action","textWithKeyword":"Cuando creo un proyecto con los datos de \"Proyecto C\"","stepMatchArguments":[{"group":{"start":34,"value":"\"Proyecto C\"","children":[{"start":35,"value":"Proyecto C","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":33,"gherkinStepLine":14,"keywordType":"Action","textWithKeyword":"Y creo la etapa \"Etapa C\" dentro del proyecto","stepMatchArguments":[{"group":{"start":14,"value":"\"Etapa C\"","children":[{"start":15,"value":"Etapa C","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":34,"gherkinStepLine":15,"keywordType":"Action","textWithKeyword":"Y creo la actividad \"Actividad C\" dentro de la etapa","stepMatchArguments":[{"group":{"start":18,"value":"\"Actividad C\"","children":[{"start":19,"value":"Actividad C","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":35,"gherkinStepLine":16,"keywordType":"Action","textWithKeyword":"Y creo la tarea \"Tarea C\" en la actividad","stepMatchArguments":[{"group":{"start":14,"value":"\"Tarea C\"","children":[{"start":15,"value":"Tarea C","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":36,"gherkinStepLine":17,"keywordType":"Action","textWithKeyword":"Y creo la subtarea \"Subtarea C\" de la tarea","stepMatchArguments":[{"group":{"start":17,"value":"\"Subtarea C\"","children":[{"start":18,"value":"Subtarea C","children":[{}]},{"children":[{}]}]},"parameterTypeName":"string"}]},{"pwStepLine":37,"gherkinStepLine":18,"keywordType":"Outcome","textWithKeyword":"Entonces la jerarquía completa debe mostrarse en la UI","stepMatchArguments":[]},{"pwStepLine":38,"gherkinStepLine":19,"keywordType":"Outcome","textWithKeyword":"Y al recargar la página la jerarquía debe persistir","stepMatchArguments":[]}]},
]; // bdd-data-end