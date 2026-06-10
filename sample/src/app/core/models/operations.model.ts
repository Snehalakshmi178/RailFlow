/* =============================================================
   Operations-service models — mirror DTOs in
   com.railflow.operationsservice.dto and enums.*
   ============================================================= */

// ── Shared enums ──────────────────────────────────────────────

export type AssetType = 'WAGON' | 'LOCOMOTIVE';
export const ASSET_TYPES: AssetType[] = ['WAGON', 'LOCOMOTIVE'];

export type YardSlotStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE';
export const YARD_SLOT_STATUSES: YardSlotStatus[] = ['AVAILABLE', 'OCCUPIED', 'RESERVED', 'MAINTENANCE'];

export type InspectionStatus = 'PASS' | 'FAIL';
export const INSPECTION_STATUSES: InspectionStatus[] = ['PASS', 'FAIL'];

export type MaintenanceStatus =
  | 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export const MAINTENANCE_STATUSES: MaintenanceStatus[] =
  ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export type MaintenancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export const MAINTENANCE_PRIORITIES: MaintenancePriority[] =
  ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';
export const TASK_STATUSES: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'OVERDUE'];

export type NotificationStatus = 'UNREAD' | 'READ' | 'DISMISSED';
export const NOTIFICATION_STATUSES: NotificationStatus[] = ['UNREAD', 'READ', 'DISMISSED'];

export type NotificationCategory =
  | 'CONFLICT' | 'BOOKING' | 'MANIFEST' | 'DEPARTURE'
  | 'ARRIVAL' | 'MAINTENANCE' | 'BILLING' | 'YARD' | 'INSPECTION';
export const NOTIFICATION_CATEGORIES: NotificationCategory[] =
  ['CONFLICT', 'BOOKING', 'MANIFEST', 'DEPARTURE', 'ARRIVAL',
   'MAINTENANCE', 'BILLING', 'YARD', 'INSPECTION'];

export type NotificationEntityType =
  | 'TIMETABLE' | 'BOOKING' | 'MANIFEST' | 'WAGON'
  | 'LOCOMOTIVE' | 'INSPECTION' | 'MAINTENANCE' | 'CONFLICT' | 'CREW_ASSIGNMENT';
export const NOTIFICATION_ENTITY_TYPES: NotificationEntityType[] =
  ['TIMETABLE', 'BOOKING', 'MANIFEST', 'WAGON', 'LOCOMOTIVE', 'INSPECTION', 'MAINTENANCE', 'CONFLICT', 'CREW_ASSIGNMENT'];

// ── Yard ──────────────────────────────────────────────────────

export interface YardRequest {
  name: string;
  location: string;
  totalSlots: number;
}

export interface YardResponse {
  id: number;
  name: string;
  location: string;
  totalSlots: number;
  createdAt: string;
}

// ── Yard slot ─────────────────────────────────────────────────

export interface YardSlotRequest {
  yardId: number;
  trackNumber: string;
  position: number;
}

export interface YardSlotResponse {
  slotId: number;
  yardId: number;
  yardName: string;
  trackNumber: string;
  position: number;
  status: YardSlotStatus;
  assignedAssetType: AssetType | null;
  assignedAssetId: number | null;
}

// ── Shunting ──────────────────────────────────────────────────

export interface ShuntingRequest {
  fromSlotId: number;
  toSlotId: number;
  assetType: AssetType;
  assetId: number;
  notes?: string;
}

export interface ShuntingResponse {
  id: number;
  fromSlotId: number;
  toSlotId: number;
  assetType: AssetType;
  assetId: number;
  performedBy: string;
  performedAt: string;
  notes: string;
}

export interface AssignSlotRequest {
  assetType: AssetType;
  assetId: number;
}

// ── Inspection ────────────────────────────────────────────────

export interface InspectionRequest {
  timetableId?: number | null;
  assetType: AssetType;
  assetId: number;
  inspectionDate: string;   // ISO yyyy-MM-dd
  inspectedBy: string;
  result: InspectionStatus;
  remarks?: string;
}

export interface InspectionResponse {
  id: number;
  timetableId: number | null;
  assetType: AssetType;
  assetId: number;
  inspectionDate: string;
  inspectedBy: string;
  result: InspectionStatus;
  remarks: string;
  createdAt: string;
}

// ── Maintenance ───────────────────────────────────────────────

export interface MaintenanceRequest {
  assetType: AssetType;
  assetId: number;
  description: string;
  priority: MaintenancePriority;
  timetableId?: number | null;
  assignedTo?: string | null;
  scheduledDate?: string | null;
  notes?: string;
}

export interface MaintenanceResponse {
  id: number;
  timetableId: number | null;
  assetType: AssetType;
  assetId: number;
  description: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  assignedTo: string;
  reportedBy: string;
  scheduledDate: string | null;
  completedAt: string | null;
  notes: string;
  createdAt: string;
}

export interface MaintenanceStatusRequest {
  status: MaintenanceStatus;
  notes?: string;
}

// ── Task ──────────────────────────────────────────────────────

export interface TaskCreateRequest {
  assignedTo: number;     // userId
  description: string;
  relatedEntityType: NotificationEntityType;
  relatedEntityId: number;
  dueDate: string;        // ISO LocalDateTime
}

export interface TaskResponse {
  id: number;
  assignedTo: number;
  description: string;
  status: TaskStatus;
  relatedEntityId: number;
  relatedEntityType: NotificationEntityType;
  dueDate: string;
  createdAt: string;
}

export interface TaskStatusRequest {
  status: TaskStatus;
}

// ── Notification ──────────────────────────────────────────────

export interface NotificationCreateRequest {
  userId: number;
  role: string;
  message: string;
  entityId: number;
  entityType: NotificationEntityType;
  category: NotificationCategory;
}

export interface NotificationResponse {
  id: number;
  userId: number;
  role: string;
  message: string;
  entityId: number;
  entityType: NotificationEntityType;
  category: NotificationCategory;
  status: NotificationStatus;
  createdAt: string;
}

export interface NotificationStatusRequest {
  status: NotificationStatus;
}
