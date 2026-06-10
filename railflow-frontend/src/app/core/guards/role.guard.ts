import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

import { AuthService } from '../services/auth.service';
import { Role } from '../models/user.model';

/**
 * Role guard. Use it on a route like this:
 *
 *   { path: 'admin', canActivate: [authGuard, roleGuard],
 *     data: { roles: ['ADMIN'] }, component: ... }
 */
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const allowed = (route.data['roles'] as Role[] | undefined) ?? [];
  const userRole = auth.getRole();

  if (userRole && allowed.includes(userRole)) {
    return true;
  }

  router.navigate(['/forbidden']);
  return false;
};
