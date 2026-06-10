import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { AssignmentService } from '../../../core/services/assignment.service';
import { TimetableService } from '../../../core/services/timetable.service';
import { LocomotiveService } from '../../../core/services/locomotive.service';
import {
  LocomotiveAssignmentResponse,
  LocomotiveResponse,
  TimetableResponse
} from '../../../core/models/asset.model';

@Component({
  selector: 'app-locomotive-assignment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './locomotive-assignment.component.html'
})
export class LocomotiveAssignmentComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly assignSvc = inject(AssignmentService);
  private readonly ttSvc = inject(TimetableService);
  private readonly locoSvc = inject(LocomotiveService);

  timetables: TimetableResponse[] = [];
  locos: LocomotiveResponse[] = [];
  saving = false;
  errorMessage = '';
  successMessage = '';
  lastResult: LocomotiveAssignmentResponse | null = null;

  form = this.fb.group({
    timetableId: [null as number | null, [Validators.required]],
    locomotiveId: [null as number | null, [Validators.required]]
  });

  ngOnInit(): void {
    this.ttSvc.list().subscribe({ next: list => this.timetables = list });
    this.locoSvc.list('AVAILABLE').subscribe({
      next: list => this.locos = list,
     //fallback to retrieve all
      error: () => this.locoSvc.list().subscribe(l => this.locos = l)
    });
  }

  inv(field: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const v = this.form.value;
    this.assignSvc.assignLocomotive({
      timetableId: v.timetableId!,
      locomotiveId: v.locomotiveId!
    }).subscribe({
      next: r => {
        this.saving = false;
        this.lastResult = r;
        this.successMessage = 'Locomotive assigned.';
        this.form.reset();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Assignment failed.';
      }
    });
  }
}
