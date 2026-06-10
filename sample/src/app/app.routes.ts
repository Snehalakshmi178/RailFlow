import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // ── Public auth routes ────────────────────────────────────────
  { path: 'login',           loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent) },
  { path: 'register',        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
  { path: 'forgot-password', loadComponent: () => import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },
  { path: 'reset-password',  loadComponent: () => import('./features/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent) },
  { path: 'forbidden',       loadComponent: () => import('./features/auth/forbidden/forbidden.component').then(m => m.ForbiddenComponent) },

  // ── Authenticated routes ──────────────────────────────────────
  {
    path: 'change-password',
    canActivate: [authGuard],
    loadComponent: () => import('./features/auth/change-password/change-password.component').then(m => m.ChangePasswordComponent)
  },

  // ── User management (ADMIN) ───────────────────────────────────
  {
    path: 'users',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN'] },
    loadComponent: () => import('./features/users/user-list/user-list.component').then(m => m.UserListComponent)
  },
  {
    path: 'users/:id/edit',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN'] },
    loadComponent: () => import('./features/users/user-edit/user-edit.component').then(m => m.UserEditComponent)
  },

  // ── Audit logs (ADMIN, AUDITOR) ───────────────────────────────
  {
    path: 'audit-logs',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN', 'AUDITOR'] },
    loadComponent: () => import('./features/audit/audit-list/audit-list.component').then(m => m.AuditListComponent)
  },

  // ── Asset-service: Trains (ADMIN, DISPATCHER) ─────────────────
  {
    path: 'trains',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN', 'DISPATCHER'] },
    loadComponent: () => import('./features/assets/trains/trains.component').then(m => m.TrainsComponent)
  },

  // ── Wagons (ADMIN, DISPATCHER read; MAINTENANCE_CREW status) ──
  {
    path: 'wagons',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN', 'DISPATCHER', 'MAINTENANCE_CREW'] },
    loadComponent: () => import('./features/assets/wagons/wagons.component').then(m => m.WagonsComponent)
  },

  // ── Locomotives (ADMIN, DISPATCHER, MAINTENANCE_CREW) ─────────
  {
    path: 'locomotives',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN', 'DISPATCHER', 'MAINTENANCE_CREW'] },
    loadComponent: () => import('./features/assets/locomotives/locomotives.component').then(m => m.LocomotivesComponent)
  },

  // ── Timetables (ADMIN, DISPATCHER) ────────────────────────────
  // Yard managers don't browse this page directly anymore — they reach
  // timetables via the Shunting workflow, which calls the timetable service
  // through the API (backend must still allow YARD_MANAGER on
  // GET /api/timetables and GET /api/timetables/{id}/assets).
  {
    path: 'timetables',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN', 'DISPATCHER'] },
    loadComponent: () => import('./features/assets/timetables/timetables.component').then(m => m.TimetablesComponent)
  },
  // Asset view (also accessible to YARD_MANAGER, LOCOMOTIVE_ENGINEER, MAINTENANCE_CREW)
  {
    path: 'timetables/:id/assets',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DISPATCHER', 'YARD_MANAGER', 'LOCOMOTIVE_ENGINEER', 'MAINTENANCE_CREW'] },
    loadComponent: () => import('./features/assets/timetable-assets/timetable-assets.component').then(m => m.TimetableAssetsComponent)
  },

  // ── Assignments (ADMIN, DISPATCHER) ───────────────────────────
  {
    path: 'locomotive-assignments',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN', 'DISPATCHER'] },
    loadComponent: () => import('./features/assets/locomotive-assignment/locomotive-assignment.component').then(m => m.LocomotiveAssignmentComponent)
  },
  {
    path: 'wagon-assignments',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN', 'DISPATCHER'] },
    loadComponent: () => import('./features/assets/wagon-assignment/wagon-assignment.component').then(m => m.WagonAssignmentComponent)
  },
  {
    path: 'crew-assignments',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN', 'DISPATCHER'] },
    loadComponent: () => import('./features/assets/crew-assignment/crew-assignment.component').then(m => m.CrewAssignmentComponent)
  },

  // Crew confirms their own assignment
  {
    path: 'my-tasks',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['LOCOMOTIVE_ENGINEER', 'MAINTENANCE_CREW', 'YARD_MANAGER'] },
    loadComponent: () => import('./features/assets/my-tasks/my-tasks.component').then(m => m.MyTasksComponent)
  },

  // ── Path conflicts ────────────────────────────────────────────
  // Removed from YARD_MANAGER — they only need shunting & yard pages.
  {
    path: 'path-conflicts',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN', 'DISPATCHER'] },
    loadComponent: () => import('./features/assets/path-conflicts/path-conflicts.component').then(m => m.PathConflictsComponent)
  },

  // ── Cargo-service: Bookings ──────────────────────────────────
  {
    path: 'bookings',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DISPATCHER', 'FREIGHT_FORWADER'] },
    loadComponent: () => import('./features/cargo/bookings/bookings.component').then(m => m.BookingsComponent)
  },

  // ── Manifests ────────────────────────────────────────────────
  {
    path: 'manifests',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DISPATCHER', 'AUDITOR', 'BILLING'] },
    loadComponent: () => import('./features/cargo/manifests/manifests.component').then(m => m.ManifestsComponent)
  },
  {
    path: 'manifests/:id',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DISPATCHER', 'AUDITOR', 'BILLING', 'FREIGHT_FORWADER'] },
    loadComponent: () => import('./features/cargo/manifest-detail/manifest-detail.component').then(m => m.ManifestDetailComponent)
  },

  // ── Operations-service: Yards ────────────────────────────────
  {
    path: 'yards',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'YARD_MANAGER', 'DISPATCHER'] },
    loadComponent: () => import('./features/operations/yards/yards.component').then(m => m.YardsComponent)
  },

  // ── Yard slots ───────────────────────────────────────────────
  {
    path: 'yard-slots',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'YARD_MANAGER', 'DISPATCHER'] },
    loadComponent: () => import('./features/operations/yard-slots/yard-slots.component').then(m => m.YardSlotsComponent)
  },

  // ── Shunting (ADMIN, YARD_MANAGER) ───────────────────────────
  {
    path: 'shunting',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'YARD_MANAGER'] },
    loadComponent: () => import('./features/operations/shunting/shunting.component').then(m => m.ShuntingComponent)
  },

  // ── Inspections ──────────────────────────────────────────────
  {
    path: 'inspections',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'YARD_MANAGER', 'MAINTENANCE_CREW', 'DISPATCHER', 'AUDITOR'] },
    loadComponent: () => import('./features/operations/inspections/inspections.component').then(m => m.InspectionsComponent)
  },

  // ── Maintenance ──────────────────────────────────────────────
  {
    path: 'maintenance',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'MAINTENANCE_CREW', 'LOCOMOTIVE_ENGINEER', 'DISPATCHER'] },
    loadComponent: () => import('./features/operations/maintenance/maintenance.component').then(m => m.MaintenanceComponent)
  },

  // ── Tasks (all logged-in roles) ──────────────────────────────
  {
    path: 'tasks',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DISPATCHER', 'YARD_MANAGER', 'MAINTENANCE_CREW',
                    'LOCOMOTIVE_ENGINEER', 'AUDITOR', 'FREIGHT_FORWADER', 'BILLING'] },
    loadComponent: () => import('./features/operations/tasks/tasks.component').then(m => m.TasksComponent)
  },

  // ── Notifications (all logged-in roles) ──────────────────────
  {
    path: 'notifications',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DISPATCHER', 'YARD_MANAGER', 'MAINTENANCE_CREW',
                    'LOCOMOTIVE_ENGINEER', 'AUDITOR', 'FREIGHT_FORWADER', 'BILLING'] },
    loadComponent: () => import('./features/operations/notifications/notifications.component').then(m => m.NotificationsComponent)
  },

  // ── Role dashboards (one per backend role) ────────────────────
  {
    path: 'dashboard/admin',
    canActivate: [authGuard, roleGuard], data: { roles: ['ADMIN'] },
    loadComponent: () => import('./features/dashboards/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'dashboard/auditor',
    canActivate: [authGuard, roleGuard], data: { roles: ['AUDITOR'] },
    loadComponent: () => import('./features/dashboards/auditor-dashboard/auditor-dashboard.component').then(m => m.AuditorDashboardComponent)
  },
  {
    path: 'dashboard/dispatcher',
    canActivate: [authGuard, roleGuard], data: { roles: ['DISPATCHER'] },
    loadComponent: () => import('./features/dashboards/dispatcher-dashboard/dispatcher-dashboard.component').then(m => m.DispatcherDashboardComponent)
  },
  {
    path: 'dashboard/locomotive_engineer',
    canActivate: [authGuard, roleGuard], data: { roles: ['LOCOMOTIVE_ENGINEER'] },
    loadComponent: () => import('./features/dashboards/locomotive-engineer-dashboard/locomotive-engineer-dashboard.component').then(m => m.LocomotiveEngineerDashboardComponent)
  },
  {
    path: 'dashboard/yard_manager',
    canActivate: [authGuard, roleGuard], data: { roles: ['YARD_MANAGER'] },
    loadComponent: () => import('./features/dashboards/yard-manager-dashboard/yard-manager-dashboard.component').then(m => m.YardManagerDashboardComponent)
  },
  {
    path: 'dashboard/maintenance_crew',
    canActivate: [authGuard, roleGuard], data: { roles: ['MAINTENANCE_CREW'] },
    loadComponent: () => import('./features/dashboards/maintenance-crew-dashboard/maintenance-crew-dashboard.component').then(m => m.MaintenanceCrewDashboardComponent)
  },
  {
    path: 'dashboard/freight_forwader',
    canActivate: [authGuard, roleGuard], data: { roles: ['FREIGHT_FORWADER'] },
    loadComponent: () => import('./features/dashboards/freight-forwarder-dashboard/freight-forwarder-dashboard.component').then(m => m.FreightForwarderDashboardComponent)
  },
  {
    path: 'dashboard/billing',
    canActivate: [authGuard, roleGuard], data: { roles: ['BILLING'] },
    loadComponent: () => import('./features/dashboards/billing-dashboard/billing-dashboard.component').then(m => m.BillingDashboardComponent)
  },

  // ── Defaults ──────────────────────────────────────────────────
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
