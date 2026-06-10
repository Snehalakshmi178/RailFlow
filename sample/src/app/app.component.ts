import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { MainLayoutComponent } from './shared/layout/main-layout/main-layout.component';
import { AuthService } from './core/services/auth.service';

/** Routes that should NEVER render the sidebar / header. */
const PUBLIC_ROUTES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/forbidden'
];

/**
 * Root component.
 *
 * Layout choice is driven by the CURRENT ROUTE, not just by auth state:
 *  - On /login, /register, etc.            → render <router-outlet> bare,
 *    so the login form takes the whole viewport with no sidebar.
 *  - On any other URL → wrap in <app-main-layout> (sidebar + header).
 *
 * The authGuard separately ensures non-public routes redirect to /login
 * when the user isn't logged in.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, MainLayoutComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  /** Current URL, kept in sync with router NavigationEnd events. */
  private readonly currentUrl = signal(this.router.url || '/');
  //falsy value fallback(0 ,false,'')

  constructor() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((e: any) => this.currentUrl.set(e.urlAfterRedirects));
  }

  isPublicRoute(): boolean {
    const url = this.currentUrl();
    return PUBLIC_ROUTES.some(p =>
      url === p || url.startsWith(p + '?') || url.startsWith(p + '/')
    );
  }
}
