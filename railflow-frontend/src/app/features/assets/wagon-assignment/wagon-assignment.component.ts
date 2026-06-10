import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { AssignmentService } from '../../../core/services/assignment.service';
import { ManifestService } from '../../../core/services/manifest.service';
import {
  WagonAssignmentResponse,
  WagonAvailableResponse
} from '../../../core/models/asset.model';
import {
  ManifestBookingResponse,
  ManifestResponse
} from '../../../core/models/cargo.model';

@Component({
  selector: 'app-wagon-assignment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './wagon-assignment.component.html'
})
export class WagonAssignmentComponent implements OnInit {
  private readonly assignSvc = inject(AssignmentService);
  private readonly manifestSvc = inject(ManifestService);

  manifests: ManifestResponse[] = [];
  selectedManifestId: number | null = null;
  selectedTimetableId: number | null = null;

  manifestBookings: ManifestBookingResponse[] = [];
  bookingsLoading = false;

  expandedBookingId: number | null = null;
  matchingWagons: WagonAvailableResponse[] = [];
  findingFor: number | null = null; // to prevent nultiple API calls 
  // once the Find Wagon is clicked and to show loading,Used in disabled
  assigningWagonId: number | null = null;

  errorMessage = '';
  successMessage = '';
  lastResult: WagonAssignmentResponse | null = null;

  ngOnInit(): void { this.loadManifests(); }

  loadManifests(): void {
    this.errorMessage = '';
    this.manifestSvc.list().subscribe({
      next: list => this.manifests = list,
      error: (err: HttpErrorResponse) =>
        this.errorMessage = err.error?.message || 'Failed to load manifests.'
    });
  }

  onManifestPicked(): void {
    this.manifestBookings = [];
    this.expandedBookingId = null;
    this.matchingWagons = [];
    this.selectedTimetableId =
    this.manifests.find(m => m.id === this.selectedManifestId)?.timetableId ?? null;
    this.loadBookings();
  }

  loadBookings(): void {
    if (!this.selectedManifestId) return;
    this.bookingsLoading = true;
    this.errorMessage = '';
    this.manifestSvc.getBookings(this.selectedManifestId).subscribe({
      next: list => { this.manifestBookings = list; this.bookingsLoading = false; },
      error: (err: HttpErrorResponse) => {
        this.bookingsLoading = false;
        this.manifestBookings = [];
        this.errorMessage = err.error?.message || 'Failed to load manifest bookings.';
      }
    });
  }

  toggleWagons(b: ManifestBookingResponse): void {
    //if Find wagons clicked again, collapse the eligible wagons window
    if (this.expandedBookingId === b.bookingId) {
      this.expandedBookingId = null;
      this.matchingWagons = [];
      return;
    }
    this.findingFor = b.bookingId;
    this.errorMessage = '';
    this.matchingWagons = [];
    this.assignSvc.matchingWagons(b.bookingId).subscribe({
      next: list => {
        this.matchingWagons = list;
        this.expandedBookingId = b.bookingId;
        this.findingFor = null;
      },
      error: (err: HttpErrorResponse) => {
        this.findingFor = null;
        this.matchingWagons = [];
        this.expandedBookingId = b.bookingId;   // expand to show "none" message
        this.errorMessage = err.error?.message || 'No matching wagons found.';
      }
    });
  }

  assign(b: ManifestBookingResponse, w: WagonAvailableResponse): void {
    if (!this.selectedTimetableId) {
      this.errorMessage = 'Cannot determine timetable for this manifest.';
      return;
    }
    this.assigningWagonId = w.wagonId;
    this.errorMessage = '';
    this.successMessage = '';
    this.assignSvc.assignWagon({
      timetableId: this.selectedTimetableId,
      bookingId: b.bookingId,
      wagonId: w.wagonId
    }).subscribe({
      next: r => {
        this.assigningWagonId = null;
        this.lastResult = r;
        this.successMessage = `Wagon ${w.serialNumber} assigned to booking #${b.bookingId}.`;
        // Remove the just-assigned wagon from the suggestion list
        this.matchingWagons = this.matchingWagons.filter(m => m.wagonId !== w.wagonId);
      },
      error: (err: HttpErrorResponse) => {
        this.assigningWagonId = null;
        this.errorMessage = err.error?.message || 'Assignment failed.';
      }
    });
  }
}
