import { Component, HostListener, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';

import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';

/**
 * Authenticated app shell:
 *   • Top header with a hamburger toggle
 *   • Sliding sidebar from the left (pushes content on desktop, overlays on mobile)
 *   • Body renders <router-outlet/>
 */
@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, HeaderComponent],
  templateUrl: './main-layout.component.html'
})
export class MainLayoutComponent implements OnInit {
  readonly sidebarOpen = signal(true);
  readonly isMobile = signal(false);

  ngOnInit(): void {
    this.applyScreen();
  }

  @HostListener('window:resize')
  onResize(): void {
    this.applyScreen();
  }

  toggleSidebar(): void {
    this.sidebarOpen.update(v => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  private applyScreen(): void {
    const mobile = window.innerWidth < 992;
    this.isMobile.set(mobile);
    // On desktop start open; on mobile start closed.
    this.sidebarOpen.set(!mobile);
  }
}
