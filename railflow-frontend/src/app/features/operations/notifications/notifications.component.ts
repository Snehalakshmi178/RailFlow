import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { NotificationService } from '../../../core/services/notification.service';
import { AuthService } from '../../../core/services/auth.service';
import { ALL_ROLES } from '../../../core/models/user.model';
import {
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_ENTITY_TYPES,
  NOTIFICATION_STATUSES,
  NotificationCategory,
  NotificationCreateRequest,
  NotificationEntityType,
  NotificationResponse,
  NotificationStatus
} from '../../../core/models/operations.model';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './notifications.component.html'
})
export class NotificationsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(NotificationService);
  private readonly auth = inject(AuthService);

  readonly statuses = NOTIFICATION_STATUSES;
  readonly categories = NOTIFICATION_CATEGORIES;
  readonly entityTypes = NOTIFICATION_ENTITY_TYPES;
  readonly roles = ALL_ROLES;

  items: NotificationResponse[] = [];
  view: 'mine' | 'all' = 'mine';
  statusFilter: NotificationStatus | '' = '';
  categoryFilter: NotificationCategory | '' = '';

  loading = false;
  saving = false;
  showForm = false;
  errorMessage = '';
  successMessage = '';

  form = this.fb.group({
    userId:     [null as number | null, [Validators.required, Validators.min(1)]],
    role:       [null as string | null, [Validators.required]],
    message:    ['', [Validators.required]],
    entityId:   [null as number | null, [Validators.required, Validators.min(1)]],
    entityType: [null as NotificationEntityType | null, [Validators.required]],
    category:   [null as NotificationCategory | null, [Validators.required]]
  });

  get isAdmin(): boolean { return this.auth.getRole() === 'ADMIN'; }

  ngOnInit(): void { this.reload(); }

  setView(v: 'mine' | 'all'): void { this.view = v; this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    const obs = (this.isAdmin && this.view === 'all')
      ? this.svc.getAll(this.statusFilter, this.categoryFilter)
      : this.svc.getMine(this.statusFilter, this.categoryFilter);
    obs.subscribe({
      next: list => { this.items = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load notifications.';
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
    const body: NotificationCreateRequest = {
      userId: v.userId!,
      role: v.role!,
      message: v.message!,
      entityId: v.entityId!,
      entityType: v.entityType!,
      category: v.category!
    };
    this.svc.create(body).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Notification sent.';
        this.showForm = false;
        this.form.reset({
          userId: null, role: null, message: '',
          entityId: null, entityType: null, category: null
        });
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Send failed.';
      }
    });
  }

  setStatus(n: NotificationResponse, status: NotificationStatus): void {
    this.svc.updateStatus(n.id, { status }).subscribe({
      next: u => {
        Object.assign(n, u);
        this.successMessage = `Notification #${u.id} → ${u.status}.`;
      },
      error: (err: HttpErrorResponse) =>
        this.errorMessage = err.error?.message || 'Status change failed.'
    });
  }
}
