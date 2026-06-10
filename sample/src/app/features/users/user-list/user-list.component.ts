import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { UserService } from '../../../core/services/user.service';
import {
  ALL_STATUSES,
  ROLE_LABELS,
  User,
  UserStatus
} from '../../../core/models/user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-list.component.html'
})
export class UserListComponent implements OnInit {
  private readonly userService = inject(UserService);

  readonly statuses = ALL_STATUSES;
  users: User[] = [];
  status: UserStatus | '' = '';
  loading = false;
  errorMessage = '';

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading = true;
    this.errorMessage = '';
    this.userService.list(this.status).subscribe({
      next: list => { this.users = list; this.loading = false; },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Failed to load users.';
      }
    });
  }

  roleLabel(role: User['role']): string { 
    return ROLE_LABELS[role]; 
  }

  
}
