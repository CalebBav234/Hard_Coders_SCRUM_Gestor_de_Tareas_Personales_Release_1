"""Verifica la cobertura 2-way leyendo las tablas Ejemplos reales de los .feature."""
import itertools, re, sys
def ejemplos(path, tag):
    lines = open(path, encoding='utf-8').read().split('\n')
    i = next(k for k, l in enumerate(lines) if tag in l.split())
    j = next(k for k in range(i, len(lines)) if lines[k].strip().startswith('Ejemplos:'))
    rows = []
    for l in lines[j+1:]:
        if not l.strip().startswith('|'): break
        rows.append([c.strip() for c in l.strip().strip('|').split('|')])
    return rows[0], rows[1:]
def informe(path, tag, factores):
    head, rows = ejemplos(path, tag)
    idx = [head.index(f) for f in factores]
    niveles = {f: sorted({r[i] for r in rows}) for f, i in zip(factores, idx)}
    req = cov = 0; faltan = []
    for (fa, ia), (fb, ib) in itertools.combinations(list(zip(factores, idx)), 2):
        for va in niveles[fa]:
            for vb in niveles[fb]:
                req += 1
                if any(r[ia] == va and r[ib] == vb for r in rows): cov += 1
                else: faltan.append(f'{fa}={va} x {fb}={vb}')
    print(f'== {tag}  ({path.split("frontend/")[1]})')
    print('Factores y niveles:', {f: v for f, v in niveles.items()})
    print(f'Casos (filas Ejemplos): {len(rows)}')
    for r in rows: print('  ', ' | '.join(r))
    print(f'Pares requeridos: {req}  cubiertos: {cov}  cobertura: {100*cov/req:.1f} %')
    print('Pares faltantes:', faltan or 'ninguno'); print()
F = sys.argv[1]
informe(F + '/app-user-crud.feature', '@USR-INS-001', ['correo', 'nombres', 'apellidos', 'contraseña'])
informe(F + '/app-user-crud.feature', '@USR-UPD-001', ['correo', 'nombres', 'apellidos'])
head, rows = ejemplos(F + '/task-assignment-crud.feature', '@ASG-INS-001')
print('== @ASG-INS-001 (task-assignment-crud.feature)')
print('Columnas:', head, '-> factores variables en Ejemplos: 1 (motivo)')
for r in rows: print('  ', ' | '.join(r))
print('Pairwise 2-way no computable con un solo factor variable; el resto de factores (trabajador, autorización,')
print('estado del proyecto, duplicidad) está fijo o restringido en la UI (ver comentarios del .feature, líneas 22-35).')
