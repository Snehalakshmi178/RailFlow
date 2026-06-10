import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
 
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import {
  AddBookingToManifestRequest,
  ManifestBookingResponse,
  ManifestRequest,
  ManifestResponse,
  ManifestStatus
} from '../models/cargo.model';
 
@Injectable({ providedIn: 'root' })
export class ManifestService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/manifests`;
 
  /** POST /api/manifests  — ADMIN, DISPATCHER */
  create(body: ManifestRequest): Observable<ManifestResponse> {
    return this.http
      .post<ApiResponse<ManifestResponse>>(this.base, body)
      .pipe(map(r => r.data));
  }
 
  /** GET /api/manifests  — ADMIN, DISPATCHER, AUDITOR, BILLING */
  list(): Observable<ManifestResponse[]> {
    return this.http
      .get<ApiResponse<ManifestResponse[]>>(this.base)
      .pipe(map(r => r.data));
  }
 
  /** GET /api/manifests/{id}  — ADMIN, DISPATCHER, AUDITOR, BILLING, FREIGHT_FORWARDER (sic) */
  getById(id: number): Observable<ManifestResponse> {
    return this.http
      .get<ApiResponse<ManifestResponse>>(`${this.base}/${id}`)
      .pipe(map(r => r.data));
  }
 
  /** POST /api/manifests/{id}/bookings  — ADMIN, DISPATCHER */
  addBooking(id: number, body: AddBookingToManifestRequest): Observable<ManifestBookingResponse> {
    return this.http
      .post<ApiResponse<ManifestBookingResponse>>(`${this.base}/${id}/bookings`, body)
      .pipe(map(r => r.data));
  }
 
  /** GET /api/manifests/{id}/bookings  — ADMIN, DISPATCHER, AUDITOR, FREIGHT_FORWARDER (sic) */
  getBookings(id: number): Observable<ManifestBookingResponse[]> {
    return this.http
      .get<ApiResponse<ManifestBookingResponse[]>>(`${this.base}/${id}/bookings`)
      .pipe(map(r => r.data));
  }
 
  /** GET /api/manifests/booked-booking-ids  — ADMIN, DISPATCHER
   *  Returns every bookingId already linked to ANY manifest (DRAFT/PUBLISHED/ARCHIVED). */
  getBookedBookingIds(): Observable<number[]> {
    return this.http
      .get<ApiResponse<number[]>>(`${this.base}/booked-booking-ids`)
      .pipe(map(r => r.data));
  }
 
  /** GET /api/manifests/eligible?origin=&destination=  — ADMIN, DISPATCHER */
  getEligible(origin: string, destination: string): Observable<ManifestResponse[]> {
    const params = new HttpParams().set('origin', origin).set('destination', destination);
    return this.http
      .get<ApiResponse<ManifestResponse[]>>(`${this.base}/eligible`, { params })
      .pipe(map(r => r.data));
  }
 
  /** PUT /api/manifests/{id}/status  — ADMIN, DISPATCHER
   *  Body: { "status": "PUBLISHED" | "ARCHIVED" } (DRAFT only valid via create) */
  updateStatus(id: number, status: ManifestStatus): Observable<ManifestResponse> {
    return this.http
      .put<ApiResponse<ManifestResponse>>(`${this.base}/${id}/status`, { status })
      .pipe(map(r => r.data));
  }
}