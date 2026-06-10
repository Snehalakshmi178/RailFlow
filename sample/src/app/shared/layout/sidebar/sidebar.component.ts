import { Component, EventEmitter, Input, Output, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { ROLE_LABELS, Role } from '../../../core/models/user.model';

interface NavItem {
  label: string;
  icon: string;
  link?: string;
  comingSoon?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  @Input() isOpen = true;
  @Input() isMobile = false;
  @Output() navigated = new EventEmitter<void>();

  readonly user = this.auth.currentUser;
  readonly year = new Date().getFullYear();

  readonly roleLabel = computed(() => {
    const r = this.user()?.role;
    console.log(r?ROLE_LABELS[r]:'');
    return r ? ROLE_LABELS[r] : '';
  });

  

  readonly groups = computed<NavGroup[]>(() => {
    const role = this.user()?.role;
    if (!role) return [];

    const dashboard: NavItem = {
      label: 'Dashboard',
      icon: 'bi-speedometer2',
      link: `/dashboard/${role.toLowerCase()}`
    };

    const groups: NavGroup[] = [{ label: 'Main', items: [dashboard] }];

    switch (role) {
      case 'ADMIN':
        groups.push({
          label: 'Asset Registry',
          items: [
            { label: 'Trains',       icon: 'bi-train-front',    link: '/trains' },
            { label: 'Wagons',       icon: 'bi-box-seam',       link: '/wagons' },
            { label: 'Locomotives',  icon: 'bi-truck-front',    link: '/locomotives' }
          ]
        });
        groups.push({
          label: 'Scheduling',
          items: [
            { label: 'Timetables',            icon: 'bi-calendar3',           link: '/timetables' },
            { label: 'Locomotive Assignment', icon: 'bi-link-45deg',          link: '/locomotive-assignments' },
            { label: 'Wagon Assignment',      icon: 'bi-link-45deg',          link: '/wagon-assignments' },
            { label: 'Crew Assignment',       icon: 'bi-people',              link: '/crew-assignments' },
            { label: 'Path Conflicts',        icon: 'bi-exclamation-triangle',link: '/path-conflicts' }
          ]
        });
        groups.push({
          label: 'Cargo',
          items: [
            { label: 'Bookings',  icon: 'bi-journal-plus', link: '/bookings' },
            { label: 'Manifests', icon: 'bi-files',        link: '/manifests' }
          ]
        });
        groups.push({
          label: 'Yard',
          items: [
            { label: 'Yards',         icon: 'bi-diagram-3', link: '/yards' },
            { label: 'Yard Slot Map', icon: 'bi-grid',      link: '/yard-slots' },
            { label: 'Shunting',      icon: 'bi-shuffle',   link: '/shunting' }
          ]
        });
        groups.push({
          label: 'Operations',
          items: [
            { label: 'Inspections',  icon: 'bi-clipboard-check',    link: '/inspections' },
            { label: 'Maintenance',  icon: 'bi-wrench-adjustable',  link: '/maintenance' },
            { label: 'Tasks',        icon: 'bi-list-task',          link: '/tasks' },
            { label: 'Notifications',icon: 'bi-bell',               link: '/notifications' }
          ]
        });
        groups.push({
          label: 'Administration',
          items: [
            { label: 'Users',      icon: 'bi-person-gear',  link: '/users' },
            { label: 'Audit Logs', icon: 'bi-journal-text', link: '/audit-logs' }
          ]
        });
        break;

      

      case 'DISPATCHER':
        groups.push({
          label: 'Assets (read)',
          items: [
            { label: 'Trains',      icon: 'bi-train-front', link: '/trains' },
            { label: 'Wagons',      icon: 'bi-box-seam',    link: '/wagons' },
            { label: 'Locomotives', icon: 'bi-truck-front', link: '/locomotives' }
          ]
        });
        groups.push({
          label: 'Scheduling',
          items: [
            { label: 'Timetables',            icon: 'bi-calendar3',           link: '/timetables' },
            { label: 'Locomotive Assignment', icon: 'bi-link-45deg',          link: '/locomotive-assignments' },
            { label: 'Wagon Assignment',      icon: 'bi-link-45deg',          link: '/wagon-assignments' },
            { label: 'Crew Assignment',       icon: 'bi-people',              link: '/crew-assignments' },
            { label: 'Path Conflicts',        icon: 'bi-exclamation-triangle',link: '/path-conflicts' }
          ]
        });
        groups.push({
          label: 'Cargo',
          items: [
            { label: 'Bookings',  icon: 'bi-journal-plus', link: '/bookings' },
            { label: 'Manifests', icon: 'bi-files',        link: '/manifests' }
          ]
        });
        groups.push({
          label: 'Yard (read)',
          items: [
            { label: 'Yards',         icon: 'bi-diagram-3', link: '/yards' },
            { label: 'Yard Slot Map', icon: 'bi-grid',      link: '/yard-slots' }
          ]
        });
        groups.push({
          label: 'Operations',
          items: [
            { label: 'Inspections',   icon: 'bi-clipboard-check',   link: '/inspections' },
            { label: 'Maintenance',   icon: 'bi-wrench-adjustable', link: '/maintenance' },
            { label: 'Tasks',         icon: 'bi-list-task',         link: '/tasks' },
            { label: 'Notifications', icon: 'bi-bell',              link: '/notifications' }
          ]
        });
        break;

      case 'YARD_MANAGER':
        groups.push({
          label: 'Yard',
          items: [
            { label: 'Yards',         icon: 'bi-diagram-3', link: '/yards' },
            { label: 'Yard Slot Map', icon: 'bi-grid',      link: '/yard-slots' },
            { label: 'Shunting',      icon: 'bi-shuffle',   link: '/shunting' }
          ]
        });
        groups.push({
          label: 'Operations',
          items: [
            { label: 'Inspections',   icon: 'bi-clipboard-check', link: '/inspections' },
            { label: 'Tasks',         icon: 'bi-list-task',       link: '/tasks' },
            { label: 'Notifications', icon: 'bi-bell',            link: '/notifications' }
          ]
        });
        groups.push({
          label: 'My Work',
          items: [
            { label: 'Crew Confirmations', icon: 'bi-check2-square', link: '/my-tasks' }
          ]
        });
        break;

      case 'LOCOMOTIVE_ENGINEER':
        groups.push({
          label: 'Operations',
          items: [
            
            { label: 'Tasks',         icon: 'bi-list-task',         link: '/tasks' },
           
          ]
        });
        groups.push({
          label: 'My Work',
          items: [
            { label: 'Crew Confirmations', icon: 'bi-check2-square', link: '/my-tasks' }
          ]
        });
        break;

      case 'MAINTENANCE_CREW':
        
        groups.push({
          label: 'Operations',
          items: [
            { label: 'Inspections',         icon: 'bi-clipboard-check',   link: '/inspections' },
            { label: 'Maintenance Records', icon: 'bi-wrench-adjustable', link: '/maintenance' },
            { label: 'Tasks',               icon: 'bi-list-task',         link: '/tasks' },
            { label: 'Notifications',       icon: 'bi-bell',              link: '/notifications' }
          ]
        });
        groups.push({
          label: 'My Work',
          items: [
            { label: 'Crew Confirmations', icon: 'bi-check2-square', link: '/my-tasks' }
          ]
        });
        break;

      case 'FREIGHT_FORWADER':
        groups.push({
          label: 'Cargo',
          items: [
            { label: 'Bookings', icon: 'bi-journal-plus', link: '/bookings' }
          ]
        });
        groups.push({
          label: 'Personal',
          items: [
            { label: 'Notifications', icon: 'bi-bell',      link: '/notifications' }
          ]
        });
        break;

      
    }

    return groups;
  });

  onNavClick(): void {
    if (this.isMobile) this.navigated.emit();
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
