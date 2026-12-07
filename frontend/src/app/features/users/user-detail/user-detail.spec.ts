import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { UserDetail } from './user-detail';
import { UserResponse } from '../../../core/models/user';

const USER: UserResponse = {
  userId: 5,
  email: 'ana@gestor.local',
  givenNames: 'Ana',
  familyNames: 'Pérez',
  fullName: 'Ana Pérez',
  chief: false,
  active: true,
};

function setup(userId: string = '5') {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [UserDetail],
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ userId }) } } },
    ],
  });
  const http = TestBed.inject(HttpTestingController);
  const fixture = TestBed.createComponent(UserDetail);
  const component = fixture.componentInstance;
  const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  return { http, fixture, component, navigateSpy };
}

function loaded(user: UserResponse = USER) {
  const ctx = setup();
  ctx.fixture.detectChanges();
  ctx.http.expectOne('/api/users/5').flush(user);
  ctx.fixture.detectChanges();
  return ctx;
}

describe('UserDetail (consulta individual de usuario)', () => {
  it('carga el usuario por id y muestra sus datos sin credenciales', () => {
    const { fixture, component } = loaded();
    expect(component.user?.userId).toBe(5);
    expect(component.loading).toBe(false);
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Ana');
    expect(text).toContain('Pérez');
    expect(text).toContain('ana@gestor.local');
    expect(text).toContain('Activo');
    expect(text).toContain('Personal');
    expect(text).not.toContain('password');
  });

  it('muestra rol Jefe y estado Inactivo con el botón deshabilitado', () => {
    const { fixture } = loaded({ ...USER, chief: true, active: false });
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Jefe');
    expect(el.textContent).toContain('Inactivo');
    const btn = el.querySelector('[data-testid="user-detail-deactivate"]') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(btn.textContent).toContain('Ya inactivo');
  });

  it('id no numérico marca no encontrado sin llamar a la API', () => {
    const { fixture, component, http } = setup('abc');
    fixture.detectChanges();
    expect(component.notFound).toBe(true);
    http.expectNone('/api/users/NaN');
  });

  it('404 muestra mensaje de no encontrado', () => {
    const { fixture, component, http } = setup();
    fixture.detectChanges();
    http.expectOne('/api/users/5').flush({ message: 'no existe' }, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(component.notFound).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('No se encontró el usuario');
  });

  it('otro error muestra alerta', () => {
    const { fixture, component, http } = setup();
    fixture.detectChanges();
    http.expectOne('/api/users/5').flush({ message: 'fallo' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    expect(component.notFound).toBe(false);
    expect(component.error).toBeTruthy();
    expect((fixture.nativeElement as HTMLElement).querySelector('[role="alert"]')).not.toBeNull();
  });

  it('navega al listado y a la edición', () => {
    const { component, navigateSpy } = loaded();
    component.goBack();
    expect(navigateSpy).toHaveBeenCalledWith(['/users']);
    component.goEdit(5);
    expect(navigateSpy).toHaveBeenCalledWith(['/users', 5, 'edit']);
  });

  it('desactiva tras confirmar y refleja el estado devuelto', () => {
    const { fixture, component, http } = loaded();
    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('[data-testid="user-detail-deactivate"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(component.confirmTarget?.userId).toBe(5);
    (el.querySelector('[data-testid="user-deactivate-confirm"]') as HTMLButtonElement).click();
    const req = http.expectOne('/api/users/5');
    expect(req.request.method).toBe('DELETE');
    req.flush({ ...USER, active: false });
    fixture.detectChanges();
    expect(component.user?.active).toBe(false);
    expect(component.confirmTarget).toBeNull();
    expect(component.deactivating).toBe(false);
  });

  it('cancelar la confirmación no llama a la API', () => {
    const { component, http } = loaded();
    component.requestDeactivate(USER);
    component.cancelDeactivate();
    expect(component.confirmTarget).toBeNull();
    component.confirmDeactivate();
    http.verify();
  });

  it('no pide confirmación si el usuario ya está inactivo', () => {
    const { component } = loaded();
    component.requestDeactivate({ ...USER, active: false });
    expect(component.confirmTarget).toBeNull();
  });

  it('error al desactivar muestra alerta y conserva el usuario', () => {
    const { fixture, component, http } = loaded();
    component.requestDeactivate(USER);
    component.confirmDeactivate();
    http.expectOne('/api/users/5').flush({ message: 'no' }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(component.error).toBeTruthy();
    expect(component.deactivating).toBe(false);
    expect(component.user?.active).toBe(true);
  });
});
