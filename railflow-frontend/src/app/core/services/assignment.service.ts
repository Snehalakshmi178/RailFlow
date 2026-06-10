import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  CrewAssignmentRequest,
  CrewAssignmentResponse,
  CrewUserResponse,
  LocomotiveAssignmentRequest,
  LocomotiveAssignmentResponse,
  WagonAssignmentRequest,
  WagonAssignmentResponse,
  WagonAvailableResponse
} from '../models/asset.model';

@Injectable({ providedIn: 'root' })
export class AssignmentService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiBaseUrl;

  // ── Locomotive assignment ────────────────────────────────────

  /** POST /api/locomotive-assignments  — ADMIN, DISPATCHER */
  assignLocomotive(body: LocomotiveAssignmentRequest): Observable<LocomotiveAssignmentResponse> {
    return this.http
      .post<ApiResponse<LocomotiveAssignmentResponse>>(`${this.base}/api/locomotive-assignments`, body)
      .pipe(map(r => r.data));
  }

  // ── Wagon assignment ─────────────────────────────────────────

  /** POST /api/wagon-assignments  — ADMIN, DISPATCHER */
  assignWagon(body: WagonAssignmentRequest): Observable<WagonAssignmentResponse> {
    return this.http
      .post<ApiResponse<WagonAssignmentResponse>>(`${this.base}/api/wagon-assignments`, body)
      .pipe(map(r => r.data));
  }

  /** GET /api/wagon-assignments/available-wagons/{bookingId}  — ADMIN, DISPATCHER */
  matchingWagons(bookingId: number): Observable<WagonAvailableResponse[]> {
    return this.http
      .get<ApiResponse<WagonAvailableResponse[]>>(
        `${this.base}/api/wagon-assignments/available-wagons/${bookingId}`)
      .pipe(map(r => r.data));
  }

  // ── Crew assignment ──────────────────────────────────────────

  /** GET /api/crew  — ADMIN, DISPATCHER */
  availableCrew(): Observable<CrewUserResponse[]> {
    return this.http
      .get<ApiResponse<CrewUserResponse[]>>(`${this.base}/api/crew`)
      .pipe(map(r => r.data));
  }

  /** POST /api/crew-assignments  — ADMIN, DISPATCHER */
  assignCrew(body: CrewAssignmentRequest): Observable<CrewAssignmentResponse> {
    return this.http
      .post<ApiResponse<CrewAssignmentResponse>>(`${this.base}/api/crew-assignments`, body)
      .pipe(map(r => r.data));
  }

  /** PUT /api/crew-assignments/{id}/confirm  — LOCOMOTIVE_ENGINEER, MAINTENANCE_CREW, YARD_MANAGER */
  confirmCrew(id: number): Observable<CrewAssignmentResponse> {
    return this.http
      .put<ApiResponse<CrewAssignmentResponse>>(
        `${this.base}/api/crew-assignments/${id}/confirm`, {})
      .pipe(map(r => r.data));
  }

  /**
   * GET /api/crew-assignments/my — all assignments for the calling user.
   * Roles: LOCOMOTIVE_ENGINEER, MAINTENANCE_CREW, YARD_MANAGER.
   */
  myAssignments(): Observable<CrewAssignmentResponse[]> {
    return this.http
      .get<ApiResponse<CrewAssignmentResponse[]>>(
        `${this.base}/api/crew-assignments/my`)
      .pipe(map(r => r.data));
  }
}
