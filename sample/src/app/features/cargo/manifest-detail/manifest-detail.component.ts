import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { ManifestService } from '../../../core/services/manifest.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  ManifestBookingResponse,
  ManifestResponse
} from '../../../core/models/cargo.model';

@Component({
  selector: 'app-manifest-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './manifest-detail.component.html'
})
export class ManifestDetailComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(ManifestService);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  manifest: ManifestResponse | null = null;
  bookings: ManifestBookingResponse[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  form = this.fb.nonNullable.group({
    bookingId: [0, [Validators.required, Validators.min(1)]]
  });

  get canAddBooking(): boolean {
    const r = this.auth.getRole();
    return r === 'ADMIN' || r === 'DISPATCHER';
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.load(id);
  }

  private load(id: number): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.getById(id).subscribe({
      next: m => {
        this.manifest = m;
        this.loadBookings(id);
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Manifest not found.';
      }
    });
  }

  private loadBookings(id: number): void {
    this.svc.getBookings(id).subscribe({
      next: list => { this.bookings = list; this.loading = false; },
      error: () => { this.loading = false; }   // permission-gated for some roles
    });
  }

  inv(field: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  addBooking(): void {
    if (!this.manifest || this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const v = this.form.value;
    this.svc.addBooking(this.manifest.id, {
      bookingId: v.bookingId!,
      manifestId: this.manifest.id
    }).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Booking added to manifest.';
        this.form.reset({ bookingId: 0 });
        if (this.manifest) this.loadBookings(this.manifest.id);
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Failed to add booking.';
      }
    });
  }
}
