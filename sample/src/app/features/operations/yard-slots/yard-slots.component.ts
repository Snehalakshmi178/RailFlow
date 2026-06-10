import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';

import { YardSlotService } from '../../../core/services/yard-slot.service';
import { YardService } from '../../../core/services/yard.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  YardResponse,
  YardSlotRequest,
  YardSlotResponse,
  YardSlotStatus
} from '../../../core/models/operations.model';

@Component({
  selector: 'app-yard-slots',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './yard-slots.component.html'
})
export class YardSlotsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly slotSvc = inject(YardSlotService);
  private readonly yardSvc = inject(YardService);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  yards: YardResponse[] = [];
  slots: YardSlotResponse[] = [];
  yardFilter: number | null = null;

  loading = false;
  saving = false;
  showForm = false;
  errorMessage = '';
  successMessage = '';

  form = this.fb.group({
    yardId: [null as number | null, [Validators.required]],
    trackNumber: ['', [Validators.required]],
    position: [1, [Validators.required, Validators.min(1)]]
  });

  get canCreate(): boolean {
    const r = this.auth.getRole();
    return r === 'ADMIN' || r === 'YARD_MANAGER';
  }

  ngOnInit(): void {
    this.yardSvc.list().subscribe({ next: list => this.yards = list });
    const q = this.route.snapshot.queryParamMap.get('yardId');
    if (q) this.yardFilter = Number(q);
    this.reload();
  }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    const obs = this.yardFilter
      ? this.slotSvc.getByYard(this.yardFilter)
      : this.slotSvc.getSlotMap();
    obs.subscribe({
      next: list => { this.slots = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load slots.';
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
    const v = this.form.value;
    const body: YardSlotRequest = {
      yardId: v.yardId!, trackNumber: v.trackNumber!, position: v.position!
    };
    this.slotSvc.configure(body).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Slot configured.';
        this.showForm = false;
        this.form.reset({ yardId: null, trackNumber: '', position: 1 });
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Configuration failed.';
      }
    });
  }

  statusClass(s: YardSlotStatus): string {
    switch (s) {
      case 'AVAILABLE':   return 'text-bg-success';
      case 'OCCUPIED':    return 'text-bg-info';
      case 'RESERVED':    return 'text-bg-warning';
      case 'MAINTENANCE': return 'text-bg-danger';
    }
  }
}
