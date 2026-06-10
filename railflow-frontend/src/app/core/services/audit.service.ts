import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuditLog } from '../models/audit.model';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/audit/audit-logs`;

  /** GET /api/audit-logs  (ADMIN or AUDITOR) */
  getAll(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.base);
  }
}
