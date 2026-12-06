export function uniqueSuffix(): string {
  const now = Date.now().toString(36);
  const random = Math.floor(Math.random() * 1000000)
    .toString(36)
    .padStart(6, '0');
  return `${now}-${random}`;
}

export interface ProcessData {
  projectName: string;
  stageName: string;
  activityName: string;
  taskName: string;
  subtaskName: string;
  budget: string;
  durationDays: string;
  estimatedHours: string;
}

export function buildProcessData(suffix: string): ProcessData {
  return {
    projectName: `Proyecto ${suffix}`,
    stageName: `Etapa ${suffix}`,
    activityName: `Actividad ${suffix}`,
    taskName: `Tarea ${suffix}`,
    subtaskName: `Subtarea ${suffix}`,
    budget: '1000.00',
    durationDays: '5',
    estimatedHours: '2.0',
  };
}
