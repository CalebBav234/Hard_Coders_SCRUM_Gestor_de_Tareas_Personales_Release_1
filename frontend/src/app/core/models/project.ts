/** Contrato HTTP de /api/projects (Épica 1). Montos en BOB, duraciones en minutos. */

export type ProjectStatusName = 'PLANIFICADO' | 'EN_EJECUCION' | 'EN_PAUSA' | 'FINALIZADO' | 'CANCELADO';

export interface UserSummary {
  userId: number;
  fullName: string;
  email: string | null;
  chief: boolean;
  active: boolean;
}

export interface Project {
  projectId: number;
  name: string;
  description: string | null;
  status: ProjectStatusName;
  closed: boolean;
  budgetBob: number;
  allocatedBudgetBob: number;
  estimatedDurationMinutes: number;
  manager: UserSummary;
  createdBy: UserSummary;
  currentRevision: number;
  createdAt: string;
  updatedAt: string;
  version: number;
  /** Permisos del actor calculados por el backend (solo para mostrar u ocultar acciones). */
  canEditDetails: boolean;
  canEditPlan: boolean;
  canDelegate: boolean;
  /** US2.2/US2.3: el actor puede construir la WBS y asignar Personal en este proyecto. */
  canManageHierarchy: boolean;
  allowedStatuses: ProjectStatusName[];
}

export interface PlanRevision {
  revisionNumber: number;
  budgetBob: number;
  estimatedDurationMinutes: number;
  changedAt: string;
  changedBy: UserSummary;
  reason: string;
}

export interface CreateProjectRequest {
  name: string;
  description: string | null;
  managerUserId: number;
  budgetBob: number;
  estimatedDurationMinutes: number;
  reason: string | null;
}

export interface UpdateProjectDetailsRequest {
  name: string;
  description: string | null;
  version: number;
}

export interface ReplanProjectRequest {
  budgetBob: number;
  estimatedDurationMinutes: number;
  reason: string;
  version: number;
}

export interface DelegateProjectRequest {
  managerUserId: number;
  reason: string;
  version: number;
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatusName, string> = {
  PLANIFICADO: 'Planificado',
  EN_EJECUCION: 'En ejecución',
  EN_PAUSA: 'En pausa',
  FINALIZADO: 'Finalizado',
  CANCELADO: 'Cancelado',
};

export function formatBob(amount: number | null | undefined): string {
  const value = Number(amount ?? 0);
  return `Bs ${new Intl.NumberFormat('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`;
}

export function formatMinutes(minutes: number | null | undefined): string {
  const total = Math.max(0, Math.floor(Number(minutes ?? 0)));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/**
 * Un día de proyecto equivale a una jornada laboral de 8 h (misma convención que las horas
 * "de jornada" de las tareas). La API y la BD siguen guardando la duración en minutos.
 */
export const WORKDAY_MINUTES = 8 * 60;

/** Límite razonable de captura para la duración de un proyecto (10 años de jornadas). */
export const MAX_PROJECT_DAYS = 3650;

/** Días (admite hasta 2 decimales, p. ej. 2.5) → minutos enteros que espera la API. */
export function daysToMinutes(days: number | string | null | undefined): number {
  const value = Number(days ?? 0);
  return Number.isFinite(value) && value > 0 ? Math.round(value * WORKDAY_MINUTES) : 0;
}

/** Minutos guardados → días para precargar un formulario (redondeado a 2 decimales). */
export function minutesToDays(minutes: number | null | undefined): number {
  const value = Math.max(0, Number(minutes ?? 0));
  return Math.round((value / WORKDAY_MINUTES) * 100) / 100;
}

/** Duración de proyecto legible en días: "15 días", "1 día", "2 días 4 h", "3 h". */
export function formatDays(minutes: number | null | undefined): string {
  const total = Math.max(0, Math.floor(Number(minutes ?? 0)));
  const days = Math.floor(total / WORKDAY_MINUTES);
  const rest = total % WORKDAY_MINUTES;
  if (days === 0) {
    return rest === 0 ? '0 días' : formatMinutes(rest);
  }
  const label = `${days} ${days === 1 ? 'día' : 'días'}`;
  return rest === 0 ? label : `${label} ${formatMinutes(rest)}`;
}

/** Quita tildes y pasa a minúsculas para buscar "maria" y encontrar "María". */
function normalizeForSearch(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Filtra usuarios por nombre o correo (sin distinguir tildes ni mayúsculas); "jefe" encuentra al Jefe. */
export function filterUsers(users: UserSummary[], term: string): UserSummary[] {
  const query = normalizeForSearch(term ?? '');
  if (query === '') {
    return users;
  }
  return users.filter(
    (user) =>
      normalizeForSearch(user.fullName).includes(query) ||
      normalizeForSearch(user.email ?? '').includes(query) ||
      (user.chief && 'jefe'.includes(query)),
  );
}

/**
 * Selección coherente con una búsqueda: se mantiene la actual si sigue entre los resultados,
 * se elige el único resultado si hay uno solo y, si no, se deja sin elegir (0).
 */
export function selectionAfterSearch(matches: UserSummary[], currentId: number | string | null | undefined): number {
  const current = Number(currentId ?? 0);
  if (matches.length === 1) {
    return matches[0].userId;
  }
  return matches.some((user) => user.userId === current) ? current : 0;
}

/** Texto de la opción: si hay homónimos se añade el correo para poder distinguirlos. */
export function userOptionLabel(user: UserSummary, all: UserSummary[]): string {
  const namesake = all.some((other) => other.userId !== user.userId && other.fullName === user.fullName);
  return `${user.fullName}${user.chief ? ' (Jefe)' : ''}${namesake ? ` — ${user.email}` : ''}`;
}
