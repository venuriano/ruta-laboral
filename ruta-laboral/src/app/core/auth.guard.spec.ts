import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard: acceso después de restaurar persistencia', () => {
  const auth = { user: '', restore: vi.fn() };
  const router = { createUrlTree: vi.fn() };
  const run = () =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  beforeEach(() => {
    vi.resetAllMocks();
    auth.user = '';
    auth.restore.mockResolvedValue(undefined);
    router.createUrlTree.mockReturnValue('LOGIN');
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: Router, useValue: router },
      ],
    });
  });
  it('redirige al Login sin sesión', async () => {
    expect(await run()).toBe('LOGIN');
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login']);
  });
  it('espera la recuperación asíncrona antes de autorizar', async () => {
    auth.restore.mockImplementation(async () => {
      await Promise.resolve();
      auth.user = 'demo';
    });
    expect(await run()).toBe(true);
    expect(router.createUrlTree).not.toHaveBeenCalled();
  });
  it('impide el acceso si la persistencia falla', async () => {
    auth.restore.mockRejectedValue(new Error('Error de disco'));
    expect(await run()).toBe('LOGIN');
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login'], {
      queryParams: { storageError: '1' },
    });
  });
});
