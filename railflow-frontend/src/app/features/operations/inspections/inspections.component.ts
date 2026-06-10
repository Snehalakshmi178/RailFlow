import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import { InspectionService } from '../../../core/services/inspection.service';
import { WagonService } from '../../../core/services/wagon.service';
import { LocomotiveService } from '../../../core/services/locomotive.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  AssetType,
  INSPECTION_STATUSES,
  InspectionRequest,
  InspectionResponse,
  InspectionStatus
} from '../../../core/models/operations.model';
import {
  AssetOperationalStatus,
  LocomotiveResponse,
  WagonResponse
} from '../../../core/models/asset.model';

/** A single entry in the eligible-asset dropdown. */
interface AssetOption {
  key: string;            // unique key: "WAGON-5"
  assetType: AssetType;
  assetId: number;
  label: string;          // human-readable for the dropdown
  status: AssetOperationalStatus;
}

@Component({
  selector: 'app-inspections',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './inspections.component.html'
})
export class InspectionsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly svc = inject(InspectionService);
  private readonly wagonSvc = inject(WagonService);
  private readonly locoSvc = inject(LocomotiveService);
  private readonly auth = inject(AuthService);

  readonly results = INSPECTION_STATUSES;

  items: InspectionResponse[] = [];
  resultFilter: InspectionStatus | '' = '';
  timetableFilter: number | null = null;

  loading = false;
  saving = false;
  showForm = false;
  formSubmitted = false;
  errorMessage = '';
  successMessage = '';

  // ── Asset dropdown state ─────────────────────────────────────
  eligibleAssets: AssetOption[] = [];
  assetsLoading = false;
  selectedAssetKey: string | null = null;

  form = this.fb.group({
    timetableId:    [null as number | null],
    inspectionDate: [this.today(), [Validators.required]],
    result:         [null as InspectionStatus | null, [Validators.required]],
    remarks:        ['']
  });

  get canCreate(): boolean {
    const r = this.auth.getRole();
    return r === 'ADMIN' || r === 'YARD_MANAGER' || r === 'MAINTENANCE_CREW';
  }

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.svc.list(this.resultFilter, this.timetableFilter).subscribe({
      next: list => { this.items = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load inspections.';
      }
    });
  }

  // ── Form lifecycle ───────────────────────────────────────────

  openForm(): void {
    this.showForm = true;
    this.formSubmitted = false;
    this.selectedAssetKey = null;
    this.form.reset({
      timetableId: null,
      inspectionDate: this.today(),
      result: null,
      remarks: ''
    });
    this.loadEligibleAssets();
  }

  closeForm(): void {
    this.showForm = false;
    this.formSubmitted = false;
  }

  /**
   * Load wagons + locomotives, filter to "not ASSIGNED and not IN_TRANSIT",
   * and present them as a unified dropdown.
   */
  loadEligibleAssets(): void {
    this.assetsLoading = true;
    this.eligibleAssets = [];
    forkJoin({
      wagons: this.wagonSvc.list(),
      locos:  this.locoSvc.list()
    }).subscribe({
      next: ({ wagons, locos }) => {
        const eligibleStatuses: AssetOperationalStatus[] =
          ['AVAILABLE', 'SERVICEABLE', 'UNDER_MAINTENANCE'];

        const wagonOpts: AssetOption[] = wagons
          .filter(w => eligibleStatuses.includes(w.status))
          .map(w => this.wagonOption(w));

        const locoOpts: AssetOption[] = locos
          .filter(l => eligibleStatuses.includes(l.status))
          .map(l => this.locoOption(l));

        this.eligibleAssets = [...wagonOpts, ...locoOpts];
        this.assetsLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.assetsLoading = false;
        this.errorMessage = err.error?.message
          || 'Failed to load eligible assets.';
      }
    });
  }

  private wagonOption(w: WagonResponse): AssetOption {
    return {
      key: `WAGON-${w.id}`,
      assetType: 'WAGON',
      assetId: w.id,
      status: w.status,
      label: `WAGON #${w.id} · ${w.serialNumber} · ${w.type} · ${w.status}`
    };
  }

  private locoOption(l: LocomotiveResponse): AssetOption {
    return {
      key: `LOCOMOTIVE-${l.id}`,
      assetType: 'LOCOMOTIVE',
      assetId: l.id,
      status: l.status,
      label: `LOCOMOTIVE #${l.id} · ${l.serialNumber} · ${l.model} · ${l.status}`
    };
  }

 

  inv(field: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  save(): void {
    this.formSubmitted = true;

    if (!this.selectedAssetKey) return;
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    const picked = this.eligibleAssets.find(a => a.key === this.selectedAssetKey);
    if (!picked) {
      this.errorMessage = 'Pick a valid asset.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const v = this.form.value;
    const body: InspectionRequest = {
      timetableId: v.timetableId ?? null,
      assetType: picked.assetType,
      assetId:   picked.assetId,
      inspectionDate: v.inspectionDate!,
      inspectedBy: this.auth.currentUser()?.name || 'system',
      result: v.result!,
      remarks: v.remarks || ''
    };

    this.svc.create(body).subscribe({
      next: r => {
        this.saving = false;
        this.successMessage = r.result === 'FAIL'
          ? `Inspection recorded as FAIL — asset moved to UNDER_MAINTENANCE and a maintenance task was created.`
          : `Inspection recorded as ${r.result}.`;
        this.closeForm();
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'Create failed.';
      }
    });
  }

  resultClass(r: InspectionStatus): string {
    switch (r) {
      case 'PASS':    return 'text-bg-success';
      case 'FAIL':    return 'text-bg-danger';
      
    }
  }

  private today(): string {
    return new Date().toISOString().substring(0, 10);
  }
}
