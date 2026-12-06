const env = (globalThis as typeof globalThis & {
  process?: { env?: Record<string, string | undefined> };
}).process?.env;

export const ENV = {
  baseURL: env?.E2E_BASE_URL || 'http://localhost:4200',
  apiURL: env?.E2E_API_URL || 'http://localhost:8081/api',
  chiefEmail: env?.E2E_CHIEF_EMAIL ?? 'jefe@gestor.local',
  chiefPassword: env?.E2E_CHIEF_PASSWORD ?? 'Gestor2026!',
};
