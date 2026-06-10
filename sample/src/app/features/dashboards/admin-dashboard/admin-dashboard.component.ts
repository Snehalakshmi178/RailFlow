import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DashboardShellComponent, DashboardTile } from '../dashboard-shell/dashboard-shell';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DashboardShellComponent],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent {
  tiles: DashboardTile[] = [
    { title: 'Asset Registry',  icon: 'bi-train-front',  description: 'Trains, wagons and locomotives' },
    { title: 'Scheduling',      icon: 'bi-calendar3',    description: 'Timetables, assignments, conflicts' },
    { title: 'User Management', icon: 'bi-person-gear',  description: 'Manage user accounts and roles',
      endpointHint: '/api/users' },
    { title: 'Audit Trail',     icon: 'bi-journal-text', description: 'System-wide audit log access',
      endpointHint: '/api/audit-logs' }
  ];
}
