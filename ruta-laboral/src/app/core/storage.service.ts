import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private ready = this.storage.create();
  constructor(private storage: Storage) {}
  async get<T>(key: string): Promise<T | null> {
    return (await this.ready).get(key);
  }
  async set(key: string, value: unknown): Promise<void> {
    await (await this.ready).set(key, value);
  }
  async remove(key: string): Promise<void> {
    await (await this.ready).remove(key);
  }
}
