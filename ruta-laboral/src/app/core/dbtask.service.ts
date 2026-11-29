import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection, SQLiteDBConnection } from '@capacitor-community/sqlite';
import { BehaviorSubject } from 'rxjs';
import { LocalRecord, Profile, Session } from './models';

/** DBTask: SQLite real en Android; SQLite WASM persistido en IndexedDB en web. */
@Injectable({ providedIn: 'root' })
export class DBTask {
  readonly dbState = new BehaviorSubject(false);
  private sqlite = new SQLiteConnection(CapacitorSQLite);
  private db!: SQLiteDBConnection;
  private initializing?: Promise<void>;
  private queue: Promise<unknown> = Promise.resolve();
  init(): Promise<void> {
    return (this.initializing ??= this.crearBD());
  }
  private async crearBD(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      await customElements.whenDefined('jeep-sqlite');
      await this.sqlite.initWebStore();
    }
    this.db = await this.sqlite.createConnection('rutalaboral', false, 'no-encryption', 1, false);
    await this.db.open();
    await this.db.execute(`
      CREATE TABLE IF NOT EXISTS sesion_data (user_name TEXT(8) PRIMARY KEY NOT NULL, password INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS profiles (user_name TEXT PRIMARY KEY NOT NULL, data TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS records (id INTEGER PRIMARY KEY AUTOINCREMENT, user_name TEXT NOT NULL, kind TEXT NOT NULL, data TEXT NOT NULL);
    `);
    await this.flush();
    this.dbState.next(true);
  }
  private async flush(): Promise<void> {
    if (!Capacitor.isNativePlatform()) await this.sqlite.saveToStore('rutalaboral');
  }
  private async mutate<T>(operation: () => Promise<T>): Promise<T> {
    await this.init();
    const next = this.queue.then(async () => {
      const result = await operation();
      await this.flush();
      return result;
    });
    this.queue = next.catch(() => undefined);
    return next;
  }
  async activeSession(): Promise<Session | null> {
    await this.init();
    const result = await this.db.query(
      'SELECT user_name, active FROM sesion_data WHERE active = 1 LIMIT 1',
    );
    return result.values?.[0] ?? null;
  }
  async validateUser(user: string, pin: string): Promise<boolean> {
    await this.init();
    const result = await this.db.query(
      'SELECT user_name FROM sesion_data WHERE user_name = ? AND password = ?',
      [user, Number(pin)],
    );
    return !!result.values?.length;
  }
  async register(user: string, pin: string): Promise<void> {
    await this.mutate(async () => {
      const exists = await this.db.query('SELECT user_name FROM sesion_data WHERE user_name = ?', [
        user,
      ]);
      if (exists.values?.length) throw new Error('Ese usuario ya está registrado. Inicia sesión.');
      await this.db.run('INSERT INTO sesion_data (user_name, password, active) VALUES (?, ?, 0)', [
        user,
        Number(pin),
      ]);
    });
  }
  async setActive(user: string | null): Promise<void> {
    await this.mutate(async () => {
      await this.db.execute('BEGIN TRANSACTION;', false);
      try {
        await this.db.run('UPDATE sesion_data SET active = 0', [], false);
        if (user)
          await this.db.run('UPDATE sesion_data SET active = 1 WHERE user_name = ?', [user], false);
        await this.db.execute('COMMIT;', false);
      } catch (error) {
        await this.db.execute('ROLLBACK;', false);
        throw error;
      }
    });
  }
  async profile(user: string): Promise<Profile | null> {
    await this.init();
    const result = await this.db.query('SELECT data FROM profiles WHERE user_name = ?', [user]);
    return result.values?.length ? JSON.parse(result.values[0].data) : null;
  }
  async saveProfile(user: string, profile: Profile): Promise<void> {
    await this.mutate(() =>
      this.db.run('INSERT OR REPLACE INTO profiles (user_name, data) VALUES (?, ?)', [
        user,
        JSON.stringify(profile),
      ]),
    );
  }
  async records<T>(user: string, kind: string): Promise<LocalRecord<T>[]> {
    await this.init();
    const result = await this.db.query(
      'SELECT id, data FROM records WHERE user_name = ? AND kind = ? ORDER BY id DESC',
      [user, kind],
    );
    return (result.values ?? []).map((row) => ({ id: row.id, data: JSON.parse(row.data) }));
  }
  async saveRecord<T>(user: string, kind: string, data: T, id?: number): Promise<void> {
    await this.mutate(() =>
      id
        ? this.db.run('UPDATE records SET data = ? WHERE id = ? AND user_name = ? AND kind = ?', [
            JSON.stringify(data),
            id,
            user,
            kind,
          ])
        : this.db.run('INSERT INTO records (user_name, kind, data) VALUES (?, ?, ?)', [
            user,
            kind,
            JSON.stringify(data),
          ]),
    );
  }
  async deleteRecord(user: string, kind: string, id: number): Promise<void> {
    await this.mutate(() =>
      this.db.run('DELETE FROM records WHERE id = ? AND user_name = ? AND kind = ?', [
        id,
        user,
        kind,
      ]),
    );
  }
}
