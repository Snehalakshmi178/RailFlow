import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { TimetableService } from '../../../core/services/timetable.service';
import { TimetableAssetsResponse } from '../../../core/models/asset.model';

@Component({
  selector: 'app-timetable-assets',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './timetable-assets.component.html'
})
export class TimetableAssetsComponent implements OnInit {
  private readonly svc = inject(TimetableService);
  private readonly route = inject(ActivatedRoute);

  data: TimetableAssetsResponse | null = null;
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading = true;
    this.svc.getAssets(id).subscribe({
      next: d => { this.data = d; this.loading = false; console.log(d)},
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load assets.';
      }
    });
  }
}
