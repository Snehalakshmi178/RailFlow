import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';

import { YardService } from '../../../core/services/yard.service';
import { AuthService } from '../../../core/services/auth.service';
import { YardRequest, YardResponse } from '../../../core/models/operations.model';

@Component({
  selector: 'app-yards',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './yards.component.html'
})
export class YardsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(YardService);
  private readonly auth = inject(AuthService);

  yards: YardResponse[] = [];
  loading = false;
  saving = false;
  showForm = false;
  errorMessage = '';
  successMessage = '';

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    location: ['', [Validators.required]],
    totalSlots: [1, [Validators.required, Validators.min(1)]]
  });

  get canCreate(): boolean {
    const r = this.auth.getRole();
    return r === 'ADMIN' || r === 'YARD_MANAGER';
  }

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list().subscribe({
      next: list => { this.yards = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load yards.';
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
    const body = this.form.getRawValue() as YardRequest;
    this.svc.create(body).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Yard created.';
        this.showForm = false;
        this.form.reset({ name: '', location: '', totalSlots: 1 });
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Create failed.';
      }
    });
  }
}
