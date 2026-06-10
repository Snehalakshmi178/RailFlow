/** Roles defined in the auth-service enums/Role.java */
export type Role =
  | 'ADMIN'
  | 'DISPATCHER'
  | 'LOCOMOTIVE_ENGINEER'
  | 'YARD_MANAGER'
  | 'MAINTENANCE_CREW'
  | 'FREIGHT_FORWADER';
  

export const ALL_ROLES: Role[] = [
  'ADMIN',
  'DISPATCHER',
  'LOCOMOTIVE_ENGINEER',
  'YARD_MANAGER',
  'MAINTENANCE_CREW',
  'FREIGHT_FORWADER',
  
];

/** UserStatus enum from auth-service enums/UserStatus.java */
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'IN_TRANSIT' | 'ASSIGNED';

export const ALL_STATUSES: UserStatus[] = ['ACTIVE', 'SUSPENDED', 'IN_TRANSIT', 'ASSIGNED'];

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  status: UserStatus;
  suspendReason?: string;
  dashboardConfig?: string;
  createdAt?: string;
  updatedAt?: string;
  suspendedAt?: string;
}

export interface UpdateUserRequest {
  name: string;
  email: string;
  phone: string;
}

/** Friendly labels for roles. */
//used to ensure even if i add some ROLE,ROLE_LABELS are created.If not it throws error
export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrator',
  DISPATCHER: 'Dispatcher',
  LOCOMOTIVE_ENGINEER: 'Locomotive Engineer',
  YARD_MANAGER: 'Yard Manager',
  MAINTENANCE_CREW: 'Maintenance Crew',
  FREIGHT_FORWADER: 'Freight Forwarder'
};
