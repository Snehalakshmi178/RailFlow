import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { TrainService } from '../../../core/services/train.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  TRAIN_STATUSES,
  TrainRequest,
  TrainResponse,
  TrainStatus
} from '../../../core/models/asset.model';

@Component({
  selector: 'app-trains',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './trains.component.html'
})
export class TrainsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly trainService = inject(TrainService);
  private readonly auth = inject(AuthService);

  readonly statuses = TRAIN_STATUSES;

  trains: TrainResponse[] = [];
  statusFilter: TrainStatus | '' = '';
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';

  showForm = false;
  editingId: number | null = null;

  form = this.fb.nonNullable.group({
    number: ['', [Validators.required]],
    operator: ['', [Validators.required]],
    origin: ['', [Validators.required]],
    destination: ['', [Validators.required]]
  });

  /** Only ADMIN can create/edit/change status. DISPATCHER is read-only. */
  get canCreate(): boolean { return this.auth.getRole() === 'ADMIN'; }

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.trainService.list(this.statusFilter).subscribe({
      next: list => { this.trains = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load trains.';
      }
    });
  }

  newRecord(): void {
    this.editingId = null;
    this.form.reset({ number: '', operator: '', origin: '', destination: '' });
    this.showForm = true;
  }

  edit(t: TrainResponse): void {
    this.editingId = t.id;
    this.form.setValue({
      number: t.number, operator: t.operator,
      origin: t.origin, destination: t.destination
    });
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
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
    const body = this.form.getRawValue() as TrainRequest;
    const op$ = this.editingId
      ? this.trainService.update(this.editingId, body)
      : this.trainService.create(body);
    op$.subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = this.editingId ? 'Train updated.' : 'Train registered.';
        this.closeForm();
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Save failed.';
      }
    });
  }

  changeStatus(t: TrainResponse, status: TrainStatus): void {
    if (status === t.status) return;
    this.trainService.changeStatus(t.id, status).subscribe({
      next: u => {
        this.successMessage = `Train #${u.id} marked ${u.status}.`;
        Object.assign(t, u);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = err.error?.message || 'Status change failed.';
      }
    });
  }
}
