import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { PathConflictService } from '../../../core/services/path-conflict.service';
import { AuthService } from '../../../core/services/auth.service';
import { PathConflictResponse } from '../../../core/models/asset.model';

@Component({
  selector: 'app-path-conflicts',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './path-conflicts.component.html'
})
export class PathConflictsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(PathConflictService);
  private readonly auth = inject(AuthService);

  conflicts: PathConflictResponse[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  resolving: PathConflictResponse | null = null;

  form = this.fb.nonNullable.group({
    resolutionNote: ['', [Validators.required]],
    newDepartureTime: ['', [Validators.required]],
    newArrivalTime: ['', [Validators.required]]
  });

  get canResolve(): boolean {
    const r = this.auth.getRole();
    return r === 'ADMIN' || r === 'DISPATCHER';
  }

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.listUnresolved().subscribe({
      next: list => { this.conflicts = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load conflicts.';
      }
    });
  }

  beginResolve(c: PathConflictResponse): void {
    this.resolving = c;
    this.form.reset({ resolutionNote: '', newDepartureTime: '', newArrivalTime: '' });
  }

  inv(field: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  submit(): void {
    if (!this.resolving || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.svc.resolve(this.resolving.id, {
      resolutionNote: v.resolutionNote,
      newDepartureTime: this.iso(v.newDepartureTime),
      newArrivalTime: this.iso(v.newArrivalTime)
    }).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = `Conflict #${this.resolving!.id} resolved.`;
        this.resolving = null;
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Resolution failed.';
      }
    });
  }

  private iso(s: string): string {
    return s.length === 16 ? `${s}:00` : s;
  }
}
