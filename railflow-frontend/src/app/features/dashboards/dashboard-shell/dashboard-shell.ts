import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface DashboardTile {
  title: string;
  icon: string;
  description: string;
  endpointHint?: string;
  iconClass?: string;     // e.g. 'icon-indigo', 'icon-cyan'
}

/**
 * Shared visual shell every role dashboard renders inside.
 */
@Component({
  selector: 'app-dashboard-shell',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-shell.html'
})
export class DashboardShellComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) subtitle!: string;
  @Input({ required: true }) icon!: string;
  @Input({ required: true }) accent!: string;
  @Input({ required: true }) roleLabel!: string;
  @Input({ required: true }) tiles!: DashboardTile[];
  @Input() comingSoon = true;

  private readonly palette = [
    'icon-indigo', 'icon-cyan', 'icon-emerald',
    'icon-amber',  'icon-rose', 'icon-purple', 'icon-blue', 'icon-slate'
  ];

  iconClassFor(i: number, t: DashboardTile): string {
    return t.iconClass ?? this.palette[i % this.palette.length];
  }
}
