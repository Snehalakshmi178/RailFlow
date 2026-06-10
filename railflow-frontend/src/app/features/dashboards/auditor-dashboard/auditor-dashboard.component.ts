import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { DashboardShellComponent, DashboardTile } from '../dashboard-shell/dashboard-shell';

@Component({
  selector: 'app-auditor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DashboardShellComponent],
  templateUrl: './auditor-dashboard.component.html'
})
export class AuditorDashboardComponent {
  tiles: DashboardTile[] = [
    { title: 'Audit Logs',      icon: 'bi-journal-text', description: 'Read system audit records',
      endpointHint: 'GET /api/audit-logs' },
    { title: 'Manifests',       icon: 'bi-files',        description: 'Read cargo manifests',
      endpointHint: 'GET /api/manifests' },
    { title: 'Compliance View', icon: 'bi-shield-check', description: 'Cross-service activity visibility' }
  ];
}
