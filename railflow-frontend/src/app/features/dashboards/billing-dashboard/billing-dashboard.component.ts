import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DashboardShellComponent, DashboardTile } from '../dashboard-shell/dashboard-shell';

@Component({
  selector: 'app-billing-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DashboardShellComponent],
  templateUrl: './billing-dashboard.component.html'
})
export class BillingDashboardComponent {
  tiles: DashboardTile[] = [
    { title: 'Manifests',         icon: 'bi-files',           description: 'Read all manifests for billing',
      endpointHint: 'GET /api/manifests' },
    { title: 'Booking Revenue',   icon: 'bi-currency-dollar', description: 'Per-booking revenue (coming soon)' },
    { title: 'Customer Accounts', icon: 'bi-person-badge',    description: 'Customer-side billing view' }
  ];
}
