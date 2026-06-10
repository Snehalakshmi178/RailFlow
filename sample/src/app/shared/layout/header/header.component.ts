import { Component, EventEmitter, Input, Output, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { ROLE_LABELS } from '../../../core/models/user.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html'
})
export class HeaderComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  @Input() sidebarOpen = true;
  @Input() pageTitle = 'RailFlow';
  @Output() toggle = new EventEmitter<void>();

  readonly user = this.auth.currentUser;
  //auto runs once the user is logged in as it derived from signal(auto detect).
  /*in auth.service.ts currentUser is declared as signal and if it changes ,this computed automatically runs
  and shows the current user*/
  readonly roleLabel = computed(() => {
    const r = this.user()?.role;
    return r ? ROLE_LABELS[r] : '';
  });

 

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
