import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  AssignSlotRequest,
  ShuntingRequest,
  ShuntingResponse,
  YardSlotResponse
} from '../models/operations.model';

@Injectable({ providedIn: 'root' })
export class ShuntingService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/shunting`;

  /** POST /api/shunting  — ADMIN, YARD_MANAGER */
  shunt(body: ShuntingRequest): Observable<ShuntingResponse> {
    return this.http
      .post<ApiResponse<ShuntingResponse>>(this.base, body)
      .pipe(map(r => r.data));
  }

  /** PUT /api/shunting/yards/{yardId}/slots/{slotId}/assign  — ADMIN, YARD_MANAGER */
  assignSlot(yardId: number, slotId: number, body: AssignSlotRequest): Observable<YardSlotResponse> {
    return this.http
      .put<ApiResponse<YardSlotResponse>>(
        `${this.base}/yards/${yardId}/slots/${slotId}/assign`, body)
      .pipe(map(r => r.data));
  }

  /** PUT /api/shunting/yards/{yardId}/slots/{slotId}/release  — ADMIN, YARD_MANAGER */
  releaseSlot(yardId: number, slotId: number): Observable<YardSlotResponse> {
    return this.http
      .put<ApiResponse<YardSlotResponse>>(
        `${this.base}/yards/${yardId}/slots/${slotId}/release`, {})
      .pipe(map(r => r.data));
  }

  /** GET /api/shunting/yards/{yardId}/slots  — ADMIN, YARD_MANAGER, DISPATCHER */
  getSlotsByYard(yardId: number): Observable<YardSlotResponse[]> {
    return this.http
      .get<ApiResponse<YardSlotResponse[]>>(`${this.base}/yards/${yardId}/slots`)
      .pipe(map(r => r.data));
  }
}
