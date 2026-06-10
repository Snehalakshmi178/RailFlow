import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { AuditService } from '../../../core/services/audit.service';
import { AuditLog } from '../../../core/models/audit.model';

@Component({
  selector: 'app-audit-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './audit-list.component.html'
})
export class AuditListComponent implements OnInit {
  private readonly auditService = inject(AuditService);

  logs: AuditLog[] = [];
  loading = false;
  errorMessage = '';
  search = '';

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.auditService.getAll().subscribe({
      next: logs => { this.logs = logs; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load audit logs.';
      }
    });
  }

  filtered(): AuditLog[] {
    if (!this.search.trim()) return this.logs;
    const q = this.search.toLowerCase();
    return this.logs.filter(l =>
      [l.action, l.entityType, l.entityId, l.performedBy, l.details]
        .filter(Boolean)
        .some(v => v.toLowerCase().includes(q))
    );
  }
}
