import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { TaskService } from '../../../core/services/task.service';
import { PathConflictService } from '../../../core/services/path-conflict.service';
import { AssignmentService } from '../../../core/services/assignment.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  NOTIFICATION_ENTITY_TYPES,
  NotificationEntityType,
  TASK_STATUSES,
  TaskCreateRequest,
  TaskResponse,
  TaskStatus
} from '../../../core/models/operations.model';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './tasks.component.html'
})
export class TasksComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(TaskService);
  private readonly conflictSvc = inject(PathConflictService);
  private readonly assignSvc = inject(AssignmentService);
  private readonly auth = inject(AuthService);

  readonly entityTypes = NOTIFICATION_ENTITY_TYPES;
  /** Statuses except COMPLETED — those go through Resolve/Maintenance flows. */
  readonly nonCompletedStatuses: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'OVERDUE'];

  items: TaskResponse[] = [];
  view: 'mine' | 'all' = 'mine';
  showCompleted = false;

  loading = false;
  saving = false;
  showForm = false;
  errorMessage = '';
  successMessage = '';

  /** Track which task's resolve form is open. */
  resolveFormFor: number | null = null;
  resolving = false;

  /** Track which crew-confirmation task is currently being confirmed. */
  confirmingId: number | null = null;

  form = this.fb.group({
    assignedTo:        [null as number | null, [Validators.required, Validators.min(1)]],
    description:       ['', [Validators.required]],
    relatedEntityType: [null as NotificationEntityType | null, [Validators.required]],
    relatedEntityId:   [null as number | null, [Validators.required, Validators.min(1)]],
    dueDate:           ['', [Validators.required]]
  });

  resolveForm = this.fb.nonNullable.group({
    resolutionNote:   ['', [Validators.required]],
    newDepartureTime: ['', [Validators.required]],
    newArrivalTime:   ['', [Validators.required]]
  });

  get isAdmin(): boolean { return this.auth.getRole() === 'ADMIN'; }

  ngOnInit(): void { this.reload(); }

  setView(v: 'mine' | 'all'): void { this.view = v; this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    const obs = (this.isAdmin && this.view === 'all')
      ? this.svc.getAll()
      : this.svc.getMine();
    obs.subscribe({
      next: list => { this.items = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load tasks.';
      }
    });
  }

  /** Filtered list shown to the user — hides COMPLETED unless the toggle is on. */
  visibleTasks(): TaskResponse[] {
    return this.showCompleted
      ? this.items
      : this.items.filter(t => t.status !== 'COMPLETED');
  }

  /**
   * A "path-conflict task" is one whose related entity is the conflict.
   * Backend currently uses TIMETABLE (or CONFLICT once added) as the type
   * when creating these auto-tasks from PathConflictServiceImpl.detect().
   */
  isConflictTask(t: TaskResponse): boolean {
    if (t.relatedEntityType === 'CONFLICT') return true;
    if (t.relatedEntityType === 'TIMETABLE'
        && /conflict/i.test(t.description)) {
      return true;
    }
    return false;
  }

  /**
   * A "crew confirmation task" is auto-created by asset-service when a
   * dispatcher assigns a crew member. The crew member confirms it from here.
   */
  isCrewConfirmationTask(t: TaskResponse): boolean {
    return t.relatedEntityType === 'CREW_ASSIGNMENT';
  }

  /**
   * Crew member clicks Confirm on their task.
   * Backend PUT /api/crew-assignments/{id}/confirm:
   *   - marks the CrewAssignment ACKNOWLEDGED
   *   - flips user.status → ASSIGNED
   *   - closes this very task (auto-completion hook)
   */
  confirmCrew(t: TaskResponse): void {
    this.confirmingId = t.id;
    this.errorMessage = '';
    this.successMessage = '';
    this.assignSvc.confirmCrew(t.relatedEntityId).subscribe({
      next: r => {
        this.confirmingId = null;
        this.successMessage =
          `Assignment #${r.id} confirmed. Your status is now ASSIGNED.`;
        // Refresh — the backend auto-closes this task, so it'll drop out
        // of the visible list (unless "Show completed" is on).
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.confirmingId = null;
        this.errorMessage = err.error?.message || 'Confirmation failed.';
      }
    });
  }

  // ── Create task ──────────────────────────────────────────────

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
    const body: TaskCreateRequest = {
      assignedTo: v.assignedTo!,
      description: v.description!,
      relatedEntityType: v.relatedEntityType!,
      relatedEntityId: v.relatedEntityId!,
      dueDate: v.dueDate!.length === 16 ? `${v.dueDate}:00` : v.dueDate!
    };
    this.svc.create(body).subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = 'Task created.';
        this.showForm = false;
        this.form.reset({
          assignedTo: null, description: '', relatedEntityType: null,
          relatedEntityId: null, dueDate: ''
        });
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Create failed.';
      }
    });
  }

  // ── Per-row generic status update ────────────────────────────

  changeStatus(t: TaskResponse, status: TaskStatus): void {
    if (status === t.status) return;
    this.svc.updateStatus(t.id, { status }).subscribe({
      next: u => {
        Object.assign(t, u);
        this.successMessage = `Task #${u.id} → ${u.status}.`;
      },
      error: (err: HttpErrorResponse) =>
        this.errorMessage = err.error?.message || 'Status change failed.'
    });
  }

  // ── Resolve path-conflict task (inline form) ─────────────────

  toggleResolveForm(t: TaskResponse): void {
    if (this.resolveFormFor === t.id) {
      this.resolveFormFor = null;
      return;
    }
    this.resolveFormFor = t.id;
    this.resolveForm.reset({
      resolutionNote: '',
      newDepartureTime: '',
      newArrivalTime: ''
    });
  }

  invResolve(field: keyof typeof this.resolveForm.controls): boolean {
    const c = this.resolveForm.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  submitResolve(t: TaskResponse): void {
    if (this.resolveForm.invalid) {
      this.resolveForm.markAllAsTouched();
      return;
    }
    this.resolving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const v = this.resolveForm.getRawValue();
    this.conflictSvc.resolve(t.relatedEntityId, {
      resolutionNote: v.resolutionNote,
      newDepartureTime: this.iso(v.newDepartureTime),
      newArrivalTime: this.iso(v.newArrivalTime)
    }).subscribe({
      next: () => {
        this.resolving = false;
        this.resolveFormFor = null;
        this.successMessage =
          `Conflict #${t.relatedEntityId} resolved. Task auto-completed by backend.`;
        // Refresh — backend will have marked the task COMPLETED via its
        // auto-completion hook, so it'll drop out of the list (unless
        // "Show completed" is on).
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.resolving = false;
        this.errorMessage = err.error?.message
          || 'Resolution failed. The conflict may already be resolved.';
      }
    });
  }

  private iso(s: string): string {
    return s.length === 16 ? `${s}:00` : s;
  }

  statusClass(s: TaskStatus): string {
    switch (s) {
      case 'PENDING':     return 'text-bg-secondary';
      case 'IN_PROGRESS': return 'text-bg-info';
      case 'COMPLETED':   return 'text-bg-success';
      case 'OVERDUE':     return 'text-bg-danger';
    }
  }
}
