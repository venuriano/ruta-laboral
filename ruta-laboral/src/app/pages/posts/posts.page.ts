import { ChangeDetectorRef } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ApiResult, Post } from '../../core/models';
import { UiService } from '../../core/ui.service';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-posts',
  templateUrl: 'posts.page.html',
  standalone: false,
})
export class PostsPage {
  result?: ApiResult<Post[]>;
  model = { title: '', body: '' };
  editing?: number;
  busy = false;
  error = '';
  feedback = '';
  selected?: Post;
  constructor(
    private api: ApiService,
    private ui: UiService,
    private cdr: ChangeDetectorRef,
  ) {}
  ionViewWillEnter(): void {
    void this.load();
  }
  async load(): Promise<void> {
    this.busy = true;
    this.error = '';
    this.feedback = '';
    try {
      this.result = await this.api.posts();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'No se pudieron cargar los posts.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  edit(post: Post): void {
    this.editing = post.id;
    this.model = { title: post.title, body: post.body };
  }
  reset(): void {
    this.editing = undefined;
    this.model = { title: '', body: '' };
  }
  async save(): Promise<void> {
    if (!this.model.title.trim() || !this.model.body.trim()) {
      this.error = 'Completa el título y el contenido.';
      return;
    }
    this.busy = true;
    this.error = '';
    try {
      const result = this.editing
        ? await this.api.updatePost({ ...this.model, id: this.editing, userId: 1 })
        : await this.api.createPost({ ...this.model, userId: 1 });
      this.feedback = `${this.editing ? 'PUT' : 'POST'} aceptado. ID de respuesta: ${result.id}. JSONPlaceholder simula la escritura: el servidor no conserva este cambio.`;
      this.reset();
    } catch {
      this.error = 'La operación HTTP no se completó. Comprueba tu conexión.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  async detail(id: number): Promise<void> {
    this.busy = true;
    try {
      this.selected = this.result?.cached
        ? this.result.data.find((item) => item.id === id)
        : await this.api.post(id);
    } catch {
      this.error = 'No se pudo consultar el post por ID.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
  async remove(id: number): Promise<void> {
    if (
      !(await this.ui.confirm(
        'Se enviará DELETE a la API de demostración. El servidor simula la eliminación.',
      ))
    )
      return;
    this.busy = true;
    try {
      await this.api.deletePost(id);
      this.feedback = `DELETE /posts/${id} aceptado. Eliminación simulada por JSONPlaceholder; el listado remoto no cambia.`;
    } catch {
      this.error = 'No se completó la eliminación HTTP.';
    } finally {
      this.busy = false;
      this.cdr.markForCheck();
    }
  }
}
