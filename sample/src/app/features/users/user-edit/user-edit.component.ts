import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { UserService } from '../../../core/services/user.service';
import { ROLE_LABELS, User } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './user-edit.component.html'
})
export class UserEditComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  user: User | null = null;
  loading = false;
  errorMessage = '';
  successMessage = '';

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]]
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.userService.getById(id).subscribe({
      next: u => {
        this.user = u;
        this.form.patchValue({ name: u.name, email: u.email, phone: u.phone || '' });
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage = err.error?.message || 'User not found.';
      }
    });
  }

  invalid(field: 'name' | 'email' | 'phone'): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  onSubmit(): void {
    if (!this.user || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.userService.update(this.user.id, this.form.getRawValue()).subscribe({
      next: u => {
        this.loading = false;
        this.user = u;
        this.successMessage = 'User updated successfully.';
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Update failed.';
      }
    });
  }

  roleLabel(role: User['role']): string { return ROLE_LABELS[role]; }
}
