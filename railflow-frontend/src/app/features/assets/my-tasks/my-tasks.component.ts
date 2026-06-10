import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import { AssignmentService } from '../../../core/services/assignment.service';
import {
  CrewAssignmentResponse,
  CrewAssignmentStatus
} from '../../../core/models/asset.model';

@Component({
  selector: 'app-my-crew-assignments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-tasks.component.html'
})
export class MyTasksComponent implements OnInit {
  private readonly svc = inject(AssignmentService);

  assignments: CrewAssignmentResponse[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';

  /** ID of the assignment currently being confirmed (spinner state). */
  confirmingId: number | null = null;

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.myAssignments().subscribe({
      next: list => { this.assignments = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message
          || 'Failed to load your assignments.';
      }
    });
  }

  pendingCount(): number {
    return this.assignments.filter(a => a.status === 'PENDING').length;
  }

  isTerminal(s: CrewAssignmentStatus): boolean {
    return s === 'COMPLETED' || s === 'CANCELED';
  }

  confirm(a: CrewAssignmentResponse): void {
    this.confirmingId = a.id;
    this.errorMessage = '';
    this.successMessage = '';
    this.svc.confirmCrew(a.id).subscribe({
      next: r => {
        this.confirmingId = null;
        Object.assign(a, r);   // update the row in place — status becomes ACKNOWLEDGED
        this.successMessage =
          `Assignment #${r.id} confirmed. Your status is now ASSIGNED.`;
      },
      error: (err: HttpErrorResponse) => {
        this.confirmingId = null;
        this.errorMessage = err.error?.message || 'Confirmation failed.';
      }
    });
  }

  statusClass(s: CrewAssignmentStatus): string {
    switch (s) {
      case 'PENDING':      return 'text-bg-warning';
      case 'ACKNOWLEDGED': return 'text-bg-success';
      case 'ON_DUTY':      return 'text-bg-primary';
      case 'COMPLETED':    return 'text-bg-secondary';
      case 'CANCELED':     return 'text-bg-danger';
    }
  }
}
