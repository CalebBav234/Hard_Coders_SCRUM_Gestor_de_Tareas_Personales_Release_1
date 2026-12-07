import { defineConfig, devices } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';

const dbUrl = process.env.SPRING_DATASOURCE_URL || 'jdbc:postgresql://localhost:5432/gestor_tareas_test?currentSchema=task_manager';
const dbUser = process.env.SPRING_DATASOURCE_USERNAME || 'gestor_tareas_app';
const dbPassword = process.env.SPRING_DATASOURCE_PASSWORD || 'apppass';

export default defineConfig({
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:4200',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'bdd',
      testDir: defineBddProject({
        name: 'bdd',
        features: 'e2e/features/**/*.feature',
        steps: ['e2e/steps/**/*.ts', 'e2e/fixtures/test-fixtures.ts'],
        language: 'es',
        outputDir: '.features-gen/bdd',
      }).testDir,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'e2e',
      testDir: './e2e',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  webServer: process.env.E2E_SKIP_WEBSERVER ? undefined : [
    {
      command: 'mvn -f ../backend/pom.xml spring-boot:run',
      port: 8081,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: {
        SPRING_DATASOURCE_URL: dbUrl,
        SPRING_DATASOURCE_USERNAME: dbUser,
        SPRING_DATASOURCE_PASSWORD: dbPassword,
      },
    },
    {
      command: 'npm run start',
      url: 'http://localhost:4200/login',
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
});


