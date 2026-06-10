import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { WagonService } from '../../../core/services/wagon.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  ASSET_OP_STATUSES,
  AssetOperationalStatus,
  WAGON_TYPES,
  WagonRequest,
  WagonResponse,
  WagonType
} from '../../../core/models/asset.model';

@Component({
  selector: 'app-wagons',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './wagons.component.html'
})
export class WagonsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly wagonService = inject(WagonService);
  private readonly auth = inject(AuthService);

  readonly types = WAGON_TYPES;
  readonly statuses = ASSET_OP_STATUSES;

  wagons: WagonResponse[] = [];
  typeFilter: WagonType | '' = '';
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

  form = this.fb.group({
    type: [null as WagonType | null, [Validators.required]],
    capacityTon: [0, [Validators.required, Validators.min(0.01)]],
    serialNumber: ['', [Validators.required]]
  });

  statusForm = this.fb.group({
    wagonId: [null as number | null, [Validators.required, Validators.min(1)]],
    status:  [null as AssetOperationalStatus | null, [Validators.required]]
  });

  /** Only ADMIN sees Register / Update Status — backend also enforces this. */
  get isAdmin(): boolean { return this.auth.getRole() === 'ADMIN'; }

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.wagonService.list(this.typeFilter, this.statusFilter).subscribe({
      next: list => { this.wagons = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load wagons.';
      }
    });
  }

  // ── Register form ────────────────────────────────────────────

  newRecord(): void {
    this.form.reset({ type: null, capacityTon: 0, serialNumber: '' });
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
    const v = this.form.value;
    const body: WagonRequest = {
      type: v.type!, capacityTon: v.capacityTon!, serialNumber: v.serialNumber!
    };
    this.wagonService.create(body).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Wagon registered.';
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
    if (this.statusForm.invalid) { this.statusForm.markAllAsTouched(); return; }
    this.updatingStatus = true;
    this.errorMessage = '';
    this.successMessage = '';
    const v = this.statusForm.value;
    this.wagonService.changeStatus(v.wagonId!, v.status!).subscribe({
      next: u => {
        this.updatingStatus = false;
        this.successMessage = `Wagon #${u.id} status → ${u.status}.`;
        this.statusForm.reset({ wagonId: null, status: null });
        this.showStatusForm = false;
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.updatingStatus = false;
        this.errorMessage = err.error?.message
          || (err.status === 403 ? 'Backend rejected the request (403). Check @PreAuthorize on PUT /api/wagons/{id}/status.'
              : err.status === 404 ? 'No wagon found with that ID.'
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
