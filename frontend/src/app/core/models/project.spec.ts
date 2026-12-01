import { daysToMinutes, filterUsers, formatBob, formatDays, formatMinutes, minutesToDays } from './project';

describe('formatBob', () => {
  it('formats null as zero', () => {
    expect(formatBob(null)).toBe('Bs 0,00');
  });

  it('formats undefined as zero', () => {
    expect(formatBob(undefined)).toBe('Bs 0,00');
  });

  it('formats zero', () => {
    expect(formatBob(0)).toBe('Bs 0,00');
  });

  it('formats positive amount', () => {
    expect(formatBob(1500.5)).toBe('Bs 1.500,50');
  });
});

describe('formatMinutes', () => {
  it('formats null as zero minutes', () => {
    expect(formatMinutes(null)).toBe('0 min');
  });

  it('formats undefined as zero minutes', () => {
    expect(formatMinutes(undefined)).toBe('0 min');
  });

  it('formats zero minutes', () => {
    expect(formatMinutes(0)).toBe('0 min');
  });

  it('formats minutes only (under 1 hour)', () => {
    expect(formatMinutes(30)).toBe('30 min');
  });

  it('formats exact hours', () => {
    expect(formatMinutes(60)).toBe('1 h');
  });

  it('formats hours and minutes', () => {
    expect(formatMinutes(90)).toBe('1 h 30 min');
  });

  it('formats large values', () => {
    expect(formatMinutes(150)).toBe('2 h 30 min');
  });
});

describe('duración de proyectos en días (jornada de 8 h)', () => {
  it('formatea días exactos, singular, restos y valores vacíos', () => {
    expect(formatDays(7200)).toBe('15 días');
    expect(formatDays(480)).toBe('1 día');
    expect(formatDays(1200)).toBe('2 días 4 h');
    expect(formatDays(1000)).toBe('2 días 40 min');
    expect(formatDays(180)).toBe('3 h');
    expect(formatDays(0)).toBe('0 días');
    expect(formatDays(null)).toBe('0 días');
  });

  it('convierte entre días y minutos', () => {
    expect(daysToMinutes(15)).toBe(7200);
    expect(daysToMinutes('1.25')).toBe(600);
    expect(daysToMinutes(0)).toBe(0);
    expect(daysToMinutes(-3)).toBe(0);
    expect(daysToMinutes('abc')).toBe(0);
    expect(daysToMinutes(undefined)).toBe(0);
    expect(minutesToDays(7200)).toBe(15);
    expect(minutesToDays(1000)).toBe(2.08);
    expect(minutesToDays(null)).toBe(0);
  });
});

describe('filterUsers', () => {
  const users = [
    { userId: 1, fullName: 'Julia Mendoza', email: 'jefe@x.com', chief: true, active: true },
    { userId: 2, fullName: 'María López', email: 'maria@x.com', chief: false, active: true },
  ];

  it('devuelve todos sin término y filtra por nombre sin tildes, correo o "jefe"', () => {
    expect(filterUsers(users, '')).toHaveLength(2);
    expect(filterUsers(users, '  ')).toHaveLength(2);
    expect(filterUsers(users, 'maría').map((u) => u.userId)).toEqual([2]);
    expect(filterUsers(users, 'LOPEZ').map((u) => u.userId)).toEqual([2]);
    expect(filterUsers(users, 'jefe@').map((u) => u.userId)).toEqual([1]);
    expect(filterUsers(users, 'jef').map((u) => u.userId)).toEqual([1]);
    expect(filterUsers(users, 'zzz')).toEqual([]);
  });

  it('conserva el usuario ya elegido aunque no coincida', () => {
    expect(filterUsers(users, 'zzz', 1).map((u) => u.userId)).toEqual([1]);
  });
});
