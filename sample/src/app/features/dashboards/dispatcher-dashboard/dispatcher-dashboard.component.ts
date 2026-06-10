import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DashboardShellComponent, DashboardTile } from '../dashboard-shell/dashboard-shell';

@Component({
  selector: 'app-dispatcher-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DashboardShellComponent],
  templateUrl: './dispatcher-dashboard.component.html'
})
export class DispatcherDashboardComponent {
  tiles: DashboardTile[] = [
    { title: 'Timetables',     icon: 'bi-calendar3',           description: 'Build and edit schedules',
      endpointHint: '/api/timetables' },
    { title: 'Assignments',    icon: 'bi-link-45deg',          description: 'Locomotives, wagons, crew' },
    { title: 'Path Conflicts', icon: 'bi-exclamation-triangle',description: 'Resolve scheduling conflicts',
      endpointHint: '/api/path-conflicts' }
  ];
}
