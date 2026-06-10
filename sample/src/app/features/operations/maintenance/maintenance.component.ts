import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { MaintenanceService } from '../../../core/services/maintenance.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  ASSET_TYPES,
  AssetType,
  MAINTENANCE_PRIORITIES,
  MAINTENANCE_STATUSES,
  MaintenancePriority,
  MaintenanceRequest,
  MaintenanceResponse,
  MaintenanceStatus
} from '../../../core/models/operations.model';

/** What the crew is reporting as the result of their work attempt. */
type Outcome = 'PASS' | 'FAIL' | 'CANCEL';

@Component({
  selector: 'app-maintenance',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './maintenance.component.html'
})
export class MaintenanceComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(MaintenanceService);
  private readonly auth = inject(AuthService);

  readonly assetTypes = ASSET_TYPES;
  readonly priorities = MAINTENANCE_PRIORITIES;
  readonly statuses = MAINTENANCE_STATUSES;

  items: MaintenanceResponse[] = [];
  statusFilter: MaintenanceStatus | '' = '';
  timetableFilter: number | null = null;

  loading = false;
  saving = false;
  showForm = false;
  errorMessage = '';
  successMessage = '';

  // Inline outcome form
  outcomeFormFor: number | null = null;
  submitting = false;

  form = this.fb.group({
    assetType:     [null as AssetType | null, [Validators.required]],
    assetId:       [null as number | null, [Validators.required, Validators.min(1)]],
    description:   ['', [Validators.required]],
    priority:      [null as MaintenancePriority | null, [Validators.required]],
    timetableId:   [null as number | null],
    scheduledDate: [null as string | null],
    notes:         ['']
  });

  outcomeForm = this.fb.group({
    outcome: [null as Outcome | null, [Validators.required]],
    notes:   ['']
  });

  get canCreate(): boolean {
    const r = this.auth.getRole();
    return r === 'ADMIN' || r === 'MAINTENANCE_CREW' || r === 'LOCOMOTIVE_ENGINEER';
  }
  get canEditStatus(): boolean { return this.canCreate; }

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list(this.statusFilter, this.timetableFilter).subscribe({
      next: list => { this.items = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load maintenance records.';
      }
    });
  }

  isTerminal(s: MaintenanceStatus): boolean {
    return s === 'COMPLETED' || s === 'CANCELLED';
  }

  // ── Create ───────────────────────────────────────────────────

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
    const body: MaintenanceRequest = {
      assetType: v.assetType!,
      assetId: v.assetId!,
      description: v.description!,
      priority: v.priority!,
      timetableId: v.timetableId ?? null,
      assignedTo: this.auth.currentUser()?.name ?? null,
      scheduledDate: v.scheduledDate ?? null,
      notes: v.notes || ''
    };
    this.svc.create(body).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Maintenance record created.';
        this.showForm = false;
        this.form.reset({
          assetType: null, assetId: null, description: '', priority: null,
          timetableId: null, scheduledDate: null, notes: ''
        });
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Create failed.';
      }
    });
  }

  // ── Outcome reporting (PASS / FAIL / CANCEL) ─────────────────

  toggleOutcomeForm(m: MaintenanceResponse): void {
    if (this.outcomeFormFor === m.id) {
      this.outcomeFormFor = null;
      return;
    }
    this.outcomeFormFor = m.id;
    this.outcomeForm.reset({ outcome: null, notes: '' });
  }

  invOutcome(field: keyof typeof this.outcomeForm.controls): boolean {
    const c = this.outcomeForm.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  /**
   * Translates the user-facing outcome into a backend MaintenanceStatus
   * and a prefixed note line. The backend appends the note to the existing
   * notes (so the full attempt history is preserved).
   */
  submitOutcome(m: MaintenanceResponse): void {
    if (this.outcomeForm.invalid) {
      this.outcomeForm.markAllAsTouched();
      return;
    }
    const outcome = this.outcomeForm.value.outcome!;
    const userNotes = (this.outcomeForm.value.notes || '').trim();

    // Map outcome → (status, note-prefix)
    let status: MaintenanceStatus;
    let prefix: string;
    switch (outcome) {
      case 'PASS':   status = 'COMPLETED';   prefix = 'PASS';   break;
      case 'FAIL':   status = 'IN_PROGRESS'; prefix = 'FAIL';   break;
      case 'CANCEL': status = 'CANCELLED';   prefix = 'CANCEL'; break;
    }

    const noteLine = userNotes ? `${prefix}: ${userNotes}` : prefix;

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.svc.changeStatus(m.id, { status, notes: noteLine }).subscribe({
      next: u => {
        this.submitting = false;
        Object.assign(m, u);
        this.outcomeFormFor = null;
        this.successMessage = this.outcomeMessage(outcome, u);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting = false;
        this.errorMessage = err.error?.message || 'Submit failed.';
      }
    });
  }

  private outcomeMessage(outcome: Outcome, u: MaintenanceResponse): string {
    switch (outcome) {
      case 'PASS':
        return `PASS recorded. Maintenance #${u.id} COMPLETED. ` +
               `Asset ${u.assetType} #${u.assetId} → AVAILABLE. ` +
               `A PASS inspection record was added to the audit trail.`;
      case 'FAIL':
        return `FAIL noted on maintenance #${u.id}. Asset stays UNDER_MAINTENANCE.`;
      case 'CANCEL':
        return `Maintenance #${u.id} CANCELLED. Asset returned to AVAILABLE.`;
    }
  }

  statusClass(s: MaintenanceStatus): string {
    switch (s) {
      case 'OPEN':         return 'text-bg-warning';
      case 'ASSIGNED':     return 'text-bg-info';
      case 'IN_PROGRESS':  return 'text-bg-primary';
      case 'COMPLETED':    return 'text-bg-success';
      case 'CANCELLED':    return 'text-bg-secondary';
    }
  }

  priorityClass(p: MaintenancePriority): string {
    switch (p) {
      case 'LOW':      return 'text-bg-secondary';
      case 'MEDIUM':   return 'text-bg-info';
      case 'HIGH':     return 'text-bg-warning';
      case 'CRITICAL': return 'text-bg-danger';
    }
  }
}
