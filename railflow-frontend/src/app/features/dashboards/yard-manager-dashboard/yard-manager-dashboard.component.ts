import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DashboardShellComponent, DashboardTile } from '../dashboard-shell/dashboard-shell';

@Component({
  selector: 'app-yard-manager-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardShellComponent],
  templateUrl: './yard-manager-dashboard.component.html'
})
export class YardManagerDashboardComponent {
  tiles: DashboardTile[] = [
    { title: 'Yards',              icon: 'bi bi-diagram-3', description: 'All yards managed by the system',
      endpointHint: '/api/yards' },
    { title: 'Yard Slots',         icon: 'bi bi-grid',      description: 'Slot allocation by yard',
      endpointHint: '/api/yard-slots' },
    { title: 'Shunting Ops',       icon: 'bi bi-shuffle',   description: 'Active shunting operations',
      endpointHint: '/api/shunting-operations' },
    { title: 'Wagon Assignments',  icon: 'bi bi-box-seam',  description: 'Wagons assigned to yards',
      endpointHint: '/api/wagon-assignments' }
  ];
}
