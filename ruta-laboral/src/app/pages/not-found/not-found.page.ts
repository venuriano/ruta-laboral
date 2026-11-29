import { ChangeDetectionStrategy } from '@angular/core';
import { Component } from '@angular/core';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-not-found',
  templateUrl: 'not-found.page.html',
  standalone: false,
})
export class NotFoundPage {}
