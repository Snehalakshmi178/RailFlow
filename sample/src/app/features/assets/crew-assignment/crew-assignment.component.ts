import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { AssignmentService } from '../../../core/services/assignment.service';
import { TimetableService } from '../../../core/services/timetable.service';
import {
  CrewAssignmentResponse,
  CrewUserResponse,
  TimetableResponse
} from '../../../core/models/asset.model';

@Component({
  selector: 'app-crew-assignment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './crew-assignment.component.html'
})
export class CrewAssignmentComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(AssignmentService);
  private readonly ttSvc = inject(TimetableService);

  crew: CrewUserResponse[] = [];
  publishedTimetables: TimetableResponse[] = [];

  crewLoading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  lastResult: CrewAssignmentResponse | null = null;

  /** Which crew row currently has its inline form open. */
  assignFormFor: number | null = null;

  form = this.fb.group({
    timetableId: [null as number | null, [Validators.required]]
  });

  ngOnInit(): void {
    this.loadAll();
  }

  /** Refresh both lists. */
  loadAll(): void {
    this.loadCrew();
    this.loadPublishedTimetables();
  }

  loadCrew(): void {
    this.crewLoading = true;
    this.errorMessage = '';
    this.svc.availableCrew().subscribe({
      next: list => { this.crew = list; this.crewLoading = false; },
      error: (err: HttpErrorResponse) => {
        this.crewLoading = false;
        this.errorMessage = err.error?.message || 'Failed to load crew.';
      }
    });
  }

  /**
   * Only PUBLISHED timetables — the only state a crew member can meaningfully
   * be assigned to (DRAFT isn't running yet; IN_DEPARTED is already moving;
   * COMPLETED / CANCELLED are terminal).
   */
  loadPublishedTimetables(): void {
    this.ttSvc.list('PUBLISHED').subscribe({
      next: list => this.publishedTimetables = list,
      error: () => this.publishedTimetables = []
    });
  }

  // ── Per-row assignment form ──────────────────────────────────

  toggleAssignForm(u: CrewUserResponse): void {
    if (this.assignFormFor === u.id) {
      this.assignFormFor = null;
      return;
    }
    this.assignFormFor = u.id;
    this.form.reset({ timetableId: null });
    this.errorMessage = '';
  }

  inv(field: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  submit(u: CrewUserResponse): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const role = u.role as 'LOCOMOTIVE_ENGINEER' | 'MAINTENANCE_CREW' | 'YARD_MANAGER';

    this.svc.assignCrew({
      timetableId: this.form.value.timetableId!,
      userId: u.id,
      crewRole: role
    }).subscribe({
      next: r => {
        this.saving = false;
        this.lastResult = r;
        this.successMessage =
          `Crew ${u.name} assigned to timetable #${r.timetableId}. ` +
          `User status is expected to flip to ASSIGNED.`;
        this.assignFormFor = null;

        // Remove this crew from the local list — they're no longer available
        // (the backend should also be filtering them out on the next refresh).
        this.crew = this.crew.filter(c => c.id !== u.id);
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Assignment failed.';
      }
    });
  }
}
