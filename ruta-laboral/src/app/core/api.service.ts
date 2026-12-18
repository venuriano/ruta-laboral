import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, firstValueFrom, retry, throwError, timeout } from 'rxjs';
import { StorageService } from './storage.service';
import { ApiResult, ApiUser, Opportunity, Post } from './models';
import { Capacitor } from '@capacitor/core';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(
    private http: HttpClient,
    private storage: StorageService,
  ) {}
  async base(): Promise<string> {
    return (
      (await this.storage.get<string>('apiUrl')) ??
      (Capacitor.isNativePlatform() ? 'http://10.0.2.2:3001' : 'http://localhost:3001')
    );
  }
  async configure(url: string): Promise<void> {
    const parsed = new URL(url);
    if (
      !['http:', 'https:'].includes(parsed.protocol) ||
      parsed.username ||
      parsed.password ||
      parsed.search ||
      parsed.hash
    )
      throw new Error('Usa una URL HTTP o HTTPS sin credenciales ni parámetros.');
    await this.storage.set('apiUrl', parsed.origin + parsed.pathname.replace(/\/+$/, ''));
  }
  private request<T>(method: string, url: string, body?: unknown): Promise<T> {
    return firstValueFrom(
      this.http.request<T>(method, url, { body }).pipe(
        timeout(8000),
        retry({ count: method === 'GET' ? 1 : 0, delay: 300 }),
        catchError((error) => throwError(() => error)),
      ),
    );
  }
  private async cached<T>(key: string, url: string): Promise<ApiResult<T>> {
    try {
      const data = await this.request<T>('GET', url);
      const result = { data, cached: false, savedAt: new Date().toISOString() };
      await this.storage.set(key, result);
      return result;
    } catch (error) {
      // Un 404 real no es una desconexión: no resucitar recursos eliminados.
      if (error instanceof HttpErrorResponse && error.status >= 400 && error.status < 500)
        throw error;
      const previous = await this.storage.get<ApiResult<T>>(key);
      if (previous) return { ...previous, cached: true };
      throw new Error(
        'No hay conexión con el servicio ni datos guardados. Conéctate y vuelve a intentar.',
      );
    }
  }
  async opportunities(): Promise<ApiResult<Opportunity[]>> {
    const base = await this.base();
    return this.cached<Opportunity[]>(`opportunities:${base}`, `${base}/opportunities`);
  }
  async opportunity(id: string): Promise<ApiResult<Opportunity>> {
    const base = await this.base();
    const key = `opportunity:${base}:${id}`;
    try {
      return await this.cached<Opportunity>(key, `${base}/opportunities/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 404)
        throw new Error('La oportunidad solicitada no existe (HTTP 404).');
      if (error instanceof HttpErrorResponse && error.status >= 400 && error.status < 500)
        throw error;
      const list = await this.storage.get<ApiResult<Opportunity[]>>(`opportunities:${base}`);
      const item = list?.data.find((row) => String(row.id) === id);
      if (item && list) return { data: item, cached: true, savedAt: list.savedAt };
      throw error;
    }
  }
  async saveOpportunity(data: Omit<Opportunity, 'id'>, id?: string): Promise<void> {
    const base = await this.base();
    const saved = await this.request<Opportunity>(
      id ? 'PUT' : 'POST',
      `${base}/opportunities${id ? '/' + encodeURIComponent(id) : ''}`,
      data,
    );
    await this.storage.set(`opportunity:${base}:${saved.id}`, {
      data: saved,
      cached: false,
      savedAt: new Date().toISOString(),
    });
    await this.updateListCache(base, saved);
  }
  async deleteOpportunity(id: string): Promise<void> {
    const base = await this.base();
    await this.request('DELETE', `${base}/opportunities/${encodeURIComponent(id)}`);
    await this.storage.remove(`opportunity:${base}:${id}`);
    await this.updateListCache(base, undefined, id);
  }
  private async updateListCache(
    base: string,
    saved?: Opportunity,
    deleted?: string,
  ): Promise<void> {
    const key = `opportunities:${base}`;
    const old = await this.storage.get<ApiResult<Opportunity[]>>(key);
    if (!old) return;
    const data = old.data.filter((item) => String(item.id) !== String(saved?.id ?? deleted));
    if (saved) data.unshift(saved);
    await this.storage.set(key, { data, cached: false, savedAt: new Date().toISOString() });
  }
  posts(): Promise<ApiResult<Post[]>> {
    return this.cached('posts', 'https://jsonplaceholder.typicode.com/posts?_limit=8');
  }
  async users(): Promise<ApiResult<ApiUser[]>> {
    const base = await this.base();
    return this.cached(`users:${base}`, `${base}/users`);
  }
  async user(id: string): Promise<ApiUser> {
    return this.request('GET', `${await this.base()}/users/${encodeURIComponent(id)}`);
  }
  async saveUser(data: Omit<ApiUser, 'id'>, id?: string): Promise<void> {
    const base = await this.base();
    await this.request(
      id ? 'PUT' : 'POST',
      `${base}/users${id ? '/' + encodeURIComponent(id) : ''}`,
      data,
    );
    await this.storage.remove(`users:${base}`);
  }
  async deleteUser(id: string): Promise<void> {
    const base = await this.base();
    await this.request('DELETE', `${base}/users/${encodeURIComponent(id)}`);
    await this.storage.remove(`users:${base}`);
  }
  post(id: number): Promise<Post> {
    return this.request('GET', `https://jsonplaceholder.typicode.com/posts/${id}`);
  }
  createPost(data: Omit<Post, 'id'>): Promise<Post> {
    return this.request('POST', 'https://jsonplaceholder.typicode.com/posts', data);
  }
  updatePost(data: Post): Promise<Post> {
    return this.request('PUT', `https://jsonplaceholder.typicode.com/posts/${data.id}`, data);
  }
  deletePost(id: number): Promise<unknown> {
    return this.request('DELETE', `https://jsonplaceholder.typicode.com/posts/${id}`);
  }
}
