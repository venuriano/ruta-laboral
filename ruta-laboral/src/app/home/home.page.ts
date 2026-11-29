import { ChangeDetectionStrategy } from '@angular/core';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AnimationController } from '@ionic/angular/lazy';
import { AuthService } from '../core/auth.service';
@Component({
  changeDetection: ChangeDetectionStrategy.Default,
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  @ViewChild('title') title?: ElementRef<HTMLElement>;
  user = this.auth.user;
  get segment(): string {
    return this.router.url.split('/')[2] || 'mis-datos';
  }
  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private animations: AnimationController,
  ) {
    const state = this.router.getCurrentNavigation()?.extras.state;
    this.user = state?.['user'] || this.route.snapshot.queryParamMap.get('user') || this.auth.user;
  }
  async ionViewDidEnter(): Promise<void> {
    if (this.title) {
      const animation = this.animations
        .create()
        .addElement(this.title.nativeElement)
        .duration(850)
        .fromTo('opacity', '0', '1')
        .fromTo('transform', 'translateY(15px)', 'translateY(0)');
      await animation.play();
      animation.destroy();
    }
  }
  navigate(value: string | number | undefined): void {
    if (value) void this.router.navigate(['/home', value]);
  }
}
