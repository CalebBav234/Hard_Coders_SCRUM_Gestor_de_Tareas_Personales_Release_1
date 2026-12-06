import { test } from '../fixtures/test-fixtures';
import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';

const { Given, Then } = createBdd(test);

Given('que navego a la página de login', async ({ loginPage }) => {
  await loginPage.goto();
});

Then('el formulario de inicio de sesión está visible', async ({ loginPage }) => {
  await expect(loginPage.emailField).toBeVisible();
  await expect(loginPage.passwordField).toBeVisible();
});

Then('el botón de ingreso está habilitado', async ({ loginPage }) => {
  await expect(loginPage.signInButton).toBeEnabled();
});
