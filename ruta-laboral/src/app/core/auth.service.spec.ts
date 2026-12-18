import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { DBTask } from './dbtask.service';
import { StorageService } from './storage.service';

describe('AuthService: validación y consistencia de sesión', () => {
  let auth: AuthService;
  const db = {
    activeSession: vi.fn(),
    register: vi.fn(),
    validateUser: vi.fn(),
    setActive: vi.fn(),
  };
  const storage = { set: vi.fn(), remove: vi.fn() };

  beforeEach(() => {
    vi.resetAllMocks();
    db.activeSession.mockResolvedValue(null);
    db.validateUser.mockResolvedValue(true);
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: DBTask, useValue: db },
        { provide: StorageService, useValue: storage },
      ],
    });
    auth = TestBed.inject(AuthService);
  });

  it.each([
    ['ab', '1234'],
    ['nueveletras', '1234'],
    ['a b', '1234'],
    ['demo', '123'],
    ['demo', '12345'],
    ['demo', '12a4'],
  ])('rechaza usuario %s y PIN %s antes de consultar credenciales', async (user, pin) => {
    await expect(auth.login(user, pin)).rejects.toThrow('Revisa el usuario');
    expect(db.validateUser).not.toHaveBeenCalled();
    expect(db.setActive).not.toHaveBeenCalled();
    expect(auth.user).toBe('');
  });

  it('conserva el cero inicial del PIN y activa la sesión válida', async () => {
    await auth.login('demo', '0123');
    expect(db.validateUser).toHaveBeenCalledWith('demo', '0123');
    expect(db.setActive).toHaveBeenCalledWith('demo');
    expect(storage.set).toHaveBeenLastCalledWith('session', { user_name: 'demo', active: 1 });
    expect(auth.user).toBe('demo');
  });

  it('no activa una cuenta con credenciales incorrectas', async () => {
    db.validateUser.mockResolvedValue(false);
    await expect(auth.login('demo', '9876')).rejects.toThrow('incorrectos');
    expect(db.setActive).not.toHaveBeenCalled();
    expect(auth.user).toBe('');
  });

  it('restaura una sola vez incluso con llamadas concurrentes', async () => {
    db.activeSession.mockResolvedValue({ user_name: 'demo', active: 1 });
    await Promise.all([auth.restore(), auth.restore(), auth.restore()]);
    expect(db.activeSession).toHaveBeenCalledTimes(1);
    expect(auth.user).toBe('demo');
  });

  it('no publica una sesión si SQLite falla al activarla', async () => {
    db.setActive.mockRejectedValue(new Error('SQLite no disponible'));
    await expect(auth.login('demo', '0123')).rejects.toThrow('SQLite');
    expect(auth.user).toBe('');
  });

  it('registra antes de validar e ingresar', async () => {
    await auth.login('nuevo', '0123', true);
    expect(db.register).toHaveBeenCalledWith('nuevo', '0123');
    expect(db.register.mock.invocationCallOrder[0]).toBeLessThan(
      db.validateUser.mock.invocationCallOrder[0],
    );
    expect(auth.user).toBe('nuevo');
  });

  it('el cierre elimina el estado activo y la copia de sesión', async () => {
    await auth.login('demo', '0123');
    await auth.logout();
    expect(db.setActive).toHaveBeenLastCalledWith(null);
    expect(storage.remove).toHaveBeenCalledWith('session');
    expect(auth.session$.value).toBeNull();
  });
});
