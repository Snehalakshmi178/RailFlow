import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { BookingRequest, BookingResponse, BookingStatus } from '../models/cargo.model';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/api/bookings`;

  /** POST /api/bookings  — ADMIN, OPERATOR, USER, FREIGHT_FORWADER */
  create(body: BookingRequest): Observable<BookingResponse> {
    return this.http
      .post<ApiResponse<BookingResponse>>(this.base, body)
      .pipe(map(r => r.data));
  }

  /** GET /api/bookings/{id}  — ADMIN, DISPATCHER, OPERATOR, USER, FREIGHT_FORWADER */
  getById(id: number): Observable<BookingResponse> {
    return this.http
      .get<ApiResponse<BookingResponse>>(`${this.base}/${id}`)
      .pipe(map(r => r.data));
  }

  /** GET /api/bookings/user/{userId}  — ADMIN, DISPATCHER, OPERATOR, USER */
  getByUser(userId: number): Observable<BookingResponse[]> {
    return this.http
      .get<ApiResponse<BookingResponse[]>>(`${this.base}/user/${userId}`)
      .pipe(map(r => r.data));
  }

  /** GET /api/bookings/confirmed  — ADMIN, DISPATCHER, OPERATOR, USER */
  getConfirmed(): Observable<BookingResponse[]> {
    return this.http
      .get<ApiResponse<BookingResponse[]>>(`${this.base}/confirmed`)
      .pipe(map(r => r.data));
  }

  /**
   * GET /api/bookings/getAll?status=PENDING  — ADMIN, DISPATCHER
   * Returns bookings filtered by status (defaults to PENDING on the backend).
   */
  listByStatus(status: BookingStatus): Observable<BookingResponse[]> {
    const params = new HttpParams().set('status', status);
    return this.http
      .get<ApiResponse<BookingResponse[]>>(`${this.base}`, { params })
      .pipe(map(r => r.data));
  }

  /** PUT /api/bookings/{id}  — ADMIN, OPERATOR, FREIGHT_FORWADER */
  update(id: number, body: BookingRequest): Observable<BookingResponse> {
    return this.http
      .put<ApiResponse<BookingResponse>>(`${this.base}/${id}`, body)
      .pipe(map(r => r.data));
  }

  /** PUT /api/bookings/{id}/status?newStatus=  — ADMIN, DISPATCHER */
  changeStatus(id: number, newStatus: BookingStatus): Observable<BookingResponse> {
    const params = new HttpParams().set('newStatus', newStatus);
    return this.http
      .put<ApiResponse<BookingResponse>>(`${this.base}/${id}/status`, null, { params })
      .pipe(map(r => r.data));
  }
}
