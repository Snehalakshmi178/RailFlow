import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';

import { TimetableService } from '../../../core/services/timetable.service';
import { TrainService } from '../../../core/services/train.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  TIMETABLE_STATUSES,
  TimetableRequest,
  TimetableResponse,
  TimetableStatus,
  TimetableUpdateRequest,
  TrainResponse
} from '../../../core/models/asset.model';

/** Only manual transitions exposed to the user. */
type ManualStatus = 'PUBLISHED' | 'CANCELLED';

@Component({
  selector: 'app-timetables',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './timetables.component.html'
})
export class TimetablesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(TimetableService);
  private readonly auth = inject(AuthService);
  private readonly trainService = inject(TrainService);

  readonly statuses = TIMETABLE_STATUSES;
  // read only prevents re-assignment,prevents accidental re-assignment of different objects to same object already created
  timetables: TimetableResponse[] = [];
  trains: TrainResponse[] = [];
  statusFilter: TimetableStatus | '' = '';

  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  // Create / edit form
  showForm = false;
  editingId: number | null = null;

  // Top-level status form
  showStatusForm = false;
  updatingStatus = false;


  //every control value is T | null normally. .reset() sets the control to null.
  /* with nonNullable,form group is created as non nullable of type number | 
  string. so .reset() resets
  to default value */

  form = this.fb.nonNullable.group({
    trainId: [0, [Validators.required, Validators.min(1)]],
    departureTime: ['', [Validators.required]],
    arrivalTime: ['', [Validators.required]],
    pathCode: ['', [Validators.required]]
  });
  // null as number | null means the initial value is of null
  statusForm = this.fb.group({
    timetableId: [null as number | null, [Validators.required, Validators.min(1)]],
    status:      [null as ManualStatus | null, [Validators.required]]
  });

  get canEdit(): boolean {
    const r = this.auth.getRole();
    return r === 'ADMIN' || r === 'DISPATCHER';
  }

  /** Times / path code can only be edited while the timetable hasn't moved past DRAFT/ON_HOLD. */
  // only when the real time timetable data is DRAFT / ON_HOLD isEditable() becomes true
  isEditable(s: TimetableStatus | string): boolean {
    return s === 'DRAFT' || s === 'ON_HOLD';
  }
  // loads the train data
  ngOnInit(): void {
    this.reload();
    this.trainService.list().subscribe({
      next: data => this.trains = data,
      error: err => console.error('Failed to load trains', err)
    });
  }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list(this.statusFilter).subscribe({
      next: list => { 
        this.timetables = list; 
        this.loading = false; 
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load timetables.';
      }
    });
  }

  // ── Create / Edit form ────────────────────────────────────────

  newRecord(): void {
    this.editingId = null; // marks this as create rather than edit
    this.form.reset({ trainId: 0, departureTime: '', arrivalTime: '', pathCode: '' });
    this.showForm = true; // shows the create/edit panel of html
  }

  edit(t: TimetableResponse): void {
    this.editingId = t.id;
    this.form.setValue({
      trainId: t.trainId,
      departureTime: t.departureTime?.substring(0, 16),
      // removes the extra :00 as datetime-local could hold only 16 characters format
      arrivalTime: t.arrivalTime?.substring(0, 16),
      pathCode: t.pathCode
    });
    this.showForm = true;
  }

  closeForm(): void { this.showForm = false; this.editingId = null; }

  inv(field: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const v = this.form.getRawValue();
    if (this.editingId) {
      const body: TimetableUpdateRequest = {
        departureTime: this.iso(v.departureTime), 
        // converting 16 digit datetime-local to java LocalDateTime ,appends :00 
        arrivalTime: this.iso(v.arrivalTime),
        pathCode: v.pathCode
      };
      this.svc.update(this.editingId, body).subscribe({
        next: () => this.afterSave('Timetable updated.'),
        error: (err: HttpErrorResponse) => this.afterError(err, 'Update failed.')
      });
    } else {
      const body: TimetableRequest = {
        trainId: v.trainId,
        departureTime: this.iso(v.departureTime),
        arrivalTime: this.iso(v.arrivalTime),
        pathCode: v.pathCode
      };
      this.svc.create(body).subscribe({
        next: () => this.afterSave('Timetable created.'),
        error: (err: HttpErrorResponse) => this.afterError(err, 'Create failed.')
      });
    }
  }

  // ── Top-level status update (PUBLISHED / CANCELLED) ──────────

  invStatus(field: keyof typeof this.statusForm.controls): boolean {
    const c = this.statusForm.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }
  /* directly access control fields might cause errors if the field doesn't available in the group
  so keyof typef ensures that the passed argument is valid */
  // getting field and checks it control validation
  // example timetableId is passed over inv method

  submitStatus(): void {
    if (this.statusForm.invalid) {
      this.statusForm.markAllAsTouched();
      return;
    }
    this.updatingStatus = true;
    this.errorMessage = '';
    this.successMessage = '';
    const v = this.statusForm.value;
    /* v=
       timetableId:42
       status: PUBLISHED
       */

    // Cast to TimetableStatus — backend accepts the full enum but we only
    // ever send PUBLISHED or CANCELLED from this UI.
    //asserthing that timetableId is not null ,since we already validated in the if method itself
    /* v.status if of manualStatus,here we're type asserting to TimetableStatus as
      updateStatus method can take a instance of it */
    this.svc.updateStatus(v.timetableId!, v.status as TimetableStatus).subscribe({
      next: u => {
        this.updatingStatus = false;
        this.successMessage = `Timetable #${u.id} status → ${u.status}.`;
        this.statusForm.reset({ timetableId: null, status: null });
        this.showStatusForm = false;
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.updatingStatus = false;
        this.errorMessage = err.error?.message 
        // printing the message from HttpErrorResponse
          || (err.status === 409
              ? 'Invalid transition for the current timetable status.'
              : err.status === 404
                ? 'No timetable found with that ID.'
                : err.status === 403
                  ? 'Backend rejected the request (403).'
                  : 'Status update failed.');
      }
    });
  }

  // ── Helpers ──────────────────────────────────────────────────

  private afterSave(msg: string): void {
    this.saving = false;
    this.successMessage = msg;
    this.closeForm();
    this.reload();
  }

  private afterError(err: HttpErrorResponse, fallback: string): void {
    this.saving = false;
    this.errorMessage = err.error?.message || fallback;
  }

  /** Convert "2026-06-01T08:30" → "2026-06-01T08:30:00" (Java LocalDateTime). */
  private iso(s: string): string {
    return s.length === 16 ? `${s}:00` : s;
  }

  statusClass(s: string): string {
    switch (s) {
      case 'DRAFT':       return 'text-bg-secondary';
      case 'ON_HOLD':     return 'text-bg-warning';
      case 'PUBLISHED':   return 'text-bg-success';
      case 'IN_DEPARTED': return 'text-bg-info';
      case 'COMPLETED':   return 'text-bg-primary';
      case 'CANCELLED':   return 'text-bg-danger';
      default:            return 'text-bg-light';
    }
  }
}
