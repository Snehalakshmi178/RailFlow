import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardShellComponent, DashboardTile } from '../dashboard-shell/dashboard-shell';

@Component({
  selector: 'app-locomotive-engineer-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardShellComponent],
  templateUrl: './locomotive-engineer-dashboard.component.html'
})
export class LocomotiveEngineerDashboardComponent {
  tiles: DashboardTile[] = [
    { title: 'My Locomotives',  icon: 'bi bi-truck',           description: 'Locomotives assigned to me',
      endpointHint: '/api/locomotive-assignments' },
    { title: 'Today\'s Runs',    icon: 'bi bi-clock-history',   description: 'Active timetable for the day',
      endpointHint: '/api/timetables' },
    { title: 'Inspections',     icon: 'bi bi-clipboard-check', description: 'Pre-run safety inspections',
      endpointHint: '/api/inspections' }
  ];
}
