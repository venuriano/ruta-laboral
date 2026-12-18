import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { StorageService } from './storage.service';
import { ApiResult, Opportunity } from './models';

describe('ApiService: HTTP, caché y errores', () => {
  let api: ApiService;
  let values: Map<string, unknown>;
  const http = { request: vi.fn() };
  const storage = { get: vi.fn(), set: vi.fn(), remove: vi.fn() };
  const base = 'https://api.example.com';
  const item: Opportunity = {
    id: '1',
    title: 'Analista',
    company: 'Ejemplo',
    location: 'Chile',
    modality: 'Híbrido',
    description: 'Vacante ficticia',
  };
  const cached: ApiResult<Opportunity[]> = {
    data: [item],
    cached: false,
    savedAt: '2026-12-01T00:00:00Z',
  };
  beforeEach(() => {
    vi.resetAllMocks();
    values = new Map([['apiUrl', base]]);
    storage.get.mockImplementation(async (key: string) => values.get(key) ?? null);
    storage.set.mockImplementation(async (key: string, value: unknown) => {
      values.set(key, value);
    });
    storage.remove.mockImplementation(async (key: string) => {
      values.delete(key);
    });
    TestBed.configureTestingModule({
      providers: [
        ApiService,
        { provide: HttpClient, useValue: http },
        { provide: StorageService, useValue: storage },
      ],
    });
    api = TestBed.inject(ApiService);
  });
  it('guarda la respuesta exitosa para uso posterior', async () => {
    http.request.mockReturnValue(of([item]));
    const result = await api.opportunities();
    expect(result.data).toEqual([item]);
    expect(result.cached).toBe(false);
    expect(values.get(`opportunities:${base}`)).toEqual(result);
    expect(http.request).toHaveBeenCalledWith('GET', `${base}/opportunities`, { body: undefined });
  });
  it('recupera una consulta anterior y conserva su fecha al perder la red', async () => {
    values.set(`opportunities:${base}`, cached);
    http.request.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    expect(await api.opportunities()).toEqual({ ...cached, cached: true });
  });
  it('informa la ausencia de red y de copia sin inventar resultados', async () => {
    http.request.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    await expect(api.opportunities()).rejects.toThrow('ni datos guardados');
  });
  it('un 404 no recupera una oportunidad eliminada desde la caché', async () => {
    values.set(`opportunities:${base}`, cached);
    values.set(`opportunity:${base}:1`, { ...cached, data: item });
    http.request.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    await expect(api.opportunity('1')).rejects.toThrow('HTTP 404');
  });
  it('recupera el detalle del listado guardado sin conexión', async () => {
    values.set(`opportunities:${base}`, cached);
    http.request.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    expect(await api.opportunity('1')).toEqual({
      data: item,
      cached: true,
      savedAt: cached.savedAt,
    });
  });
  it('no utiliza una copia de detalle cuando el servidor deniega el acceso', async () => {
    values.set(`opportunities:${base}`, cached);
    http.request.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 403 })));
    await expect(api.opportunity('1')).rejects.toMatchObject({ status: 403 });
  });
  it('normaliza la dirección guardada y evita barras dobles en las consultas', async () => {
    await api.configure(' https://API.example.com/tablero/// ');
    expect(values.get('apiUrl')).toBe('https://api.example.com/tablero');
  });
  it('no mezcla las copias de servidores diferentes', async () => {
    values.set(`opportunities:${base}`, cached);
    await api.configure('https://otro.example.com/');
    http.request.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    await expect(api.opportunities()).rejects.toThrow('ni datos guardados');
  });
  it('eliminar también retira el detalle y el elemento del listado local', async () => {
    values.set(`opportunities:${base}`, cached);
    values.set(`opportunity:${base}:1`, { ...cached, data: item });
    http.request.mockReturnValue(of({}));
    await api.deleteOpportunity('1');
    expect(values.has(`opportunity:${base}:1`)).toBe(false);
    expect((values.get(`opportunities:${base}`) as ApiResult<Opportunity[]>).data).toEqual([]);
  });
  it('no reintenta escrituras fallidas que podrían duplicar datos', async () => {
    let subscriptions = 0;
    http.request.mockReturnValue(
      throwError(() => {
        subscriptions++;
        return new HttpErrorResponse({ status: 500 });
      }),
    );
    await expect(api.saveOpportunity(item)).rejects.toBeInstanceOf(HttpErrorResponse);
    expect(subscriptions).toBe(1);
  });
  it.each([
    'file:///tmp',
    'https://user:pin@example.com',
    'https://example.com?a=1',
    'https://example.com#fragmento',
  ])('rechaza la URL insegura o ambigua %s', async (url) => {
    await expect(api.configure(url)).rejects.toThrow('sin credenciales');
    expect(values.get('apiUrl')).toBe(base);
  });
});
