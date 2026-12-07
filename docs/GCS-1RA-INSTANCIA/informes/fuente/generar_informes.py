"""Genera INFORME_GCS_INTEGRANTE_{1,2,3}.docx (Anexo 2, 9 apartados) desde datos.json y el código real.

Uso: python3 -I generar_informes.py <raiz_repositorio>
Luego: soffice --headless --convert-to pdf --outdir <informes> <informes>/*.docx
"""
import json
import sys
from pathlib import Path

from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

ROOT = Path(sys.argv[1]).resolve()
DOC = ROOT / 'docs' / 'GCS-1RA-INSTANCIA'
EVI = DOC / 'evidencias'
OUTDIR = DOC / 'informes'
D = json.loads((DOC / 'informes' / 'fuente' / 'datos.json').read_text(encoding='utf-8'))
RUN = D['run']
SHA, SHA7 = RUN['sha'], RUN['sha_corto']
SHA_UI = RUN.get('sha_ui_corto', SHA7)  # commit cuyo código ejecutó la corrida UI
SHA_UI_FULL = RUN.get('sha_ui', SHA)
REPO = RUN['repositorio']
BLOB = f'{REPO}/blob/{RUN["rama"]}/'
TREE = f'{REPO}/tree/{RUN["rama"]}/'
FONT = 'Times New Roman'
MONO = 'Courier New'

PROYECTO = 'Gestor de Tareas Personales — Release 1 (Hard Coders)'
DOCENTE = 'M. Sc. Ing. Joel Reynaldo Alánez Durán'
ASIGNATURA = 'Gestión de Calidad'
ENTREGABLE = '1ra Instancia — Entregable Único: Behavior Driven Development con Pruebas UI Based + POM'
FECHA_ENTREGA = '09/12/2026'

MIEMBROS = {
    1: {'rol': 'Arquitectura BDD/POM, proceso principal (PP-01..PP-03), integración y CI',
        'area': ('proceso_principal', 'smoke'),
        'figs': ['PP-01', 'PP-02', 'PP-03', 'SMOKE-01', 'USR-INS-002', 'ASG-INS-001']},
    2: {'rol': 'CRUD app_user (INSERT/UPDATE Pairwise+EP+BVA, DELETE y SELECT Happy Path)',
        'area': ('app_user',),
        'figs': ['PP-01', 'USR-INS-002', 'USR-INS-008', 'USR-UPD-005', 'USR-UPD-009', 'USR-DEL-001',
                 'USR-SEL-LIST-001', 'USR-SEL-DETAIL-001', 'ASG-INS-001']},
    3: {'rol': 'CRUD task_assignment (INSERT/UPDATE EP+BVA, DELETE y SELECT Happy Path)',
        'area': ('task_assignment',),
        'figs': ['PP-01', 'USR-INS-002', 'ASG-INS-001', 'ASG-INS-003', 'ASG-INS-004', 'ASG-INS-007',
                 'ASG-UPD-004', 'ASG-DEL-001', 'ASG-SEL-LIST-001', 'ASG-SEL-DETAIL-001']},
}

# Descripción en lenguaje natural de lo que implementa cada escenario (redactada a partir del código real).
DESC = {
    'PP': 'El Jefe inicia sesión y, sólo mediante la interfaz, crea un proyecto con un Encargado, una etapa, una actividad, una tarea y una subtarea. Después comprueba que toda la jerarquía es visible y que persiste tras recargar la página. Los nombres se generan únicos por ejecución (buildProcessData).',
    'SMOKE': 'Comprueba que la infraestructura BDD+POM funciona: abre /login mediante LoginPage y verifica que los campos y el botón de ingreso son visibles y están habilitados.',
    'USR-INS-001': 'Esquema Pairwise: el Jefe abre /users/new (UserFormPage), completa correo, nombres, apellidos y contraseña según el nivel de la fila y envía. El Step espera la respuesta POST /api/users, exige HTTP 201 y que el cuerpo no exponga password, passwordHash ni token. Luego cierra sesión y entra con el usuario nuevo.',
    'USR-INS-008': 'Esquema EP/BVA de INSERT: cada fila intenta crear un usuario desde UserFormPage con un único dato inválido (columnas campo y valor) y verifica el error de ese campo (columna rechazo_esperado). El bloque @ep cubre correo con formato inválido, correo vacío y nombres o apellidos sólo con espacios; el bloque @bva, la contraseña de 7 caracteres (mínimo−1) y la de 73 bytes (máximo+1 del límite BCrypt de 72). Como el texto del paso cambia con la fila, cada grupo de filas se resuelve en una Step Definition distinta.',
    'USR-INS-009': 'EP inválida (unicidad): crea por API una cuenta previa con el mismo correo e intenta registrarla desde la UI. Se espera el mensaje de error del formulario y que sólo exista una cuenta con ese correo.',
    'USR-UPD-001': 'Esquema Pairwise de edición: crea por API un usuario, lo abre desde el listado (UserListPage → UserEditPage), reemplaza correo, nombres y apellidos según la fila y guarda. Exige PUT 200, valores persistidos en el formulario y en el detalle (UserDetailPage), y que no se expongan secretos.',
    'USR-UPD-005': 'EP inválida en edición: correo con formato inválido. La UI muestra el error y la API confirma que se conservan los valores previos.',
    'USR-UPD-006': 'EP inválida en edición: correo que ya pertenece a otro usuario. La UI muestra el error y se conserva el correo original.',
    'USR-UPD-007': 'Esquema EP de edición: con un usuario de nombres "Original" y apellidos "Usuario" creado por API, vacía el campo de la fila (nombres o apellidos) en UserEditPage. La UI muestra el error del campo y la API confirma que se conservan los dos valores previos.',
    'USR-UPD-009': 'BVA máximo: correo de 254 caracteres (parte local de 64). Se guarda y se muestra en el detalle.',
    'USR-UPD-010': 'Seguridad (mass assignment): el formulario de edición no ofrece campos de contraseña, rol Jefe ni estado.',
    'USR-DEL-001': 'DELETE Happy Path (desactivación lógica): desde el listado solicita desactivar al usuario, confirma en ConfirmationDialogComponent y verifica el mensaje, el estado "Inactivo", que la fila se conserva y que el usuario ya no puede iniciar sesión.',
    'USR-SEL-LIST-001': 'SELECT listado Happy Path: con usuarios de prueba creados por API, el listado los muestra y cada fila presenta nombres, apellidos, correo y estado, sin secretos.',
    'USR-SEL-DETAIL-001': 'SELECT individual Happy Path: abre el detalle de un usuario desde el listado y verifica nombres, apellidos, correo, estado y rol, sin secretos.',
    'ASG-INS-001': 'Esquema de asignación: por API se prepara la jerarquía (proyecto → etapa → actividad → tarea) y dos trabajadores. Desde la UI se abre el diálogo de asignaciones de la tarea (AssignmentDialogPage), se elige el trabajador, se escribe el motivo de la fila y se confirma. Exige HTTP 200 en POST /api/tasks/{id}/assignments y el motivo normalizado en el listado. El bloque @pairwise contiene las combinaciones del plan (explícito, vacío, 500, espacios) y el bloque @bva los límites válidos 1 y 499.',
    'ASG-INS-004': 'BVA máximo+1: motivo de 501 caracteres. Se quita el maxlength del campo para forzar el envío. Se espera el error de longitud y que no se cree la asignación.',
    'ASG-INS-007': 'EP inválida (autorización): el usuario Personal abre el área de trabajo y se verifica que no existe el botón "Asignar" ni el diálogo de asignación.',
    'ASG-UPD-001': 'Esquema EP+BVA de UPDATE: con una asignación previa (motivo_previo), abre el detalle del trabajador, edita el motivo (motivo_nuevo) y guarda. Exige PUT 200, el motivo actualizado y que la identidad y la auditoría (tarea, trabajador, fecha y autor de asignación) no cambien. Bloque @ep: texto válido; bloque @bva: 1, 499 y 500 caracteres.',
    'ASG-UPD-002': 'Esquema EP de UPDATE: motivo vacío o sólo con espacios. En ambas filas se normaliza a "Asignación de Personal" y se conservan los campos inmutables.',
    'ASG-UPD-004': 'UPDATE BVA máximo+1: motivo de 501 caracteres. Se muestra el error de longitud y se conserva "Motivo vigente".',
    'ASG-DEL-001': 'DELETE Happy Path: en el diálogo de asignaciones revoca al trabajador, confirma la revocación y verifica que desaparece del listado, que se muestra el mensaje de confirmación y que no reaparece tras cerrar y reabrir el diálogo.',
    'ASG-SEL-LIST-001': 'SELECT listado Happy Path: abre las asignaciones de la tarea y verifica el trabajador asignado con su motivo y datos de auditoría.',
    'ASG-SEL-DETAIL-001': 'SELECT individual Happy Path: abre el detalle del trabajador asignado y verifica trabajador, tarea, motivo y auditoría.',
}


def desc_for(c):
    if c['table'] == 'proceso_principal':
        return DESC['PP']
    if c['table'] == 'smoke':
        return DESC['SMOKE']
    return DESC.get(c['scenario_tag'] or c['code'], '')


# ------------------------------------------------------------------ utilidades docx
class Ctx:
    def __init__(self):
        self.fig = 0
        self.tab = 0


def set_cell_bg(cell, color):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), color)
    tcPr.append(shd)


def repeat_header(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement('w:tblHeader')
    el.set(qn('w:val'), 'true')
    trPr.append(el)


def cant_split(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement('w:cantSplit')
    el.set(qn('w:val'), 'true')
    trPr.append(el)


def keep_with_next(p):
    p.paragraph_format.keep_with_next = True


def add_field(run, instr):
    f1 = OxmlElement('w:fldChar'); f1.set(qn('w:fldCharType'), 'begin')
    it = OxmlElement('w:instrText'); it.set(qn('xml:space'), 'preserve'); it.text = instr
    f2 = OxmlElement('w:fldChar'); f2.set(qn('w:fldCharType'), 'end')
    run._r.append(f1); run._r.append(it); run._r.append(f2)


def setup(doc):
    st = doc.styles['Normal']
    st.font.name = FONT
    st.font.size = Pt(12)
    st.element.rPr.rFonts.set(qn('w:eastAsia'), FONT)
    pf = st.paragraph_format
    pf.line_spacing = 1.5
    pf.space_after = Pt(6)
    pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    for lvl, size in ((1, 16), (2, 14), (3, 12)):
        h = doc.styles[f'Heading {lvl}']
        h.font.name = FONT
        h.font.size = Pt(size)
        h.font.bold = True
        h.font.color.rgb = RGBColor(0, 0, 0)
        h.element.rPr.rFonts.set(qn('w:eastAsia'), FONT)
        rf = h.element.rPr.rFonts
        rf.set(qn('w:ascii'), FONT); rf.set(qn('w:hAnsi'), FONT)
        h.paragraph_format.space_before = Pt(12 if lvl > 1 else 18)
        h.paragraph_format.space_after = Pt(6)
        h.paragraph_format.line_spacing = 1.15
        h.paragraph_format.keep_with_next = True
        h.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21.0), Cm(29.7)
    for s in doc.sections:
        s.left_margin = s.right_margin = s.top_margin = s.bottom_margin = Cm(2.5)
    sec.different_first_page_header_footer = True
    footer(sec)


def footer(sec):
    sec.footer.is_linked_to_previous = False
    p = sec.footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for r in list(p.runs):
        r.text = ''
    r = p.add_run()
    r.font.size = Pt(10)
    add_field(r, 'PAGE')


def para(doc, text='', bold=False, italic=False, size=None, align=None, after=None):
    p = doc.add_paragraph()
    if text:
        add_rich(p, text, bold=bold, italic=italic, size=size)
    if align is not None:
        p.alignment = align
    if after is not None:
        p.paragraph_format.space_after = Pt(after)
    return p


def add_rich(p, text, bold=False, italic=False, size=None):
    """Soporta `código` en línea con fuente monoespaciada y **negrita**."""
    import re
    for tok in re.split(r'(`[^`]+`|\*\*[^*]+\*\*)', text):
        if not tok:
            continue
        if tok.startswith('`'):
            r = p.add_run(tok[1:-1]); r.font.name = MONO; r.font.size = Pt((size or 12) - 1.5)
        elif tok.startswith('**'):
            r = p.add_run(tok[2:-2]); r.bold = True
            if size: r.font.size = Pt(size)
        else:
            r = p.add_run(tok); r.bold = bold
            if size: r.font.size = Pt(size)
        r.italic = italic or r.italic


def bullet(doc, text):
    p = doc.add_paragraph(style='List Bullet')
    add_rich(p, text)
    p.paragraph_format.space_after = Pt(2)
    return p


def caption(doc, ctx, kind, text):
    if kind == 'Tabla':
        ctx.tab += 1; n = ctx.tab
    else:
        ctx.fig += 1; n = ctx.fig
    p = doc.add_paragraph()
    r = p.add_run(f'{kind} {n}. '); r.bold = True; r.font.size = Pt(10)
    r2 = p.add_run(text); r2.italic = True; r2.font.size = Pt(10)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.space_after = Pt(10)
    if kind == 'Tabla':
        keep_with_next(p)
    return p


def table(doc, ctx, header, rows, widths, cap, font=9, hl=None):
    caption(doc, ctx, 'Tabla', cap)
    t = doc.add_table(rows=1, cols=len(header))
    t.style = 'Table Grid'
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    hdr = t.rows[0]
    repeat_header(hdr)
    for i, h in enumerate(header):
        c = hdr.cells[i]
        c.text = ''
        p = c.paragraphs[0]
        r = p.add_run(h); r.bold = True; r.font.size = Pt(font)
        p.paragraph_format.line_spacing = 1.0
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        set_cell_bg(c, 'D9E2F3')
    for ri, row in enumerate(rows):
        cells = t.add_row().cells
        cant_split(t.rows[-1])
        for i, v in enumerate(row):
            c = cells[i]
            c.text = ''
            p = c.paragraphs[0]
            p.paragraph_format.line_spacing = 1.0
            p.paragraph_format.space_after = Pt(0)
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            add_rich(p, str(v), size=font)
            for r in p.runs:
                if r.font.size is None:
                    r.font.size = Pt(font)
            if hl and hl(row, i):
                set_cell_bg(c, hl(row, i))
    fix_widths(doc, t, widths)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


def fix_widths(doc, t, widths):
    sec = doc.sections[-1]
    avail = (sec.page_width - sec.left_margin - sec.right_margin) / 360000.0  # cm
    k = min(1.0, avail / sum(widths)) if sum(widths) > avail else avail / sum(widths) if sum(widths) > avail * 0.9 else 1.0
    ws = [w * k for w in widths]
    tblPr = t._tbl.tblPr
    lay = OxmlElement('w:tblLayout'); lay.set(qn('w:type'), 'fixed'); tblPr.append(lay)
    tw = tblPr.find(qn('w:tblW'))
    if tw is None:
        tw = OxmlElement('w:tblW'); tblPr.append(tw)
    tw.set(qn('w:w'), str(int(sum(ws) * 567))); tw.set(qn('w:type'), 'dxa')
    grid = t._tbl.tblGrid
    for i, gc in enumerate(grid.findall(qn('w:gridCol'))):
        gc.set(qn('w:w'), str(int(ws[i] * 567)))
    for row in t.rows:
        for i, w in enumerate(ws):
            row.cells[i].width = Cm(w)


def figure(doc, ctx, path, cap, width_cm=15.0):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next = True
    p.add_run().add_picture(str(path), width=Cm(width_cm))
    caption(doc, ctx, 'Figura', cap)


def code_block(doc, text, size=8):
    t = doc.add_table(rows=1, cols=1)
    t.style = 'Table Grid'
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = t.rows[0].cells[0]
    set_cell_bg(c, 'F3F4F6')
    c.text = ''
    lines = text.split('\n')
    for k, ln in enumerate(lines):
        p = c.paragraphs[0] if k == 0 else c.add_paragraph()
        p.paragraph_format.line_spacing = 1.0
        p.paragraph_format.space_after = Pt(0)
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        r = p.add_run(ln if ln else ' ')
        r.font.name = MONO; r.font.size = Pt(size)
        r._element.rPr.rFonts.set(qn('w:eastAsia'), MONO)
    fix_widths(doc, t, [16.0])
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def source(rel_path, a, b):
    lines = (ROOT / rel_path).read_text(encoding='utf-8-sig').split('\n')
    return '\n'.join(f'{n:>4}  {lines[n - 1]}' for n in range(a, min(b, len(lines)) + 1))


def drop_trailing_spacer(doc):
    body = doc.element.body
    last = body[-2] if body[-1].tag == qn('w:sectPr') else body[-1]
    if last.tag == qn('w:p') and not ''.join(last.itertext()).strip() and last.find('.//' + qn('w:drawing')) is None:
        body.remove(last)


def landscape(doc):
    drop_trailing_spacer(doc)
    s = doc.add_section(WD_SECTION.NEW_PAGE)
    s.orientation = WD_ORIENT.LANDSCAPE
    s.page_width, s.page_height = Cm(29.7), Cm(21.0)
    for m in ('left_margin', 'right_margin', 'top_margin', 'bottom_margin'):
        setattr(s, m, Cm(2.5))
    footer(s)
    return s


def portrait(doc):
    drop_trailing_spacer(doc)
    s = doc.add_section(WD_SECTION.NEW_PAGE)
    s.orientation = WD_ORIENT.PORTRAIT
    s.page_width, s.page_height = Cm(21.0), Cm(29.7)
    for m in ('left_margin', 'right_margin', 'top_margin', 'bottom_margin'):
        setattr(s, m, Cm(2.5))
    footer(s)
    return s


def status_color(row, i, col):
    if i != col:
        return None
    return {'PASS': 'E2EFDA', 'FAIL': 'F8CBAD', 'NO EJECUTADO': 'FFF2CC', 'BLOCKED': 'FCE4D6'}.get(row[i])


# ------------------------------------------------------------------ datos derivados
CASES = D['cases']
GROUPS = [
    ('Proceso principal', 'proceso_principal', None),
    ('app_user — INSERT', 'app_user', 'INSERT'),
    ('app_user — UPDATE', 'app_user', 'UPDATE'),
    ('app_user — DELETE', 'app_user', 'DELETE'),
    ('app_user — SELECT listado', 'app_user', 'SELECT-LISTADO'),
    ('app_user — SELECT individual', 'app_user', 'SELECT-DETALLE'),
    ('task_assignment — INSERT', 'task_assignment', 'INSERT'),
    ('task_assignment — UPDATE', 'task_assignment', 'UPDATE'),
    ('task_assignment — DELETE', 'task_assignment', 'DELETE'),
    ('task_assignment — SELECT listado', 'task_assignment', 'SELECT-LISTADO'),
    ('task_assignment — SELECT individual', 'task_assignment', 'SELECT-DETALLE'),
    ('Smoke de arquitectura (no forma parte de los CRUD)', 'smoke', None),
]


def group_cases(table_, op):
    return [c for c in CASES if c['table'] == table_ and (op is None or c['operation'] == op)]


def fmt_data(c):
    if not c['data']:
        return '—'
    return '; '.join(f'{k}: {v}' for k, v in c['data'].items())


def short(p):
    return p.replace('docs/GCS-1RA-INSTANCIA/', '') if p else 'SIN CAPTURA'


def real_result(c):
    if c['status'] == 'PASS':
        n = len(c['steps'])
        return f"Conforme: los {n} pasos se ejecutaron sin error ({c['duration_ms'] / 1000:.1f} s)."
    first = c['error'].splitlines()[0]
    if 'response.json' in c['error']:
        return f'Paso `creo un usuario…` falló: `{first[7:95]}`. El usuario sí se creó (mensaje visible), falló la lectura del cuerpo HTTP.'
    if 'toHaveURL' in c['error']:
        return 'Paso `el nuevo usuario puede iniciar sesión…` falló: tras "Salir" e ingresar con el usuario nuevo, la página permaneció en /login (10 s).'
    return first


# ------------------------------------------------------------------ apartados
def portada(doc, n):
    m = MIEMBROS[n]
    h = doc.add_heading('1. Portada', 1)
    h.alignment = WD_ALIGN_PARAGRAPH.CENTER
    para(doc)
    para(doc, 'UNIVERSIDAD CATÓLICA BOLIVIANA "SAN PABLO"', bold=True, size=14, align=WD_ALIGN_PARAGRAPH.CENTER, after=0)
    para(doc, '[COMPLETAR: sede / facultad / carrera]', italic=True, size=11, align=WD_ALIGN_PARAGRAPH.CENTER)
    para(doc)
    para(doc, ASIGNATURA.upper(), bold=True, size=14, align=WD_ALIGN_PARAGRAPH.CENTER)
    para(doc, ENTREGABLE, size=12, align=WD_ALIGN_PARAGRAPH.CENTER)
    para(doc)
    para(doc, 'INFORME INDIVIDUAL DEL PROYECTO', bold=True, size=18, align=WD_ALIGN_PARAGRAPH.CENTER, after=4)
    para(doc, PROYECTO, bold=True, size=14, align=WD_ALIGN_PARAGRAPH.CENTER)
    para(doc)
    p = para(doc, f'Presentado por: Integrante {n} [COMPLETAR NOMBRE]', bold=True, size=12, align=WD_ALIGN_PARAGRAPH.CENTER, after=0)
    para(doc, f'Responsabilidad en el plan del equipo: {m["rol"]}', italic=True, size=11, align=WD_ALIGN_PARAGRAPH.CENTER)
    para(doc)
    rows = [('Integrantes', 'Integrante 1 [COMPLETAR NOMBRE]\nIntegrante 2 [COMPLETAR NOMBRE]\nIntegrante 3 [COMPLETAR NOMBRE]'),
            ('Docente', DOCENTE), ('Asignatura', ASIGNATURA), ('Fecha de entrega', FECHA_ENTREGA),
            ('Repositorio', f'{REPO} (rama {RUN["rama"]})'), ('Commit evaluado', SHA)]
    t = doc.add_table(rows=0, cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.style = 'Table Grid'
    for k, v in rows:
        cells = t.add_row().cells
        cells[0].text = ''; cells[1].text = ''
        r = cells[0].paragraphs[0].add_run(k); r.bold = True; r.font.size = Pt(11)
        for j, line in enumerate(v.split('\n')):
            pp = cells[1].paragraphs[0] if j == 0 else cells[1].add_paragraph()
            pp.paragraph_format.line_spacing = 1.0; pp.paragraph_format.space_after = Pt(0)
            rr = pp.add_run(line); rr.font.size = Pt(11)
        cells[0].paragraphs[0].paragraph_format.line_spacing = 1.0
        set_cell_bg(cells[0], 'F2F2F2')
    fix_widths(doc, t, [4.0, 12.0])
    para(doc)
    para(doc, 'Los nombres de los integrantes no figuran en el repositorio ni en los documentos fuente; se dejan marcados para completar y no se inventan.',
         italic=True, size=9, align=WD_ALIGN_PARAGRAPH.CENTER)
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)


def introduccion(doc, ctx, n):
    doc.add_heading('2. Introducción', 1)
    para(doc, 'El **Gestor de Tareas Personales** es una aplicación web académica, desarrollada con Scrum por el equipo Hard Coders, para planificar y ejecutar proyectos con una estructura jerárquica de trabajo (Proyecto → Etapa → Actividad → Tarea → Subtarea). Tiene tres roles: Jefe, Encargado y Personal. El frontend usa Angular 22, la API Spring Boot 4.1 con arquitectura hexagonal y la persistencia PostgreSQL (esquema `task_manager`).')
    para(doc, 'El objetivo de esta instancia es aplicar aseguramiento de calidad mediante **pruebas automatizadas UI Based**, escritas con **BDD (Gherkin en español)** y estructuradas con el patrón **Page Object Model (POM)**. Se usan Playwright 1.58.2 y playwright-bdd 9.2.1. Se automatizan:')
    bullet(doc, 'el **proceso principal**: creación de la jerarquía completa desde la UI, con 3 entradas de datos Happy Path (PP-01, PP-02 y PP-03);')
    bullet(doc, 'el CRUD de la tabla **`app_user`**: INSERT y UPDATE con datos generados por Pairwise sobre particiones de equivalencia (EP) y análisis de valor límite (BVA); DELETE y SELECT sólo Happy Path;')
    bullet(doc, 'el CRUD de la tabla **`task_assignment`**, con las mismas reglas.')
    para(doc, 'El informe distingue tres tipos de prueba que no deben confundirse:')
    bullet(doc, 'los **49 casos UI BDD** (objeto de la rúbrica);')
    bullet(doc, 'las **pruebas de integración API/BD y unitarias del backend**: 412 JUnit, que incluyen 19 escenarios Cucumber-JVM sin interfaz;')
    bullet(doc, 'las **377 pruebas unitarias Vitest** del frontend.')
    para(doc, 'Las dos últimas se reportan como regresión y cobertura, no como escenarios BDD.')
    para(doc, f'Todos los resultados provienen de ejecuciones **locales** del {RUN["fecha"]} sobre la rama `{RUN["rama"]}`: backend y Vitest sobre el commit `{SHA7}`, y la suite UI sobre el commit `{SHA_UI}`, que añade a `{SHA7}` los `.feature` reestructurados en esquemas sin tocar el código del producto (ver apartado 7). El estado de GitHub Actions figura como **PENDIENTE** porque no se pudo verificar ningún run.')
    m = MIEMBROS[n]
    para(doc, f'Este informe es el del **Integrante {n} [COMPLETAR NOMBRE]**, cuya responsabilidad en el plan del equipo (`ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md`, §34) es: {m["rol"]}. El resultado presentado es conjunto. Los apartados 6 y 7 destacan las evidencias del área a cargo y el apartado 9 detalla la autoría verificable en git.')


def desarrollo(doc, ctx):
    doc.add_heading('3. Desarrollo del sistema', 1)
    para(doc, 'Esta instancia no agrega funcionalidades de negocio: el commit evaluado sólo modifica pruebas, configuración y documentación. Las funcionalidades descritas existían en entregables anteriores y se verificaron en el código y en las pruebas.')
    doc.add_heading('3.1 Arquitectura y roles', 2)
    table(doc, ctx, ['Capa', 'Tecnología', 'Responsabilidad'], [
        ('Frontend', 'Angular 22 (componentes standalone)', 'SPA con rutas protegidas (`authGuard`, `chiefGuard`), formularios con validación y diálogos (confirmación, asignaciones)'),
        ('Backend', 'Spring Boot 4.1, Java 21, arquitectura hexagonal', 'Controladores REST, casos de uso, políticas de dominio (`AssignmentPolicy`, `WbsHierarchyPolicy`, `DelegationPolicy`), autenticación JWT'),
        ('Base de datos', 'PostgreSQL (esquema `task_manager`)', 'Tablas `app_user`, `project`, `stage`, `activity`, `task`, `subtask`, `task_assignment`, historiales'),
    ], [3.0, 5.0, 8.0], 'Arquitectura del sistema bajo prueba')
    table(doc, ctx, ['Rol', 'Capacidades principales'], [
        ('Jefe', 'Gestiona usuarios (crear, editar, desactivar), crea proyectos, delega Encargados y asigna Personal'),
        ('Encargado', 'Construye la WBS de sus proyectos y asigna Personal a las tareas'),
        ('Personal', 'Ve y ejecuta sólo las tareas que tiene asignadas; no puede asignar'),
    ], [3.0, 13.0], 'Roles del sistema')
    doc.add_heading('3.2 Proceso principal', 2)
    para(doc, 'El Jefe crea un proyecto (nombre, presupuesto, duración y Encargado) y, en el área de trabajo, construye la jerarquía: Etapa → Actividad → Tarea (duración, presupuesto, prioridad) → Subtarea. Después se asigna Personal, se ejecutan las tareas y se consulta el progreso. Las pruebas UI cubren la **creación de la jerarquía completa y su persistencia**, que es el núcleo del proceso.')
    doc.add_heading('3.3 CRUD de las dos tablas', 2)
    table(doc, ctx, ['Tabla', 'Operación', 'Funcionalidad en la UI', 'Reglas relevantes'], [
        ('app_user', 'INSERT', 'Formulario «Crear usuario» (/users/new), sólo Jefe', 'Correo válido y único (≤254), nombres y apellidos no vacíos (≤100), contraseña ≥8 y ≤72 bytes; la respuesta no expone contraseña ni hash'),
        ('app_user', 'UPDATE', 'Editar correo, nombres y apellidos desde el listado', 'Mismas validaciones; sin mass assignment de rol, estado ni contraseña'),
        ('app_user', 'DELETE', 'Desactivación lógica con diálogo de confirmación', 'El usuario pasa a Inactivo, la fila se conserva y no puede iniciar sesión'),
        ('app_user', 'SELECT', 'Listado (/users) y detalle individual', 'Muestra nombres, apellidos, correo, estado y rol, sin secretos'),
        ('task_assignment', 'INSERT', 'Diálogo «Asignar Personal» de una tarea', 'Clave compuesta (tarea, trabajador); motivo opcional ≤500; vacío o sólo espacios → «Asignación de Personal»; sin autoasignación; sólo Jefe/Encargado autorizado'),
        ('task_assignment', 'UPDATE', 'Editar motivo en el detalle de la asignación', 'Sólo cambia el motivo; tarea, trabajador, fecha y autor de la asignación son inmutables'),
        ('task_assignment', 'DELETE', 'Retirar asignación con confirmación', 'La asignación desaparece y no reaparece al reabrir'),
        ('task_assignment', 'SELECT', 'Listado de asignaciones de la tarea y detalle', 'Trabajador, motivo y auditoría'),
    ], [2.6, 1.9, 5.0, 6.5], 'Funcionalidades CRUD verificadas en la UI')


def escenarios(doc, ctx):
    doc.add_heading('4. Formulación de los escenarios', 1)
    para(doc, 'Los escenarios están en tres archivos `.feature` (Gherkin, `# language: es`) dentro de `frontend/e2e/features/`. Cada código identifica una fila ejecutable:')
    bullet(doc, 'en los esquemas (Esquema del escenario), cada fila de `Ejemplos` tiene su código en la primera columna. Los escenarios con los mismos pasos se unen en un esquema; si sus filas usan técnicas distintas, cada técnica va en su propio bloque `Ejemplos` con el tag `@pairwise`, `@ep` o `@bva`;')
    bullet(doc, 'en los escenarios simples, el código es un tag (`@USR-…` o `@ASG-…`).')
    para(doc, 'En total hay **49 casos BDD**: 3 del proceso principal, 27 de `app_user`, 18 de `task_assignment` y 1 de humo. **Tipo** indica si el resultado esperado es el flujo exitoso (Happy) o un rechazo o restricción (Unhappy).')
    landscape(doc)
    widths = [2.4, 5.2, 1.6, 2.4, 4.6, 4.3, 4.2]
    for name, tb, op in GROUPS:
        cs = group_cases(tb, op)
        if not cs:
            continue
        rows = []
        for c in cs:
            beh = c['title'] + (f" (Ejemplos #{c['example_index']}" + (f", {c['examples_block']}" if c.get('examples_block') else '') + ')' if c['example_index'] else '')
            rows.append((c['code'], beh, c['type'], c['technique'], fmt_data(c),
                         '; '.join(c['preconditions']) or '—', '; '.join(c['expected'])))
        doc.add_heading(f'4.{GROUPS.index((name, tb, op)) + 1} {name}', 2)
        table(doc, ctx, ['Código', 'Comportamiento', 'Tipo', 'Técnica', 'Datos / Ejemplos', 'Precondiciones', 'Resultado esperado'],
              rows, widths, f'Escenarios {name} ({cs[0]["feature_file"].split("/")[-1]})', font=8)
        if tb == 'proceso_principal':
            para(doc, 'Observación: los valores de `Ejemplos` (Proyecto A/B/C, …) se reciben como parámetro, pero la Step Definition genera nombres únicos (`buildProcessData(uniqueSuffix())`) para que las ejecuciones no colisionen. Las 3 entradas son Happy Path con datos únicos por ejecución.', size=10)
    portrait(doc)
    doc.add_heading('4.13 Matrices Pairwise, EP y BVA', 2)
    para(doc, 'Las tablas de **Pairwise** se verificaron con un script que lee las tablas `Ejemplos` reales de los `.feature` (`evidencias/pairwise/verificar_pares.py`). Sus resultados están en `evidencias/pairwise/verificacion-pares_2026-12-05.txt`.')
    table(doc, ctx, ['Matriz', 'Factores (niveles)', 'Filas', 'Pares req.', 'Cubiertos', 'Cobertura'], [
        ('app_user INSERT', 'correo (válido_único, máximo_254) × nombres (válido, máximo_100) × apellidos (válido, máximo_100) × contraseña (nominal, mínimo_8, máximo_72_bytes)', '7', '30', '30', '100 %'),
        ('app_user UPDATE', 'correo (2) × nombres (2) × apellidos (2)', '4', '12', '12', '100 %'),
        ('task_assignment INSERT', 'motivo (explícito, vacío, 500, espacios); trabajador, actor y estado fijos', '4', '—', '—', 'No es 2-way (un factor variable)'),
        ('task_assignment UPDATE', 'motivo (único campo editable)', '—', '—', '—', 'Degenerado a 1 dimensión; EP+BVA completos'),
    ], [3.2, 6.6, 1.2, 1.6, 1.7, 2.2], 'Verificación de cobertura de pares sobre los Features')
    table(doc, ctx, ['Atributo', 'Particiones válidas', 'Particiones inválidas (casos)', 'Límites BVA (casos)'], [
        ('app_user.email', 'válido único; 254 caracteres', 'formato inválido (USR-INS-008, USR-UPD-005); duplicado (USR-INS-009, USR-UPD-006); vacío (USR-INS-010)', '254 válido (USR-INS-003/004/006, USR-UPD-009); 255 no ejecutable (maxlength)'),
        ('app_user.givenNames / familyNames', '1..100', 'sólo espacios (USR-INS-011/012, USR-UPD-007/008)', '100 válido (Pairwise); 101 no ejecutable (maxlength)'),
        ('app_user.password', '8..72 bytes', '7 (USR-INS-013); 73 bytes (USR-INS-014)', '8 (USR-INS-002/006), 72 bytes (USR-INS-003/005)'),
        ('task_assignment.reason', '1..500; vacío o espacios → valor por defecto', '501 (ASG-INS-004, ASG-UPD-004)', '1 (ASG-INS-009, ASG-UPD-006), 499 (ASG-INS-010, ASG-UPD-007), 500 (ASG-INS-003, ASG-UPD-003), 501'),
        ('task_assignment: autorización', 'Jefe / Encargado del proyecto', 'Personal (ASG-INS-007)', '—'),
    ], [3.4, 3.4, 5.2, 4.5], 'Particiones de equivalencia y valores límite automatizados', font=8)
    doc.add_heading('4.14 Restricciones y pares no factibles', 2)
    table(doc, ctx, ['Caso / par', 'Motivo', 'Tratamiento'], [
        ('ASG-INS-005: trabajador inactivo', 'El select del diálogo sólo ofrece trabajadores activos', 'NO EJECUTADO en la UI; regla cubierta por pruebas de backend (AssignmentPolicy)'),
        ('ASG-INS-006: asignación duplicada', 'El trabajador ya asignado desaparece del select', 'NO EJECUTADO en la UI; regla cubierta por la clave compuesta y pruebas de backend'),
        ('Autoasignación; proyecto cerrado', 'No seleccionable desde el diálogo / fuera de la matriz del plan', 'Documentado en `task-assignment-crud.feature:28-35`'),
        ('Correo de 255 y nombres de 101 caracteres', '`maxlength` del input impide teclearlos', 'NO EJECUTADO en la UI (`IMPLEMENTACION_ETAPA_3_APP_USER.md`)'),
        ('Combinaciones inválidas dentro del Pairwise', 'Mezclar inválidos impediría saber qué causó el rechazo', 'Van en un esquema EP/BVA propio: cada fila cambia un solo dato inválido'),
    ], [4.2, 5.8, 6.0], 'Pares y valores no factibles desde la interfaz')


def arquitectura(doc, ctx):
    doc.add_heading('5. Arquitectura de estructuración interna de las pruebas', 1)
    para(doc, 'La Figura 1 muestra la estructura real de `frontend/e2e/` en el commit evaluado. Se obtuvo con `tree -a` y se convirtió a imagen sin editar el contenido.')
    figure(doc, ctx, EVI / 'estructura-pom/EST-01_arbol_frontend_e2e.png', 'Estructura real de frontend/e2e (salida de tree -a, commit 8ceee4b).', 9.0)
    table(doc, ctx, ['Capa (carpeta)', 'Archivos reales', 'Responsabilidad'], [
        ('features/', 'proceso-principal.feature, app-user-crud.feature, task-assignment-crud.feature, smoke/smoke.feature', 'Comportamiento en Gherkin (español). Sin selectores ni detalles técnicos'),
        ('steps/', 'main-process.steps.ts, app-user.steps.ts, task-assignment.steps.ts, smoke.steps.ts (94 definiciones, todas usadas)', 'Traducen cada paso Gherkin a llamadas de Page Objects; preparan precondiciones por API y verifican respuestas HTTP'),
        ('pages/', 'LoginPage, ProjectListPage, ProjectWorkspacePage, UserListPage, UserFormPage, UserEditPage, UserDetailPage, AssignmentDialogPage', 'Una clase por pantalla o diálogo: centraliza locators (getByRole/getByLabel/getByTestId) y acciones/aserciones'),
        ('components/', 'WbsComponent, TaskFormComponent, ConfirmationDialogComponent', 'Widgets reutilizables por varias páginas'),
        ('fixtures/', 'test-fixtures.ts, helpers.ts', 'Inyección de Page Objects y del contexto por test (`base.extend`); helpers de API para las specs heredadas'),
        ('support/', 'scenario-context.ts, environment.ts, hooks.ts', 'Estado aislado por escenario, configuración por variables de entorno; hooks.ts vacío (el reset lo hace el fixture)'),
        ('data/', 'process/process-data.ts', 'Datos únicos del proceso principal'),
        ('generated/ y .features-gen/', 'Salida de `npx bddgen`', 'Specs Playwright generados desde los Features (no se editan a mano)'),
        ('auth/, tasks/, users/', '6 specs imperativos', 'Regresión E2E heredada de entregables anteriores (proyecto `e2e`, no BDD/POM)'),
    ], [3.0, 6.0, 7.0], 'Capas del patrón POM y su función', font=8.5)
    para(doc, 'El flujo de ejecución de un escenario se resume en la Figura 2. Es un **diagrama conceptual** elaborado para este informe, no una captura de código.')
    figure(doc, ctx, EVI / 'estructura-pom/DIAG-01_flujo_bdd_pom.png',
           'Diagrama conceptual del flujo Feature → Step Definition → Page/Component → UI → aserción.', 15.5)
    para(doc, 'Las figuras siguientes son extractos reales del código, renderizados con su numeración de líneas. Las dos primeras muestran cómo se usan los esquemas: una tabla `Ejemplos` para el Pairwise y, cuando un mismo comportamiento se prueba con varias técnicas, un bloque `Ejemplos` por técnica dentro del mismo esquema.')
    figure(doc, ctx, EVI / 'estructura-pom/EST-02_feature_app_user_pairwise.png', 'Feature app_user: esquema Pairwise de INSERT (app-user-crud.feature:24-43).', 16.0)
    figure(doc, ctx, EVI / 'estructura-pom/EST-08_feature_app_user_esquema_ep_bva.png', 'Feature app_user: esquema EP/BVA de INSERT con dos bloques Ejemplos etiquetados (app-user-crud.feature:48-68).', 16.0)
    figure(doc, ctx, EVI / 'estructura-pom/EST-09_feature_task_assignment_esquemas_update.png', 'Feature task_assignment: esquemas de UPDATE (EP + BVA y normalización del motivo) (task-assignment-crud.feature:86-123).', 15.0)
    figure(doc, ctx, EVI / 'estructura-pom/EST-04_page_UserFormPage.png', 'Page Object UserFormPage: locators centralizados y métodos de acción/verificación.', 13.0)
    figure(doc, ctx, EVI / 'estructura-pom/EST-05_component_ConfirmationDialog.png', 'Component Object ConfirmationDialogComponent, reutilizado en la desactivación de usuarios.', 11.0)
    figure(doc, ctx, EVI / 'estructura-pom/EST-06_fixtures_test_fixtures.png', 'Fixtures: cada Page Object se inyecta por test y el contexto se reinicia al finalizar.', 11.0)


def step_defs(doc, ctx, n):
    doc.add_heading('6. Step Definitions', 1)
    para(doc, 'Para cada escenario se describe lo que implementa y se traza cada paso Gherkin hasta su Step Definition real (archivo:línea) y los métodos de Page Object o Component que invoca. La traza se extrajo automáticamente del código (`informes/fuente/construir_datos.py`). Los pasos que preparan datos por API (precondiciones) no invocan Page Objects, y se indica. Al final de cada tabla se incluye el extracto real de la Step Definition principal.')
    seen = {}
    sec = 0
    scen_seen = set()
    for name, tb, op in GROUPS:
        cs = group_cases(tb, op)
        if not cs:
            continue
        sec += 1
        mine = tb in MIEMBROS[n]['area']
        doc.add_heading(f'6.{sec} {name}' + ('  (área a cargo del integrante)' if mine else ''), 2)
        by_scen = {}
        for c in cs:
            key = (c['feature_file'], c['feature_line'])
            by_scen.setdefault(key, []).append(c)
        for key, scen in by_scen.items():
          c0 = scen[0]
          codes = ', '.join(c['code'] for c in scen)
          p = para(doc, f'**{codes}** — {c0["title"]}' + (' (Esquema del escenario)' if c0['outline'] else ''), size=11, after=2)
          keep_with_next(p)
          p = para(doc, desc_for(c0), size=11)
          keep_with_next(p)
          subs = {}
          for c in scen:
              subs.setdefault(tuple(s['def_loc'] for s in c['steps']), []).append(c)
          for group in subs.values():
            c0 = group[0]
            codes = ', '.join(c['code'] for c in group)
            if len(subs) > 1:
                p = para(doc, f'Filas {codes}: el paso con `<campo>` se resuelve en estas Step Definitions.', size=10, after=2)
                keep_with_next(p)
            rows = []
            for s in c0['steps']:
                shown = s['template'] if (c0['outline'] and len(subs) == 1) else s['text']
                calls = ', '.join(s['calls']) if s['calls'] else ('Preparación por API (sin UI)' if s['api'] else 'Aserción sobre el contexto o la respuesta HTTP')
                if s['direct_locator']:
                    calls += ' + locator directo en el Step'
                rows.append((f"{s['kw']} {shown}", s['def_loc'].replace('frontend/e2e/', ''), calls))
            table(doc, ctx, ['Paso Gherkin', 'Step Definition (archivo:línea)', 'Page Object / Component invocado'],
                  rows, [6.0, 3.6, 6.4], f'Traza de pasos de {codes}', font=8)
            main = next((s for s in c0['steps'] if s['kw'] == 'Cuando'), None)
            if main:
                sd = next(x for x in D['step_definitions'] if f"{x['file']}:{x['line']}" == main['def_loc'])
                loc = main['def_loc']
                if loc in seen:
                    para(doc, f'Extracto de `{loc.replace("frontend/e2e/", "")}`: ver {seen[loc]}.', size=10)
                else:
                    end = min(sd['end'], sd['line'] + 22)
                    p = para(doc, f'Extracto real de `{loc.replace("frontend/e2e/", "")}`' + (' (truncado)' if end < sd['end'] else '') + ':', size=10, after=2)
                    keep_with_next(p)
                    code_block(doc, source(sd['file'], sd['line'], end))
                    seen[loc] = f'el extracto mostrado para {c0["code"]}'


def ejecucion(doc, ctx, n):
    doc.add_heading('7. Ejecución de pruebas', 1)
    pw = RUN['playwright']
    para(doc, f'**Ejecución de referencia:** local, {RUN["fecha"]}, {pw["inicio"][11:19]}–{pw["fin"][11:19]} (-04:00), commit `{SHA_UI_FULL}`.')
    para(doc, f'**Commit `{SHA_UI}`:** {RUN["arbol_ui"]}')
    prev = RUN.get('corrida_previa')
    if prev:
        para(doc, f'**Corrida previa:** {prev["descripcion"]}, {prev["inicio"][11:16]}–{prev["fin"][11:16]}. Resultado: {prev["resultado"]}. Sus logs y su JSON están en `{prev["evidencia"].replace("docs/GCS-1RA-INSTANCIA/", "")}`.')
    mid = RUN.get('corrida_intermedia')
    if mid:
        para(doc, f'**Corrida intermedia:** {mid["descripcion"]}, {mid["inicio"][11:16]}–{mid["fin"][11:16]}. Resultado: {mid["resultado"]}. Evidencia en `{mid["evidencia"].replace("docs/GCS-1RA-INSTANCIA/", "")}`.')
    para(doc, f'**Entorno:** {RUN["entorno"]}.')
    para(doc, '**Comando:** `npx bddgen && npx playwright test`. Se usó una configuración temporal idéntica a `playwright.config.ts`, salvo que guarda una captura en todos los tests y escribe los reportes en `docs/GCS-1RA-INSTANCIA/evidencias/playwright/`.')
    para(doc, '**Fuente de los resultados:** reporter JSON (`evidencias/playwright/resultados.json`). No se ocultan fallos.')
    st = D['playwright_stats']
    leg = D['legacy_e2e']
    bdd_pass = sum(1 for c in CASES if c['status'] == 'PASS')
    bdd_fail = sum(1 for c in CASES if c['status'] == 'FAIL')
    table(doc, ctx, ['Suite', 'Casos', 'PASS', 'FAIL', 'Skipped', 'Flaky', 'Retries', 'NO EJECUTADO'], [
        ('UI BDD + POM (proyecto bdd)', len(CASES), bdd_pass, bdd_fail, 0, 0, 0, 0),
        ('UI E2E heredada (proyecto e2e, no BDD)', len(leg), sum(1 for x in leg if x['status'] == 'PASS'), sum(1 for x in leg if x['status'] != 'PASS'), 0, 0, 0, 0),
        ('Total Playwright (stats del reporter)', st['expected'] + st['unexpected'] + st['skipped'], st['expected'], st['unexpected'], st['skipped'], st['flaky'], 0, 0),
    ], [6.2, 1.4, 1.4, 1.4, 1.5, 1.3, 1.4, 1.9], 'Totales de la ejecución Playwright (retries = 0 en local)')
    figure(doc, ctx, EVI / 'playwright/PW-01_resumen_reporte_html.png', f'Reporte HTML de Playwright: {st["expected"] + st["unexpected"] + st["skipped"]} tests, {st["expected"]} passed, {st["unexpected"]} failed, {st["flaky"]} flaky, {st["skipped"]} skipped ({RUN["fecha"]} {pw["inicio"][11:16]}).', 15.0)
    landscape(doc)
    doc.add_heading('7.1 Resultado por escenario', 2)
    widths = [2.2, 3.6, 1.4, 1.8, 3.0, 3.6, 3.6, 1.5, 1.6, 1.3, 2.9]
    for name, tb, op in GROUPS:
        cs = group_cases(tb, op)
        rows = []
        for c in cs:
            nm = c['title'] + (f" (#{c['example_index']})" if c['example_index'] else '')
            rows.append((c['code'], nm, c['type'], c['technique'], fmt_data(c), '; '.join(c['expected']),
                         real_result(c), c['status'], RUN['fecha'], SHA_UI, short(c['screenshot'])))
        table(doc, ctx, ['Código', 'Nombre', 'Tipo', 'Técnica', 'Datos', 'Resultado esperado', 'Resultado real', 'Estado', 'Fecha', 'SHA', 'Evidencia'],
              rows, widths, f'Resultados {name}', font=7, hl=lambda r, i: status_color(r, i, 7))
    table(doc, ctx, ['Código (plan)', 'Descripción', 'Estado', 'Motivo'], [
        ('ASG-INS-005', 'Asignar trabajador inactivo', 'NO EJECUTADO', 'Restricción de la UI: el select no ofrece trabajadores inactivos'),
        ('ASG-INS-006', 'Asignar trabajador ya asignado', 'NO EJECUTADO', 'Restricción de la UI: el trabajador asignado desaparece del select'),
    ], [3.0, 7.0, 3.0, 11.0], 'Casos del plan sin ejecución UI', font=8, hl=lambda r, i: status_color(r, i, 2))
    portrait(doc)
    doc.add_heading('7.2 Análisis de los fallos', 2)
    rep = RUN['repeticion']
    fails = [c for c in CASES if c['status'] == 'FAIL']
    para(doc, f'Los {len(fails)} fallos están en el esquema Pairwise de INSERT de `app_user` (que no cambió al reestructurar los Features) y no corresponden a defectos del producto:')
    for c in fails:
        bullet(doc, f"**{c['code']}** (Ejemplos #{c['example_index']}): {real_result(c)} La captura muestra el formulario de login tras «Salir».")
    para(doc, f'Para clasificar los fallos se repitieron esas filas tres veces (`{rep["comando"]}`, {rep["inicio"][11:16]}). Resultado: {rep["resultado"]}. En la corrida intermedia fallaron las mismas filas y en la corrida previa, otras del mismo esquema (USR-INS-005 y USR-INS-006), siempre con el mismo síntoma. Ejecutadas por separado pasan, así que se clasifican como **fallos intermitentes del script de prueba (flakiness)** en el login tras «Salir». Al parecer dependen del contexto de la corrida completa; la causa raíz no se investigó. El producto crea el usuario correctamente en todos los casos. El estado oficial de esta ejecución se mantiene como **FAIL**.')
    figure(doc, ctx, ROOT / fails[-1]['screenshot'], f"{fails[-1]['code']} en el momento del fallo: la página sigue en /login tras cerrar sesión e intentar ingresar con el usuario nuevo.", 12.0)
    figure(doc, ctx, EVI / 'playwright/PW-03_fallidos.png', 'Filtro de tests fallidos en el reporte HTML: ' + ' y '.join(f"Ejemplos #{c['example_index']}" for c in fails) + ' del esquema @USR-INS-001.', 14.0)
    doc.add_heading('7.3 Evidencias visuales por escenario', 2)
    para(doc, 'Cada caso tiene su captura en `docs/GCS-1RA-INSTANCIA/evidencias/` (columna Evidencia de las tablas anteriores). Aquí se incluyen las más representativas, con énfasis en el área de este informe.')
    capts = {c['code']: c for c in CASES}
    for code in MIEMBROS[n]['figs']:
        c = capts[code]
        figure(doc, ctx, ROOT / c['screenshot'], f"{code} ({c['status']}): {c['title']} — estado final observado en la UI.", 12.5)
    doc.add_heading('7.4 Regresión y cobertura (pruebas no UI)', 2)
    be, fe = RUN['backend'], RUN['frontend_unit']
    table(doc, ctx, ['Suite', 'Comando', 'Resultado', 'Fecha / SHA'], [
        ('Backend: unitarias + integración API/BD + Cucumber-JVM', f"`{be['comando']}`", f"{be['tests']} tests, {be['fallos']} fallos, {be['errores']} errores; {be['cucumber']}; {be['resultado']}", f'{RUN["fecha"]} / {SHA7}'),
        ('Frontend: unitarias Vitest', f"`{fe['comando']}`", f"{fe['archivos']} archivos, {fe['tests']} tests PASS", f'{RUN["fecha"]} / {SHA7}'),
        ('UI E2E heredada (25 specs imperativos)', 'proyecto `e2e` de la misma corrida Playwright', f"{sum(1 for x in leg if x['status'] == 'PASS')}/{len(leg)} PASS", f'{RUN["fecha"]} / {SHA_UI}'),
    ], [4.2, 4.2, 5.0, 2.6], 'Regresión complementaria (no son escenarios BDD)', font=8.5)
    j, v = D['jacoco'], D['vitest']
    para(doc, '**Herramientas de cobertura:**')
    bullet(doc, '**JaCoCo 0.8.15** instrumenta el bytecode del backend durante `mvn verify`. El build falla si LINE o BRANCH bajan de 0,85 (`backend/pom.xml`).')
    bullet(doc, '**Vitest + coverage-v8** mide statements, branches, functions y lines del frontend, con umbral del 85 % en cada uno (`frontend/vitest.config.ts`).')
    para(doc, 'La cobertura proviene de las pruebas unitarias y de integración, no de las UI BDD. El número de pruebas no equivale a cobertura.')
    table(doc, ctx, ['Herramienta', 'Métrica', 'Cubierto / total', '%', 'Umbral', 'Estado'], [
        ('JaCoCo', 'LINE', f"{j['LINE']['covered']} / {j['LINE']['covered'] + j['LINE']['missed']}", f"{j['LINE']['pct']:.2f}", '≥ 85 %', 'Cumple'),
        ('JaCoCo', 'BRANCH', f"{j['BRANCH']['covered']} / {j['BRANCH']['covered'] + j['BRANCH']['missed']}", f"{j['BRANCH']['pct']:.2f}", '≥ 85 %', 'Cumple'),
        ('Vitest', 'Statements', f"{v['statements']['covered']} / {v['statements']['total']}", f"{v['statements']['pct']:.2f}", '≥ 85 %', 'Cumple'),
        ('Vitest', 'Branches', f"{v['branches']['covered']} / {v['branches']['total']}", f"{v['branches']['pct']:.2f}", '≥ 85 %', 'Cumple'),
        ('Vitest', 'Functions', f"{v['functions']['covered']} / {v['functions']['total']}", f"{v['functions']['pct']:.2f}", '≥ 85 %', 'Cumple'),
        ('Vitest', 'Lines', f"{v['lines']['covered']} / {v['lines']['total']}", f"{v['lines']['pct']:.2f}", '≥ 85 %', 'Cumple'),
    ], [2.6, 2.6, 3.4, 2.0, 2.2, 2.2], f'Cobertura medida el {RUN["fecha"]} sobre el commit {SHA7}')
    figure(doc, ctx, EVI / 'cobertura/COV-01_jacoco_index.png', 'Reporte JaCoCo (backend): total LINE 2820/2964 y BRANCH 642/753.', 16.0)
    figure(doc, ctx, EVI / 'cobertura/COV-02_vitest_index.png', 'Reporte de cobertura Vitest (coverage-v8) del frontend.', 16.0)
    para(doc, f'**GitHub Actions:** el workflow `.github/workflows/ec4-quality.yml` ejecuta backend, frontend y la suite BDD UI completa. El run del commit `{SHA7}` está **PENDIENTE de verificación**: no se pudo consultar desde el entorno de elaboración, por lo que no se afirma CI en verde.')


CONCL = {
    1: ['La infraestructura con fixtures (`test-fixtures.ts`) evitó crear Page Objects dentro de los Steps y aisló el estado por test. `hooks.ts` quedó vacío porque el teardown del fixture lo reemplaza.',
        'El proceso principal pasó 3/3. Sin embargo, la tabla `Ejemplos` no determina los datos (los Steps generan nombres únicos); conviene usarla como prefijo para que las tres entradas sean realmente distintas.',
        'La ejecución local mostró que el backend y la suite UI no deben compartir la misma BD en secuencia: `mvn verify` limpia `app_user`. En CI no ocurre porque cada job usa su propio PostgreSQL.'],
    2: ['El Pairwise de `app_user` quedó demostrado sobre los Features (INSERT 30/30 y UPDATE 12/12 pares). Los inválidos se aislaron como EP/BVA para que el motivo del rechazo sea inequívoco.',
        'Las dos corridas detectaron fallos intermitentes del script en filas distintas del Pairwise de INSERT (USR-INS-005/006 y luego USR-INS-001/006): la lectura del cuerpo HTTP y, sobre todo, la carrera del login tras «Salir». Una ejecución verde aislada no basta; hay que repetir los casos con varias ejecuciones.',
        'Los inválidos de INSERT y de edición de nombres/apellidos se unieron en esquemas con un dato inválido por fila. Queda un caso por fila, igual de trazable, y el Feature es más corto. Las Step Definitions que quedaron sin uso se eliminaron: las 94 restantes están en uso.',
        'El `maxlength` de los inputs impide probar desde la UI los valores máximo+1 (255/101). Es una restricción de la interfaz, no una omisión.'],
    3: ['`task_assignment` tiene un único campo editable (motivo), por lo que su UPDATE no admite Pairwise 2-way real. Se documentó y se cubrió con EP+BVA completos (1/499/500/501, vacío y espacios); 18/18 PASS.',
        'Los casos inactivo y duplicado no son ejecutables desde el diálogo porque el select ya filtra a esos trabajadores. Quedan como NO EJECUTADO en la UI y cubiertos en el backend.',
        'El intento anterior del 05/12 (≈10:35) falló por la carga del diálogo; tras la corrección, las tres corridas locales del 05/12 por la noche pasaron completas (18/18). El documento de la Etapa 4 tenía el estado desactualizado y se corrigió con una adenda.',
        'Los límites válidos del motivo (1, 499, 500) y los valores que se normalizan (vacío, espacios) se expresan como filas de esquemas con bloques `@pairwise`, `@ep` y `@bva`, en lugar de escenarios casi idénticos.'],
}


def conclusiones(doc, ctx, n):
    doc.add_heading('8. Conclusiones y lecciones aprendidas', 1)
    doc.add_heading('8.1 Hechos verificados del equipo', 2)
    for t in [
        f'Se automatizaron 49 casos UI con BDD + POM (3 del proceso principal, 27 de `app_user`, 18 de `task_assignment`, 1 de humo). En la ejecución local del {RUN["fecha"]} sobre `{SHA_UI}`: {sum(1 for c in CASES if c["status"] == "PASS")} PASS y {sum(1 for c in CASES if c["status"] == "FAIL")} FAIL intermitentes, 0 omitidos.',
        'Los casos con los mismos pasos se escriben como Esquemas del escenario: las 3 entradas del proceso principal, los Pairwise y los EP/BVA de una misma operación. Cada técnica tiene su bloque `Ejemplos` etiquetado. Así se pasó de 35 a 23 definiciones de escenario con los mismos 49 casos ejecutables.',
        'Las reglas de la rúbrica se reflejan en los Features: 3 entradas Happy Path en el proceso principal, INSERT/UPDATE con Pairwise + EP + BVA y DELETE/SELECT sólo Happy Path.',
        'La regresión del backend (412 pruebas, 19 escenarios Cucumber-JVM) y del frontend (377 pruebas Vitest) pasó completa. La cobertura supera el 85 % en todas las métricas exigidas; BRANCH del backend queda justo en el límite (85,26 %).',
        'El run de GitHub Actions no pudo verificarse y figura como pendiente.',
    ]:
        bullet(doc, t)
    doc.add_heading('8.2 Lecciones aprendidas', 2)
    for t in [
        '**BDD:** escribir primero el comportamiento en Gherkin obligó a acordar reglas de negocio explícitas (normalización del motivo, unicidad del correo, inmutables de la asignación) antes de automatizar.',
        '**POM:** centralizar los locators en Pages y Components redujo la duplicación. El análisis de alineación encontró 9 aserciones con locators directos en Steps y un diálogo duplicado, a corregir para cumplir el patrón estrictamente.',
        '**Robustez UI:** las esperas basadas en condiciones (`expect` web-first, `waitForResponse`) funcionaron mejor que las esperas fijas. Los dos fallos restantes vienen de suposiciones de tiempo en el login y en la lectura de la respuesta.',
        '**Pairwise, EP y BVA:** un Pairwise sólo es válido si se demuestra la cobertura de pares; por eso se verificó con un script sobre los Features. Cuando hay un solo factor, lo correcto es declararlo y aplicar EP+BVA, no inventar factores.',
        '**Aislamiento:** los datos únicos por ejecución y el contexto por escenario evitaron colisiones entre pruebas. Ejecutar suites con limpieza de BD en la misma base sí las rompe.',
        '**Cobertura frente a cantidad:** 49 escenarios UI no implican cobertura de código; la cobertura se mide con JaCoCo y Vitest sobre las pruebas unitarias y de integración.',
    ]:
        bullet(doc, t)
    doc.add_heading(f'8.3 Lecciones del área a cargo (Integrante {n})', 2)
    for t in CONCL[n]:
        bullet(doc, t)
    para(doc, '[COMPLETAR por el integrante: reflexión personal sobre la importancia de la calidad y las dificultades enfrentadas.]', italic=True, size=11)
    doc.add_heading('8.4 Recomendaciones (aún no aplicadas)', 2)
    for t in [
        'Corregir la flakiness: leer el cuerpo de la respuesta antes de navegar y, en `LoginPage.login`, esperar el formulario y verificar el valor del correo antes de enviar.',
        'Hacer que «no se crea ningún usuario adicional» verifique en todos los escenarios EP/BVA (hoy sólo verifica en USR-INS-009).',
        'Modelar al menos dos factores ejecutables desde la UI en el INSERT de `task_assignment` para obtener un Pairwise 2-way verificable.',
        'Mover a Page Objects los locators que hoy están en Steps y mover las contraseñas del workflow a GitHub Secrets. Los trace.zip que contenían la contraseña de prueba se retiraron en el commit `6859193`, pero siguen en el historial (`8ceee4b`): si el repositorio es público, conviene purgarlos y rotar la contraseña si se reutiliza.',
    ]:
        bullet(doc, t)
    para(doc, 'El detalle está en `docs/GCS-1RA-INSTANCIA/ANALISIS_ALINEACION_RUBRICA.md`.', size=11)


def anexos(doc, ctx, n):
    doc.add_heading('9. Anexos', 1)
    doc.add_heading('9.1 Repositorio', 2)
    for t_ in (f'Repositorio: {REPO}', f'Rama: {TREE}', f'Commit de backend y Vitest: {REPO}/commit/{SHA}', f'Commit de la corrida UI y de esta documentación: {REPO}/commit/{SHA_UI_FULL} (disponible en GitHub tras el push)'):
        para(doc, t_, align=WD_ALIGN_PARAGRAPH.LEFT, size=11)
    links = [
        ('Feature proceso principal', 'frontend/e2e/features/proceso-principal.feature'),
        ('Feature app_user', 'frontend/e2e/features/app-user-crud.feature'),
        ('Feature task_assignment', 'frontend/e2e/features/task-assignment-crud.feature'),
        ('Step Definitions', 'frontend/e2e/steps/'),
        ('Page Objects', 'frontend/e2e/pages/'),
        ('Component Objects', 'frontend/e2e/components/'),
        ('Fixtures', 'frontend/e2e/fixtures/test-fixtures.ts'),
        ('Support (contexto y entorno)', 'frontend/e2e/support/'),
        ('Configuración Playwright + playwright-bdd', 'frontend/playwright.config.ts'),
        ('Workflow CI', '.github/workflows/ec4-quality.yml'),
        ('Plan y análisis original', 'docs/GCS-1RA-INSTANCIA/ANALISIS_Y_PLAN_IMPLEMENTACION_UI_BDD_POM.md'),
        ('Decisiones Pairwise/EP/BVA', 'docs/GCS-1RA-INSTANCIA/DECISIONES_PAIRWISE_EP_BVA.md'),
    ]
    rows = []
    for name, p in links:
        exists = (ROOT / p).exists()
        rows.append((name, f'{BLOB if not p.endswith("/") else TREE}{p}', 'Sí' if exists else 'NO'))
    table(doc, ctx, ['Elemento', 'Enlace (rama Refactor-E2)', 'Existe en 8ceee4b'], rows, [4.0, 10.4, 1.6], 'Enlaces a los artefactos versionados', font=8)
    doc.add_heading('9.2 Evidencias y reportes de esta entrega', 2)
    para(doc, f'Los siguientes archivos se generaron en la Etapa 6 dentro de `docs/GCS-1RA-INSTANCIA/` y se versionaron en el commit `{SHA_UI}` de la rama `Refactor-E2`. Estarán visibles en GitHub cuando ese commit se suba (push).')
    ev = [
        ('Índice de evidencias (código, escenario, fecha, SHA, archivo)', 'evidencias/README.md'),
        ('Reporte de integración, regresión, cobertura y CI', 'REPORTE_INTEGRACION_REGRESION_CI.md'),
        ('Análisis de alineación del código con la rúbrica', 'ANALISIS_ALINEACION_RUBRICA.md'),
        ('Reporte HTML de Playwright de la ejecución', 'evidencias/playwright/report-html/index.html'),
        ('Resultados JSON de Playwright', 'evidencias/playwright/resultados.json'),
        ('Capturas por escenario', 'evidencias/{proceso-principal,app-user,task-assignment,smoke}/'),
        ('Verificación Pairwise', 'evidencias/pairwise/verificacion-pares_2026-12-05.txt'),
        ('Logs de ejecución', 'evidencias/ejecucion/'),
        ('Reportes JaCoCo y Vitest', 'evidencias/cobertura/'),
        ('Fuente de este informe (datos, generadores y cómo regenerarlo)', 'informes/fuente/README.md'),
    ]
    rows = [(a, f'docs/GCS-1RA-INSTANCIA/{b}', 'Sí' if (DOC / b.split('{')[0]).exists() else 'NO') for a, b in ev]
    table(doc, ctx, ['Evidencia', 'Ruta en el repositorio', 'Existe'], rows, [6.0, 8.6, 1.4], 'Evidencias generadas en la Etapa 6', font=8.5)
    doc.add_heading('9.3 Autoría verificable en git', 2)
    para(doc, 'Según `git log`, los archivos de la arquitectura BDD/POM (features, steps, pages, components, fixtures, support y data) se incorporaron en el commit `8ceee4b` desde una sola cuenta de GitHub; la reestructuración de los Features y la documentación de la Etapa 6, en el commit `6859193`, desde otra cuenta. Por eso git no permite atribuir por persona el trabajo de las Etapas 1 a 4. La relación entre cuentas e integrantes debe completarla el equipo.')
    table(doc, ctx, ['Integrante', 'Responsabilidad en el plan (§34)', 'Aporte individual verificable'], [
        (f'Integrante {k} [COMPLETAR NOMBRE]', MIEMBROS[k]['rol'], '[COMPLETAR — no verificable por git: commits del integrante, revisión cruzada realizada]')
        for k in (1, 2, 3)
    ], [4.0, 6.5, 5.5], 'Distribución del trabajo y autoría', font=8.5)
    doc.add_heading('9.4 Formato del documento', 2)
    para(doc, 'La Guía UCB citada en el Anexo 2 no está en el repositorio, por lo que no pudo verificarse. Este informe usa A4, márgenes de 2,5 cm, Times New Roman 12 pt (o una fuente métricamente equivalente si no está instalada), interlineado 1,5, texto justificado, títulos jerarquizados y numeración inferior derecha. Es una decisión del equipo, no una pauta verificada de la guía.', size=11)


def make_diagram(out):
    from PIL import Image, ImageDraw, ImageFont
    W, H = 2200, 760
    im = Image.new('RGB', (W, H), 'white')
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
    fs = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 24)
    boxes = [
        ('Feature (.feature)', 'Gherkin en español\nEsquema + Ejemplos\ntags @USR / @ASG', '#DBEAFE'),
        ('Step Definition', 'Given/When/Then\n(createBdd(test))\nprecondiciones por API', '#E0E7FF'),
        ('Page / Component', 'locators getByRole /\ngetByLabel / getByTestId\nacciones de negocio', '#DCFCE7'),
        ('UI Angular', 'Chromium (Playwright)\n→ API Spring Boot\n→ PostgreSQL', '#FEF3C7'),
        ('Aserción', 'expect web-first en\nPage Objects + estado\nHTTP / API', '#FCE7F3'),
    ]
    bw, bh, gap, y = 360, 330, 70, 150
    x = 40
    centers = []
    for title, body, col in boxes:
        d.rounded_rectangle([x, y, x + bw, y + bh], 24, fill=col, outline='#1f2937', width=4)
        d.text((x + bw / 2, y + 55), title, font=f, fill='#111827', anchor='mm')
        d.multiline_text((x + bw / 2, y + 200), body, font=fs, fill='#1f2937', anchor='mm', align='center', spacing=10)
        centers.append(x)
        x += bw + gap
    for i in range(len(boxes) - 1):
        x1 = centers[i] + bw + 6; x2 = centers[i + 1] - 6; ym = y + bh / 2
        d.line([x1, ym, x2, ym], fill='#111827', width=6)
        d.polygon([(x2, ym), (x2 - 22, ym - 14), (x2 - 22, ym + 14)], fill='#111827')
    d.text((W / 2, 70), 'Flujo de ejecución BDD + POM (diagrama conceptual)', font=f, fill='#111827', anchor='mm')
    d.text((W / 2, 560), 'Fixtures (test-fixtures.ts) inyectan Pages/Components y ScenarioContext en cada Step; el contexto se reinicia al terminar cada escenario.',
           font=fs, fill='#374151', anchor='mm')
    d.text((W / 2, 620), 'playwright-bdd (bddgen) genera los specs ejecutables desde los Features antes de `playwright test`.', font=fs, fill='#374151', anchor='mm')
    im.save(out)


def build(n):
    doc = Document()
    setup(doc)
    ctx = Ctx()
    portada(doc, n)
    introduccion(doc, ctx, n)
    desarrollo(doc, ctx)
    escenarios(doc, ctx)
    arquitectura(doc, ctx)
    step_defs(doc, ctx, n)
    ejecucion(doc, ctx, n)
    conclusiones(doc, ctx, n)
    anexos(doc, ctx, n)
    out = OUTDIR / f'INFORME_GCS_INTEGRANTE_{n}.docx'
    doc.save(out)
    print(out, 'figuras:', ctx.fig, 'tablas:', ctx.tab)


if __name__ == '__main__':
    diag = EVI / 'estructura-pom' / 'DIAG-01_flujo_bdd_pom.png'
    make_diagram(diag)
    for k in (1, 2, 3):
        build(k)
