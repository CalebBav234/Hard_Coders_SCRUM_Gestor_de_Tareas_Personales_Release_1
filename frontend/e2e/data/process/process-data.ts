export function uniqueSuffix(): string {
  const now = Date.now().toString(36);
  const random = Math.floor(Math.random() * 1000000)
    .toString(36)
    .padStart(6, '0');
  return `${now}-${random}`;
}

export interface ProcessData {
  projectName: string;
  budget: string;
  durationDays: string;
}

/** Añade el sufijo único al nombre que viene de la tabla Ejemplos, para que el escenario sea re-ejecutable. */
export function withSuffix(baseName: string, suffix: string): string {
  return `${baseName} ${suffix}`;
}
