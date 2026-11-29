import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { DBTask } from './dbtask.service';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly session$ = new BehaviorSubject<string | null>(null);
  private restored?: Promise<void>;
  get user(): string {
    return this.session$.value ?? '';
  }
  constructor(
    private db: DBTask,
    private storage: StorageService,
  ) {}
  restore(): Promise<void> {
    return (this.restored ??= (async () => {
      const active = await this.db.activeSession();
      // SQLite es la fuente de verdad; Storage refleja la sesión por clave/valor.
      await this.storage.set('session', active);
      this.session$.next(active?.user_name ?? null);
    })());
  }
  async login(user: string, pin: string, register = false): Promise<void> {
    await this.restore();
    if (!/^[a-zA-Z0-9]{3,8}$/.test(user) || !/^\d{4}$/.test(pin))
      throw new Error('Revisa el usuario y los cuatro dígitos de la contraseña.');
    if (register) await this.db.register(user, pin);
    if (!(await this.db.validateUser(user, pin)))
      throw new Error(
        'Usuario o contraseña incorrectos. Si es tu primera visita, crea una cuenta.',
      );
    await this.db.setActive(user);
    await this.storage.set('session', { user_name: user, active: 1 });
    this.session$.next(user);
  }
  async logout(): Promise<void> {
    await this.db.setActive(null);
    await this.storage.remove('session');
    this.session$.next(null);
  }
}
