import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { BookingService } from '../../../core/services/booking.service';
import { ManifestService } from '../../../core/services/manifest.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  BOOKING_STATUSES,
  BookingRequest,
  BookingResponse,
  BookingStatus,
  CARGO_TYPES,
  CargoType,
  ManifestResponse
} from '../../../core/models/cargo.model';
 
/** Status filter for the admin/dispatcher view. '' = ALL. */
type StatusFilter = BookingStatus | '';
 
@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './bookings.component.html'
})
export class BookingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly bookingSvc = inject(BookingService);
  private readonly manifestSvc = inject(ManifestService);
  private readonly auth = inject(AuthService);
 
  readonly cargoTypes = CARGO_TYPES;
  readonly statuses = BOOKING_STATUSES;   // [PENDING, CONFIRMED, ASSIGNED, IN_TRANSIT, CANCELLED, COMPLETED]
 
  bookings: BookingResponse[] = [];
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
 
  showForm = false;
  editingId: number | null = null;
 
  /** Forwarder tab state — unchanged. */
  forwarderTab: 'mine' | 'create' = 'mine';
 
  /** Admin/Dispatcher status filter — '' means ALL. */
  adminStatusFilter: StatusFilter = '';
 
  /** Per-row action state. */
  actingOnId: number | null = null;
 
  /** Eligible-manifest panel. */
  expandedBookingId: number | null = null;
  eligibleManifests: ManifestResponse[] = [];
  eligibleLoading = false;
  addingTo: number | null = null;
 
  /** IDs of bookings already linked to ANY manifest (DRAFT/PUBLISHED/ARCHIVED).
   *  Used to hide the "Find eligible manifests" button. Populated on reload. */
  bookedBookingIds = new Set<number>();
 
  form = this.fb.group({
    origin: ['', [Validators.required]],
    destination: ['', [Validators.required]],
    cargoType: [null as CargoType | null, [Validators.required]],
    weightTon: [0, [Validators.required, Validators.min(0.01)]]
  });
 
  // ── Role helpers ─────────────────────────────────────────────
 
  get isForwarder(): boolean       { return this.auth.getRole() === 'FREIGHT_FORWADER'; }
  get isAdmin(): boolean           { return this.auth.getRole() === 'ADMIN'; }
  get isDispatcher(): boolean      { return this.auth.getRole() === 'DISPATCHER'; }
  get isAdminOrDispatcher(): boolean { return this.isAdmin || this.isDispatcher; }
 
  get canCreate(): boolean          { return this.isAdmin || this.isForwarder; }
  get canEdit(): boolean            { return this.isAdmin || this.isForwarder; }
  get canConfirm(): boolean         { return this.isAdmin || this.isDispatcher; }
  get canManageManifests(): boolean { return this.isAdmin || this.isDispatcher; }
 
  /**
   * Cancel is allowed from PENDING, CONFIRMED, ASSIGNED — anything not
   * already in flight or terminal. IN_TRANSIT bookings shouldn't be
   * cancelled mid-journey; COMPLETED / CANCELLED are terminal.
   *
   * Param is `string` (not `BookingStatus`) because BookingResponse.status
   * is typed as a plain string to match the backend DTO.
   */
  canCancel(status: string): boolean {
    return status === 'PENDING'
        || status === 'CONFIRMED'
        || status === 'ASSIGNED';
  }
 
  isTerminal(status: string): boolean {
    return status === 'CANCELLED' || status === 'COMPLETED';
  }
 
  /** True if this booking is already linked to any manifest. */
  isInManifest(b: BookingResponse): boolean {
    return this.bookedBookingIds.has(b.id);
  }
 
  get subtitle(): string {
    if (this.isForwarder) return 'Your bookings and quick booking entry';
    if (this.isAdminOrDispatcher) {
      return this.adminStatusFilter
        ? `Bookings filtered by status: ${this.adminStatusFilter}`
        : 'All bookings across every status';
    }
    return 'Cargo bookings';
  }
 
  get emptyMessage(): string {
    if (this.isAdminOrDispatcher) {
      return this.adminStatusFilter
        ? `No bookings with status ${this.adminStatusFilter}.`
        : 'No bookings yet.';
    }
    return 'No bookings found.';
  }
 
  // ── Lifecycle ────────────────────────────────────────────────
 
  ngOnInit(): void { this.reload(); }
 
  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.bookings = [];
    this.expandedBookingId = null;
 
    /*if the user is admin or dispatcher,they could add it to manifest 
    so the below methd gives bookings that are added to manifest and the tab for manifest add won't visible*/
    if (this.isAdminOrDispatcher) {
      this.manifestSvc.getBookedBookingIds().subscribe({
        next: ids => this.bookedBookingIds = new Set(ids),
        error: () => this.bookedBookingIds = new Set()
      });
    }
 
    if (this.isForwarder) {
      if (this.forwarderTab === 'create') {
        this.loading = false;
        return;
      }
      const userId = this.auth.getUserId();
      if (userId == null) {
        this.loading = false;
        this.errorMessage =
          'Your session token has no userId claim. Please sign out and log in again.';
        return;
      }
      this.bookingSvc.getByUser(userId).subscribe({
        next: list => { this.bookings = list; this.loading = false; },
        error: (err: HttpErrorResponse) => {
          this.loading = false;
          this.errorMessage = err.error?.message
            || (err.status === 403
                ? 'Backend does not allow your role on /api/bookings/user/{id}.'
                : 'Failed to load your bookings.');
        }
      });
      return;
    }
 
    // ADMIN / DISPATCHER — listByStatus accepts '' for ALL
    // (backend service's getAll(status) returns findAll() when blank).
    //to load the bookings based on filter
    this.bookingSvc.listByStatus(this.adminStatusFilter as BookingStatus).subscribe({
      next: list => { this.bookings = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load bookings.';
      }
    });
  }
 
  // ── Form ─────────────────────────────────────────────────────
 
  newRecord(): void {
    this.editingId = null;
    this.form.reset({ origin: '', destination: '', cargoType: null, weightTon: 0 });
    this.showForm = true;
  }
 
  edit(b: BookingResponse): void {
    this.editingId = b.id;
    this.form.setValue({
      origin: b.origin, destination: b.destination,
      cargoType: b.cargoType as CargoType, weightTon: b.weightTon
    });
    this.showForm = true;
  }
 
  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    if (this.isForwarder) this.forwarderTab = 'mine';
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
    const body: BookingRequest = {
      origin: v.origin!, destination: v.destination!,
      cargoType: v.cargoType!, weightTon: v.weightTon!
    };
    const op$ = this.editingId
      ? this.bookingSvc.update(this.editingId, body)
      : this.bookingSvc.create(body);
    op$.subscribe({
      next: () => {
        this.saving = false;
        this.successMessage = this.editingId ? 'Booking updated.' : 'Booking created.';
        this.closeForm();
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Save failed.';
      }
    });
  }
 
  // ── Status actions (Confirm / Cancel) ────────────────────────
 
  confirm(b: BookingResponse): void {
    this.actingOnId = b.id;
    this.errorMessage = '';
    this.successMessage = '';
    this.bookingSvc.changeStatus(b.id, 'CONFIRMED').subscribe({
      next: u => {
        this.actingOnId = null;
        this.successMessage = `Booking #${b.id} confirmed.`;
        Object.assign(b, u);//assigns the object received  directly to b ,so no reload needed
        // If the user is filtering for a status other than CONFIRMED, the
        // row no longer matches — drop it from the visible list.
        this.dropIfFilteredOut(b);
      },
      error: (err: HttpErrorResponse) => {
        this.actingOnId = null;
        this.errorMessage = err.error?.message || 'Failed to confirm booking.';
      }
    });
  }
 
  cancel(b: BookingResponse): void {
    this.actingOnId = b.id;
    this.errorMessage = '';
    this.successMessage = '';
    this.bookingSvc.changeStatus(b.id, 'CANCELLED').subscribe({
      next: u => {
        this.actingOnId = null;
        this.successMessage = `Booking #${b.id} cancelled.`;
        Object.assign(b, u);
        this.dropIfFilteredOut(b);
      },
      error: (err: HttpErrorResponse) => {
        this.actingOnId = null;
        this.errorMessage = err.error?.message || 'Failed to cancel booking.';
      }
    });
  }
 
  /** Drop the row from the visible list if it no longer matches the active filter. */
  private dropIfFilteredOut(b: BookingResponse): void {
    //adminStatusFilter(dropdown state)
    if (this.adminStatusFilter && b.status !== this.adminStatusFilter) {
      this.bookings = this.bookings.filter(x => x.id !== b.id);
    }
  }
 
  // ── Eligible manifests ───────────────────────────────────────
 
  toggleEligible(b: BookingResponse): void {
    if (this.expandedBookingId === b.id) {
      this.expandedBookingId = null;
      return;
    }
 
    // Belt-and-braces: even though the button is hidden when the booking
    // is already on a manifest, double-check here in case the local set
    // is stale (e.g. another dispatcher just added this booking).
    if (this.isInManifest(b)) {
      this.expandedBookingId = null;
      this.successMessage = `Booking #${b.id} is already on a manifest.`;
      return;
    }
 
    this.expandedBookingId = b.id;
    this.eligibleManifests = [];
    this.eligibleLoading = true;
    this.errorMessage = '';
    this.manifestSvc.getEligible(b.origin, b.destination).subscribe({
      next: list => { this.eligibleManifests = list; this.eligibleLoading = false; },
      error: (err: HttpErrorResponse) => {
        this.eligibleLoading = false;
        this.eligibleManifests = [];
        this.errorMessage = err.error?.message || 'No eligible manifests found.';
      }
    });
  }
 
  addToManifest(b: BookingResponse, m: ManifestResponse): void {
    this.addingTo = m.id;
    this.errorMessage = '';
    this.successMessage = '';
    this.manifestSvc.addBooking(m.id, { bookingId: b.id, manifestId: m.id }).subscribe({
      next: () => {
        this.addingTo = null;
        this.successMessage = `Booking #${b.id} added to manifest #${m.id}.`;
        this.expandedBookingId = null;
        this.eligibleManifests = [];
        // Mark this booking as "on a manifest" locally so the button
        // disappears immediately (no full reload needed). Status stays
        // CONFIRMED — wagon assignment is what flips it to ASSIGNED.
        this.bookedBookingIds.add(b.id);
      },
      error: (err: HttpErrorResponse) => {
        this.addingTo = null;
        this.errorMessage = err.error?.message || 'Failed to add booking to manifest.';
      }
    });
  }
 
  statusClass(s: string): string {
    switch (s) {
      case 'PENDING':    return 'text-bg-warning';
      case 'CONFIRMED':  return 'text-bg-success';
      case 'ASSIGNED':   return 'text-bg-info';
      case 'IN_TRANSIT': return 'text-bg-primary';
      case 'CANCELLED':  return 'text-bg-danger';
      case 'COMPLETED':  return 'text-bg-dark';
      default:           return 'text-bg-light';
    }
  }
}
 