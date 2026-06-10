import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin } from 'rxjs';

import { TimetableService } from '../../../core/services/timetable.service';
import { ShuntingService } from '../../../core/services/shunting.service';
import { YardService } from '../../../core/services/yard.service';
import { YardSlotService } from '../../../core/services/yard-slot.service';
import { AuthService } from '../../../core/services/auth.service';

import {
  TimetableAssetsResponse,
  TimetableResponse
} from '../../../core/models/asset.model';
import {
  AssetType,
  ShuntingResponse,
  YardResponse,
  YardSlotResponse
} from '../../../core/models/operations.model';

/** Normalised row that combines wagons + locomotives from a timetable. */
interface AssetRow {
  assetType: AssetType;
  assetId: number;
  serialNumber: string;
  description: string;     // wagon type for wagons, model for locos
  status: string;
  currentSlot: YardSlotResponse | null;
}

@Component({
  selector: 'app-shunting',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './shunting.component.html'
})
export class ShuntingComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly timetableSvc = inject(TimetableService);
  private readonly shuntingSvc = inject(ShuntingService);
  private readonly yardSvc = inject(YardService);
  private readonly slotSvc = inject(YardSlotService);
  private readonly auth = inject(AuthService);

  // Step 1
  timetables: TimetableResponse[] = [];
  selectedTimetableId: number | null = null;

  // Step 2
  assetsLoading = false;
  assetRows: AssetRow[] = [];

  // Yards + slot map (for current-location lookup + destination dropdowns)
  yards: YardResponse[] = [];
  allSlots: YardSlotResponse[] = [];
  destSlots: YardSlotResponse[] = [];   // filtered for the picked destination yard

  // Step 3 — per-row inline form
  formOpenFor: string | null = null;     // assetKey of the currently expanded row
  submitting = false;
  lastShunt: ShuntingResponse | null = null;

  errorMessage = '';
  successMessage = '';

  form = this.fb.group({
    destYardId: [null as number | null, [Validators.required]],
    destSlotId: [null as number | null, [Validators.required]],
    notes: ['']
  });

  ngOnInit(): void {
    this.loadTimetables();
    this.yardSvc.list().subscribe({
      next: list => this.yards = list,
      error: () => {}
    });
  }

  loadTimetables(): void {
    this.errorMessage = '';
    this.timetableSvc.list().subscribe({
      next: list => this.timetables = list,
      error: (err: HttpErrorResponse) =>
        this.errorMessage = err.error?.message || 'Failed to load timetables.'
    });
  }

  // ── Step 2: load timetable assets + slot map together ────────

  onTimetablePicked(): void {
    this.assetRows = [];
    this.formOpenFor = null;
    this.reloadAssets();
  }

  reloadAssets(): void {
    if (!this.selectedTimetableId) return;
    this.assetsLoading = true;
    this.errorMessage = '';

    // Fire both calls in parallel so the "current location" is accurate.
    forkJoin({
      assets: this.timetableSvc.getAssets(this.selectedTimetableId),
      slots:  this.slotSvc.getSlotMap()
    }).subscribe({
      next: ({ assets, slots }) => {
        this.allSlots = slots;
        this.assetRows = this.buildRows(assets);
        this.assetsLoading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.assetsLoading = false;
        this.assetRows = [];
        this.errorMessage = err.error?.message
          || 'Failed to load timetable assets or yard slots.';
      }
    });
  }

  private buildRows(a: TimetableAssetsResponse): AssetRow[] {
    const rows: AssetRow[] = [];

    (a.wagons || []).forEach(w => rows.push({
      assetType: 'WAGON',
      assetId: w.id,
      serialNumber: w.serialNumber,
      description: `${w.type} · ${w.capacityTon}T`,
      status: String(w.status),
      currentSlot: this.findSlot('WAGON', w.id)
    }));

    (a.locomotives || []).forEach(l => rows.push({
      assetType: 'LOCOMOTIVE',
      assetId: l.id,
      serialNumber: l.serialNumber,
      description: `${l.model} · ${l.capacityTon}T`,
      status: String(l.status),
      currentSlot: this.findSlot('LOCOMOTIVE', l.id)
    }));

    return rows;
  }

  private findSlot(type: AssetType, id: number): YardSlotResponse | null {
    return this.allSlots.find(s =>
      s.assignedAssetType === type && s.assignedAssetId === id) ?? null;
  }

  // ── Step 3: inline form ──────────────────────────────────────

  assetKey(a: AssetRow): string {
    return `${a.assetType}-${a.assetId}`;
  }

  toggleForm(a: AssetRow): void {
    const key = this.assetKey(a);
    if (this.formOpenFor === key) {
      this.formOpenFor = null;
      return;
    }
    this.formOpenFor = key;
    this.destSlots = [];
    this.form.reset({ destYardId: null, destSlotId: null, notes: '' });
  }

  onDestYardChange(): void {
    const yId = this.form.value.destYardId;
    if (!yId) { this.destSlots = []; return; }
    this.destSlots = this.allSlots.filter(s =>
      s.yardId === yId && s.status === 'AVAILABLE');
    this.form.patchValue({ destSlotId: null });
  }

  inv(field: keyof typeof this.form.controls): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  submit(a: AssetRow): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const destYardId = this.form.value.destYardId!;
    const destSlotId = this.form.value.destSlotId!;
    const notes = this.form.value.notes || '';

    if (a.currentSlot) {
      // SHUNT: asset is currently placed → move to a new slot
      this.shuntingSvc.shunt({
        fromSlotId: a.currentSlot.slotId,
        toSlotId: destSlotId,
        assetType: a.assetType,
        assetId: a.assetId,
        notes
      }).subscribe({
        next: r => {
          this.submitting = false;
          this.lastShunt = r;
          this.successMessage =
            `${a.assetType} #${a.assetId} shunted to slot #${destSlotId}.`;
          this.formOpenFor = null;
          this.reloadAssets();
        },
        error: (err: HttpErrorResponse) => {
          this.submitting = false;
          this.errorMessage = err.error?.message || 'Shunt failed.';
        }
      });
    } else {
      // PLACE: asset not on a slot yet → assign endpoint
      this.shuntingSvc.assignSlot(destYardId, destSlotId, {
        assetType: a.assetType, assetId: a.assetId
      }).subscribe({
        next: () => {
          this.submitting = false;
          this.successMessage =
            `${a.assetType} #${a.assetId} placed on slot #${destSlotId}.`;
          this.formOpenFor = null;
          this.reloadAssets();
        },
        error: (err: HttpErrorResponse) => {
          this.submitting = false;
          this.errorMessage = err.error?.message || 'Placement failed.';
        }
      });
    }
  }
}
