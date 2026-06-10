import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  loading = false;
  successMessage = '';
  errorMessage = '';

  form = this.fb.nonNullable.group({
    token: ['', [Validators.required]],
    newPassword: ['', [Validators.required, Validators.minLength(8)]]
  });

  invalid(field: 'token' | 'newPassword'): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }
  /*invalid - true when the validators are not satisfied(token is empty, new Password 
  / empty or less than 8 length)*/
  /* dirty - vale changed
   touched - user clicks and left the field*/
  //  page reolad - invalid = true && (false || false) = false 
  //user clicks and left - invalid = true && (false || true) = true ✅
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.auth.resetPassword(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading = false;
        this.successMessage = 'Password reset successful. Redirecting to login…';
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Reset failed. Token may be invalid or expired.';
      }
    });
  }
}
