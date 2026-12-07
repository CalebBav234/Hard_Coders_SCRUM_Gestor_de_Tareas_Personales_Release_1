"""Construye datos.json para los informes de la Etapa 6 a partir de artefactos reales.

Fuentes (solo lectura):
  - frontend/e2e/features/**/*.feature          (escenarios, tags, pasos, Ejemplos)
  - frontend/e2e/steps/*.ts                      (Step Definitions y llamadas a Pages/Components)
  - evidencias/playwright/resultados.json        (reporter JSON de Playwright, ejecución local)
  - evidencias/cobertura/jacoco/jacoco.csv       (JaCoCo)
  - evidencias/cobertura/vitest/coverage-final.json (Vitest coverage-v8, formato istanbul)

Salida: informes/fuente/datos.json y copia de capturas por escenario en
evidencias/{proceso-principal,app-user,task-assignment}/<CODIGO>.png

Uso: python3 -I construir_datos.py <raiz_repositorio>
"""
import csv
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(sys.argv[1]).resolve()
FE = ROOT / 'frontend'
DOC = ROOT / 'docs' / 'GCS-1RA-INSTANCIA'
EVI = DOC / 'evidencias'
OUT = DOC / 'informes' / 'fuente' / 'datos.json'

FIXTURE_CLASS = {
    'loginPage': 'LoginPage', 'projectListPage': 'ProjectListPage',
    'projectWorkspacePage': 'ProjectWorkspacePage', 'wbsComponent': 'WbsComponent',
    'taskFormComponent': 'TaskFormComponent', 'assignmentDialogPage': 'AssignmentDialogPage',
    'userListPage': 'UserListPage', 'userFormPage': 'UserFormPage',
    'userDetailPage': 'UserDetailPage', 'userEditPage': 'UserEditPage',
    'confirmationDialog': 'ConfirmationDialogComponent',
}
CLASS_FILE = {c: ('components/' if c.endswith('Component') else 'pages/') + c + '.ts'
              for c in FIXTURE_CLASS.values()}
HELPERS_TA = {'openAssignmentsDialog'}

# Casos cuyo resultado esperado es un rechazo o una restricción (flujo no feliz).
UNHAPPY = {
    'USR-INS-008', 'USR-INS-009', 'USR-INS-010', 'USR-INS-011', 'USR-INS-012', 'USR-INS-013',
    'USR-INS-014', 'USR-UPD-005', 'USR-UPD-006', 'USR-UPD-007', 'USR-UPD-008', 'USR-UPD-010',
    'ASG-INS-004', 'ASG-INS-007', 'ASG-UPD-004',
}


def rel(p: Path) -> str:
    return str(p.relative_to(ROOT))


# ---------------------------------------------------------------- features
def parse_feature(path: Path):
    lines = path.read_text(encoding='utf-8-sig').split('\n')
    feature = next(l.split(':', 1)[1].strip() for l in lines if l.strip().startswith('Característica:'))
    scenarios, pending_tags, cur = [], [], None
    i = 0
    while i < len(lines):
        s = lines[i].strip()
        if s.startswith('@'):
            pending_tags = [t[1:] for t in s.split()]
            if cur and lines[i + 1].strip().startswith('Ejemplos'):
                cur['_ex_tags'] = pending_tags
                pending_tags = []
        elif s.startswith(('Escenario:', 'Esquema del escenario:')):
            cur = {'feature_file': rel(path), 'feature': feature, 'line': i + 1,
                   'outline': s.startswith('Esquema'), 'title': s.split(':', 1)[1].strip(),
                   'tags': pending_tags, 'steps': [], 'examples': None}
            scenarios.append(cur)
            pending_tags = []
        elif cur and re.match(r'^(Dado|Cuando|Entonces|Y|Pero)\s', s):
            kw, text = s.split(' ', 1)
            cur['steps'].append({'kw': kw, 'text': text, 'line': i + 1})
        elif cur and s.startswith('Ejemplos'):
            # admite varios bloques «Ejemplos: <nombre>» con tags propios; las filas se numeran
            # de forma continua, igual que playwright-bdd («Ejemplos: #N»)
            rows = []
            j = i + 1
            while j < len(lines) and lines[j].strip().startswith('|'):
                rows.append({'cells': [c.strip() for c in lines[j].strip().strip('|').split('|')], 'line': j + 1})
                j += 1
            block = {'name': s.split(':', 1)[1].strip(), 'tags': cur.pop('_ex_tags', [])}
            for r in rows[1:]:
                r.update(block=block['name'], block_tags=block['tags'], header=rows[0]['cells'])
            if cur['examples'] is None:
                cur['examples'] = {'header': rows[0]['cells'], 'rows': [], 'blocks': []}
            cur['examples']['rows'] += rows[1:]
            cur['examples']['blocks'].append(block)
            i = j - 1
        i += 1
    return scenarios


# ---------------------------------------------------------------- steps
def cucumber_to_regex(expr: str) -> re.Pattern:
    out = re.escape(expr).replace(r'\{string\}', r'"([^"]*)"').replace(r'\ ', ' ')
    return re.compile('^' + out + '$')


def parse_steps(path: Path):
    src = path.read_text(encoding='utf-8-sig').split('\n')
    defs, i = [], 0
    while i < len(src):
        m = re.match(r"^(Given|When|Then)\('((?:[^'\\]|\\.)*)'", src[i])
        if m:
            start, depth, j, seen = i, 0, i, False
            while j < len(src):
                depth += src[j].count('{') - src[j].count('}')
                if src[j].count('{'):
                    seen = True
                if seen and depth <= 0 and src[j].rstrip().endswith(');'):
                    break
                j += 1
            body = '\n'.join(src[start:j + 1])
            calls = []
            for fx, meth in re.findall(r'\b(' + '|'.join(FIXTURE_CLASS) + r')\.(\w+)\(', body):
                c = f'{FIXTURE_CLASS[fx]}.{meth}'
                if c not in calls:
                    calls.append(c)
            for fx, prop in re.findall(r'\b(' + '|'.join(FIXTURE_CLASS) + r')\.(\w+)\b(?!\s*\()', body):
                c = f'{FIXTURE_CLASS[fx]}.{prop} (locator)'
                if prop != 'page' and c not in calls:
                    calls.append(c)
            for h in HELPERS_TA:
                if re.search(r'\b' + h + r'\(', body):
                    calls.insert(0, f'{h}() [helper en el step file]')
            direct = bool(re.search(r'\bpage\.getBy|\.page\.getBy|\.locator\(', body))
            api = bool(re.search(r'request\.(get|post|put|delete)\(|createUserViaApi|setupTaskHierarchy|createAssignmentViaApi|getUserViaApi', body))
            defs.append({'kind': m.group(1), 'expr': m.group(2), 'file': rel(path), 'line': start + 1,
                         'end': j + 1, 'calls': calls, 'direct_locator': direct, 'api': api,
                         're': cucumber_to_regex(m.group(2))})
            i = j
        i += 1
    return defs


def helper_calls(path: Path, name: str):
    src = path.read_text(encoding='utf-8-sig')
    m = re.search(r'async function ' + name + r'\([\s\S]*?\n}\n', src)
    return [f'{FIXTURE_CLASS[f]}.{x}' for f, x in re.findall(r'\b(' + '|'.join(FIXTURE_CLASS) + r')\.(\w+)\(', m.group(0))]


# ---------------------------------------------------------------- results
def load_results():
    d = json.loads((EVI / 'playwright' / 'resultados.json').read_text(encoding='utf-8'))
    out = []

    def walk(suite, path):
        for sp in suite.get('specs', []):
            for t in sp['tests']:
                rs = t['results']
                last = rs[-1]
                shots = [a['path'] for a in last.get('attachments', []) if a.get('contentType') == 'image/png' and a.get('path')]
                err = (last.get('error') or {}).get('message', '')
                out.append({'project': t['projectName'], 'file': suite.get('file') or sp.get('file'),
                            'path': path + [sp['title']], 'title': sp['title'], 'tags': sp.get('tags', []),
                            'status': last['status'], 'outcome': t.get('status'), 'retries': len(rs) - 1,
                            'duration_ms': last['duration'], 'start': last.get('startTime'),
                            'shot': shots[0] if shots else None, 'error': re.sub(r'\x1b\[[0-9;]*m', '', err)[:400]})
        for c in suite.get('suites', []):
            walk(c, path + [c['title']])

    for s in d['suites']:
        walk(s, [s['title']])
    return d['stats'], out


# ---------------------------------------------------------------- coverage
def jacoco():
    rows = list(csv.DictReader((EVI / 'cobertura' / 'jacoco' / 'jacoco.csv').open(encoding='utf-8')))
    res = {}
    for m in ('INSTRUCTION', 'BRANCH', 'LINE', 'METHOD', 'COMPLEXITY'):
        c = sum(int(r[m + '_COVERED']) for r in rows)
        mi = sum(int(r[m + '_MISSED']) for r in rows)
        res[m] = {'covered': c, 'missed': mi, 'pct': round(100 * c / (c + mi), 2)}
    res['classes'] = len(rows)
    return res


def vitest():
    log = (EVI / 'ejecucion' / 'vitest-coverage_2026-12-05.log').read_text(encoding='utf-8')
    res = {}
    for k, name in (('statements', 'Statements'), ('branches', 'Branches'), ('functions', 'Functions'), ('lines', 'Lines')):
        m = re.search(name + r'\s*:\s*([\d.]+)% \( (\d+)/(\d+) \)', log)
        res[k] = {'pct': float(m.group(1)), 'covered': int(m.group(2)), 'total': int(m.group(3))}
    tf = re.search(r'Tests\s+(\d+) passed \((\d+)\)', log)
    res['tests_passed'] = int(tf.group(1))
    res['files'] = len(json.loads((EVI / 'cobertura' / 'vitest' / 'coverage-final.json').read_text(encoding='utf-8')))
    return res


def _vitest_recalculo():
    d = json.loads((EVI / 'cobertura' / 'vitest' / 'coverage-final.json').read_text(encoding='utf-8'))
    st = br = fn = 0
    stc = brc = fnc = 0
    lines_all, lines_cov = 0, 0
    for f in d.values():
        s = f['s']; st += len(s); stc += sum(1 for v in s.values() if v > 0)
        for arr in f['b'].values():
            br += len(arr); brc += sum(1 for v in arr if v > 0)
        fn += len(f['f']); fnc += sum(1 for v in f['f'].values() if v > 0)
        per_line = {}
        for k, loc in f['statementMap'].items():
            ln = loc['start']['line']
            per_line[ln] = max(per_line.get(ln, 0), s[k])
        lines_all += len(per_line); lines_cov += sum(1 for v in per_line.values() if v > 0)
    pct = lambda c, t: round(100 * c / t, 2)
    return {'statements': {'covered': stc, 'total': st, 'pct': pct(stc, st)},
            'branches': {'covered': brc, 'total': br, 'pct': pct(brc, br)},
            'functions': {'covered': fnc, 'total': fn, 'pct': pct(fnc, fn)},
            'lines': {'covered': lines_cov, 'total': lines_all, 'pct': pct(lines_cov, lines_all)},
            'files': len(d)}


# ---------------------------------------------------------------- main
def technique(tags):
    for t, n in (('pairwise', 'Pairwise (EP+BVA)'), ('bva', 'BVA'), ('ep', 'EP'), ('seguridad', 'EP (seguridad)'),
                 ('happy-path', 'Happy Path')):
        if t in tags:
            return n
    return 'Happy Path'


def operation(tags, feature_file):
    for t, n in (('insert', 'INSERT'), ('update', 'UPDATE'), ('delete', 'DELETE')):
        if t in tags:
            return n
    if 'select' in tags:
        return None
    return 'PROCESO' if 'proceso-principal' in feature_file else 'SMOKE'


def main():
    step_defs = []
    for p in sorted((FE / 'e2e' / 'steps').glob('*.ts')):
        step_defs += parse_steps(p)
    ta_helper = helper_calls(FE / 'e2e' / 'steps' / 'task-assignment.steps.ts', 'openAssignmentsDialog')

    stats, results = load_results()
    bdd_results = [r for r in results if r['project'] == 'bdd']
    legacy = [r for r in results if r['project'] == 'e2e']
    used = set()

    cases = []
    folders = {'proceso-principal': 'proceso-principal', 'app-user-crud': 'app-user', 'task-assignment-crud': 'task-assignment', 'smoke': 'smoke'}
    for fpath in sorted((FE / 'e2e' / 'features').rglob('*.feature')):
        for sc in parse_feature(fpath):
          code_tag = next((t for t in sc['tags'] if re.match(r'^(USR|ASG)-', t)), None)
          fstem = fpath.stem.replace('.feature', '')
          rows = sc['examples']['rows'] if sc['examples'] else [None]
          for idx, row in enumerate(rows, start=1):
            # traza de pasos (en esquemas, con los valores de la fila sustituidos)
            trace = []
            for st in sc['steps']:
                txt = st['text']
                if row:
                    for h, v in zip(row['header'], row['cells']):
                        txt = txt.replace(f'<{h}>', v)
                cand = [d for d in step_defs if d['re'].match(txt)]
                if not cand and sc['outline']:
                    # paso con <placeholders>: se compara reemplazando por un valor genérico
                    probe = re.sub(r'<[^>]+>', 'x', txt)
                    cand = [d for d in step_defs if d['re'].match(probe)]
                d = cand[0] if cand else None
                calls = []
                if d:
                    for c in d['calls']:
                        calls += ta_helper if c.startswith('openAssignmentsDialog') else [c]
                trace.append({'kw': st['kw'], 'text': txt, 'template': st['text'], 'feature_line': st['line'],
                              'def': f"{d['kind']}('{d['expr']}')" if d else None,
                              'def_loc': f"{d['file']}:{d['line']}" if d else 'SIN DEFINICIÓN',
                              'calls': list(dict.fromkeys(calls)), 'direct_locator': d['direct_locator'] if d else None,
                              'api': d['api'] if d else None})
            if True:
                if row:
                    code = row['cells'][0]
                    data = dict(zip(row['header'][1:], row['cells'][1:]))
                else:
                    code = code_tag or ('SMOKE-01' if fstem == 'smoke' else fstem)
                    vals = [v for s in trace for v in re.findall(r'"([^"]*)"', s['text'])]
                    data = {'valores en pasos': '; '.join(vals)} if vals else {}
                # resultado
                match = None
                for r in bdd_results:
                    if id(r) in used or not r['file'].endswith(Path(sc['feature_file']).name + '.spec.js'):
                        continue
                    if sc['outline']:
                        if sc['title'] in r['path'] and r['title'].startswith(f'Ejemplos: #{idx}'):
                            match = r
                            break
                    elif r['title'] == sc['title']:
                        match = r
                        break
                if match:
                    used.add(id(match))
                shot_rel = None
                if match and match['shot']:
                    src = Path(match['shot'])
                    folder = EVI / folders.get(fstem, fstem)
                    folder.mkdir(parents=True, exist_ok=True)
                    suffix = '' if match['status'] == 'passed' else '_FAIL'
                    dst = folder / f'{code}{suffix}.png'
                    shutil.copyfile(src, dst)
                    shot_rel = rel(dst)
                status = {'passed': 'PASS', 'failed': 'FAIL', 'timedOut': 'FAIL', 'skipped': 'NO EJECUTADO',
                          'interrupted': 'BLOCKED'}.get(match['status'], 'NO EJECUTADO') if match else 'NO EJECUTADO'
                tags = sc['tags'] + (row['block_tags'] if row else [])
                then_steps = [s['text'] for s in trace if s['kw'] == 'Entonces'] + \
                    [s['text'] for k, s in enumerate(trace) if s['kw'] == 'Y' and any(p['kw'] == 'Entonces' for p in trace[:k])]
                given = [s['text'] for s in trace if s['kw'] == 'Dado'] + \
                    [s['text'] for k, s in enumerate(trace) if s['kw'] == 'Y' and all(p['kw'] in ('Dado', 'Y') for p in trace[:k])]
                cases.append({
                    'code': code, 'scenario_tag': code_tag, 'feature': sc['feature'], 'feature_file': sc['feature_file'],
                    'feature_line': sc['line'], 'example_line': row['line'] if row else None, 'example_index': idx if row else None,
                    'title': sc['title'], 'outline': sc['outline'], 'tags': tags,
                    'examples_block': row['block'] if row else None,
                    'table': ('app_user' if 'app_user' in tags else 'task_assignment' if 'asg' in tags else
                              'proceso_principal' if fstem == 'proceso-principal' else 'smoke'),
                    'operation': operation(tags, fstem) or ('SELECT-DETALLE' if 'DETAIL' in (code or '') else 'SELECT-LISTADO'),
                    'technique': technique(tags), 'type': 'Unhappy' if code in UNHAPPY else 'Happy',
                    'data': data, 'preconditions': given, 'expected': then_steps, 'steps': trace,
                    'status': status, 'retries': match['retries'] if match else None,
                    'duration_ms': match['duration_ms'] if match else None, 'start': match['start'] if match else None,
                    'error': match['error'] if match else None, 'screenshot': shot_rel,
                    'generated_spec': rel(FE / match['file']) if match else None,
                })

    legacy_rows = [{'suite': r['path'][1] if len(r['path']) > 1 else r['path'][0], 'file': 'frontend/' + r['file'],
                    'title': r['title'], 'status': 'PASS' if r['status'] == 'passed' else 'FAIL',
                    'duration_ms': r['duration_ms']} for r in legacy]
    unmatched = [r['title'] for r in bdd_results if id(r) not in used]

    run_meta = json.loads((DOC / 'informes' / 'fuente' / 'ejecucion_meta.json').read_text(encoding='utf-8'))
    data = {'run': run_meta, 'playwright_stats': stats, 'cases': cases, 'legacy_e2e': legacy_rows,
            'unmatched_results': unmatched, 'jacoco': jacoco(), 'vitest': vitest(),
            'step_definitions': [{k: v for k, v in d.items() if k != 're'} for d in step_defs]}
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
    by = {}
    for c in cases:
        by[c['status']] = by.get(c['status'], 0) + 1
    print('casos BDD:', len(cases), by, '| legacy:', len(legacy_rows), '| sin emparejar:', unmatched)
    print('pasos sin definición:', [(c['code'], s['text']) for c in cases for s in c['steps'] if s['def'] is None])


if __name__ == '__main__':
    main()
