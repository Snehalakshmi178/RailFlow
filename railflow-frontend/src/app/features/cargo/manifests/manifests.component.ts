import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';

import { ManifestService } from '../../../core/services/manifest.service';
import { AuthService } from '../../../core/services/auth.service';
import { ManifestRequest, ManifestResponse, ManifestStatus } from '../../../core/models/cargo.model';
import { TimetableService } from '../../../core/services/timetable.service';
import { TimetableResponse } from '../../../core/models/asset.model';

@Component({
  selector: 'app-manifests',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './manifests.component.html'
})
export class ManifestsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(ManifestService);
  private readonly auth = inject(AuthService);
  private timetableservice=inject(TimetableService)


  manifests: ManifestResponse[] = [];
  eligible: ManifestResponse[] = [];
  origin = '';
  destination = '';
  loading = false;
  saving = false;
  matching = false;
  errorMessage = '';
  successMessage = '';
  showForm = false;
  showEligible = false;
  timetables:TimetableResponse[]=[]

  /** Tracks which manifest row is mid-status-change (for the spinner). */
  actingOnId: number | null = null;
  

  form = this.fb.nonNullable.group({
    timetableId: [0, [Validators.required, Validators.min(1)]]
  });

  get canCreate(): boolean {
    const r = this.auth.getRole();
    return r === 'ADMIN' || r === 'DISPATCHER';
  }

  ngOnInit(): void { 
    this.reload();
    console.log("ngOnInit")
    this.timetableservice.list("PUBLISHED").subscribe({
      next:(data)=>{
        console.log(data)
        this.timetables=data

      },
      error:(err)=>{
        console.log(err)
      }
    })
   }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list().subscribe({
      next: list => { this.manifests = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load manifests.';
      }
    });
  }

  inv(field: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const body = this.form.getRawValue() as ManifestRequest;
    this.svc.create(body).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Manifest created.';
        this.showForm = false;
        this.form.reset({ timetableId: 0 });
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Create failed.';
      }
    });
  }

  lookupEligible(): void {
    if (!this.origin || !this.destination) return;
    this.matching = true;
    this.errorMessage = '';
    this.svc.getEligible(this.origin, this.destination).subscribe({
      next: list => { this.eligible = list; this.matching = false; },
      error: (err: HttpErrorResponse) => {
        this.matching = false;
        this.eligible = [];
        this.errorMessage = err.error?.message || 'No eligible manifests found.';
      }
    });
  }

  /**
   * PUT /api/manifests/{id}/status — flip a manifest's status.
   * The backend enforces the state machine (DRAFT → PUBLISHED → ARCHIVED).
   */
  updateStatus(m: ManifestResponse, next: ManifestStatus): void {
    this.actingOnId = m.id;
    this.errorMessage = '';
    this.successMessage = '';
    this.svc.updateStatus(m.id, next).subscribe({
      next: u => {
        this.actingOnId = null;
        Object.assign(m, u);                 // update the badge in place
        this.successMessage = `Manifest #${u.id} → ${u.status}.`;
      },
      error: (err: HttpErrorResponse) => {
        this.actingOnId = null;
        this.errorMessage = err.error?.message
          || (err.status === 409 ? 'Invalid transition for the current manifest status.'
              : err.status === 404 ? 'Manifest not found.'
              : 'Status update failed.');
      }
    });
  }

  statusClass(s: string): string {
    switch (s) {
      case 'DRAFT':     return 'text-bg-secondary';
      case 'PUBLISHED': return 'text-bg-success';
      case 'ARCHIVED':  return 'text-bg-dark';
      default:          return 'text-bg-light';
    }
  }
}
