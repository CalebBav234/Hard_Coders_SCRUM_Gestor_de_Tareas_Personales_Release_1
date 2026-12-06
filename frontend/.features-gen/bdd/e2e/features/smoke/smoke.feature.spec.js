// Generated from: e2e\features\smoke\smoke.feature
import { test } from "../../../../../e2e/fixtures/test-fixtures.ts";

test.describe('Smoke de arquitectura BDD + POM', () => {

  test('La página de login se carga y muestra el formulario de ingreso', async ({ Given, Then, And, loginPage }) => { 
    await Given('que navego a la página de login', null, { loginPage }); 
    await Then('el formulario de inicio de sesión está visible', null, { loginPage }); 
    await And('el botón de ingreso está habilitado', null, { loginPage }); 
  });

});

// == technical section ==

test.use({
  $test: [({}, use) => use(test), { scope: 'test', box: true }],
  $uri: [({}, use) => use('e2e\\features\\smoke\\smoke.feature'), { scope: 'test', box: true }],
  $bddFileData: [({}, use) => use(bddFileData), { scope: "test", box: true }],
});

const bddFileData = [ // bdd-data-start
  {"pwTestLine":6,"pickleLine":9,"tags":[],"steps":[{"pwStepLine":7,"gherkinStepLine":11,"keywordType":"Context","textWithKeyword":"Dado que navego a la página de login","stepMatchArguments":[]},{"pwStepLine":8,"gherkinStepLine":12,"keywordType":"Outcome","textWithKeyword":"Entonces el formulario de inicio de sesión está visible","stepMatchArguments":[]},{"pwStepLine":9,"gherkinStepLine":13,"keywordType":"Outcome","textWithKeyword":"Y el botón de ingreso está habilitado","stepMatchArguments":[]}]},
]; // bdd-data-end