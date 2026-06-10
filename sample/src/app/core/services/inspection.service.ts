import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  InspectionRequest,
  InspectionResponse,
  InspectionStatus
} from '../models/operations.model';

@Injectable({ providedIn: 'root' })
export class InspectionService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/inspections`;

  /** POST /api/inspections  — ADMIN, YARD_MANAGER, MAINTENANCE_CREW */
  create(body: InspectionRequest): Observable<InspectionResponse> {
    return this.http
      .post<ApiResponse<InspectionResponse>>(this.base, body)
      .pipe(map(r => r.data));
  }

  /** GET /api/inspections?result=&timetableId=
   *  ADMIN, YARD_MANAGER, MAINTENANCE_CREW, DISPATCHER, AUDITOR */
  list(result?: InspectionStatus | '', timetableId?: number | null): Observable<InspectionResponse[]> {
    let params = new HttpParams();
    if (result)             params = params.set('result', result);
    if (timetableId != null) params = params.set('timetableId', String(timetableId));
    return this.http
      .get<ApiResponse<InspectionResponse[]>>(this.base, { params })
      .pipe(map(r => r.data));
  }

  /** GET /api/inspections/{id} */
  getById(id: number): Observable<InspectionResponse> {
    return this.http
      .get<ApiResponse<InspectionResponse>>(`${this.base}/${id}`)
      .pipe(map(r => r.data));
  }
}
