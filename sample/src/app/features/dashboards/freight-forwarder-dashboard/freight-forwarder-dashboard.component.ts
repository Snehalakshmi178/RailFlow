import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DashboardShellComponent, DashboardTile } from '../dashboard-shell/dashboard-shell';

@Component({
  selector: 'app-freight-forwarder-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DashboardShellComponent],
  templateUrl: './freight-forwarder-dashboard.component.html'
})
export class FreightForwarderDashboardComponent {
  tiles: DashboardTile[] = [
    { title: 'Bookings',          icon: 'bi-journal-plus', description: 'Create and track bookings',
      endpointHint: 'POST/PUT /api/bookings' },
    { title: 'My Bookings',       icon: 'bi-list-ul',      description: 'Look up bookings by user ID',
      endpointHint: 'GET /api/bookings/user/{userId}' },
    { title: 'Manifests',         icon: 'bi-files',        description: 'View manifest detail by ID',
      endpointHint: 'GET /api/manifests/{id}' }
  ];
}
