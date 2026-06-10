import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardShellComponent, DashboardTile } from '../dashboard-shell/dashboard-shell';

@Component({
  selector: 'app-maintenance-crew-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardShellComponent],
  templateUrl: './maintenance-crew-dashboard.component.html'
})
export class MaintenanceCrewDashboardComponent {
  tiles: DashboardTile[] = [
    { title: 'Inspections',         icon: 'bi bi-clipboard-check', description: 'Inspection requests and reports',
      endpointHint: '/api/inspections' },
    { title: 'Maintenance Records', icon: 'bi bi-wrench-adjustable', description: 'Service history per asset',
      endpointHint: '/api/maintenance-records' },
    { title: 'My Tasks',            icon: 'bi bi-list-task',       description: 'Operations tasks assigned to me',
      endpointHint: '/api/tasks' }
  ];
}
