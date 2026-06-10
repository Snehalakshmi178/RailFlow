import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { LocomotiveService } from '../../../core/services/locomotive.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  ASSET_OP_STATUSES,
  AssetOperationalStatus,
  LocomotiveRequest,
  LocomotiveResponse
} from '../../../core/models/asset.model';

@Component({
  selector: 'app-locomotives',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './locomotives.component.html'
})
export class LocomotivesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly locoService = inject(LocomotiveService);
  private readonly auth = inject(AuthService);

  readonly statuses = ASSET_OP_STATUSES;

  locos: LocomotiveResponse[] = [];
  statusFilter: AssetOperationalStatus | '' = '';
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  // Register form state
  showForm = false;

  // Top-level status update form state
  showStatusForm = false;
  updatingStatus = false;

  form = this.fb.nonNullable.group({
    model: ['', [Validators.required]],
    capacityTon: [0, [Validators.required, Validators.min(0.01)]],
    serialNumber: ['', [Validators.required]]
  });

  statusForm = this.fb.group({
    locoId: [null as number | null, [Validators.required, Validators.min(1)]],
    status: [null as AssetOperationalStatus | null, [Validators.required]]
  });

  /** Only ADMIN sees Register / Update Status — backend also enforces this. */
  get isAdmin(): boolean { return this.auth.getRole() === 'ADMIN'; }

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.locoService.list(this.statusFilter).subscribe({
      next: list => { this.locos = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load locomotives.';
      }
    });
  }

  // ── Register form ────────────────────────────────────────────

  newRecord(): void {
    this.form.reset({ model: '', capacityTon: 0, serialNumber: '' });
    this.showForm = true;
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
    const body = this.form.getRawValue() as LocomotiveRequest;//type-assertion
    this.locoService.create(body).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Locomotive registered.';
        this.showForm = false;
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Save failed.';
      }
    });
  }

  // ── Top-level Update Status form ─────────────────────────────

  invStatus(field: keyof typeof this.statusForm.controls): boolean {
    const c = this.statusForm.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  submitStatus(): void {
    if (this.statusForm.invalid) { 
      this.statusForm.markAllAsTouched();
       return; 
    }
    this.updatingStatus = true;
    this.errorMessage = '';
    this.successMessage = '';
    const v = this.statusForm.value;
    this.locoService.changeStatus(v.locoId!, v.status!).subscribe({
      next: u => {
        this.updatingStatus = false;
        this.successMessage = `Locomotive #${u.id} status → ${u.status}.`;
        this.statusForm.reset({ locoId: null, status: null });
        this.showStatusForm = false;
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.updatingStatus = false;
        this.errorMessage = err.error?.message
          || (err.status === 403 ? 'Backend rejected the request (403). Check @PreAuthorize on PUT /api/locomotive/{id}/status.'
              : err.status === 404 ? 'No locomotive found with that ID.'
              : 'Status update failed.');
      }
    });
  }

  statusClass(s: AssetOperationalStatus): string {
    switch (s) {
      case 'AVAILABLE':
      case 'SERVICEABLE': return 'text-bg-success';
      case 'ASSIGNED':
      case 'IN_TRANSIT':  return 'text-bg-info';
      case 'UNDER_MAINTENANCE': return 'text-bg-warning';
      case 'DECOMMISSIONED':    return 'text-bg-danger';
    }
  }
}
