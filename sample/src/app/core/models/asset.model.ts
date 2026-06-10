/* =============================================================
   Asset-service models — mirror DTOs in
   com.railflow.assetservice.dto and enums.*
   ============================================================= */

// ── Enums ─────────────────────────────────────────────────────

export type TrainStatus = 'ACTIVE' | 'INACTIVE' | 'DECOMMISSIONED';
export const TRAIN_STATUSES: TrainStatus[] = ['ACTIVE', 'INACTIVE', 'DECOMMISSIONED'];

export type WagonType = 'TANKER' | 'BOX' | 'FLAT';
export const WAGON_TYPES: WagonType[] = ['TANKER', 'BOX', 'FLAT'];

export type AssetOperationalStatus =
  | 'AVAILABLE' | 'ASSIGNED' | 'SERVICEABLE'
  | 'IN_TRANSIT' | 'UNDER_MAINTENANCE' | 'DECOMMISSIONED';
export const ASSET_OP_STATUSES: AssetOperationalStatus[] = [
  'AVAILABLE', 'ASSIGNED', 'SERVICEABLE', 'IN_TRANSIT', 'UNDER_MAINTENANCE', 'DECOMMISSIONED'
];

export type TimetableStatus =
  | 'DRAFT' | 'ON_HOLD' | 'PUBLISHED' | 'IN_DEPARTED' | 'COMPLETED' | 'CANCELLED';
export const TIMETABLE_STATUSES: TimetableStatus[] = [
  'DRAFT', 'ON_HOLD', 'PUBLISHED', 'IN_DEPARTED', 'COMPLETED', 'CANCELLED'
];

export type AssetAssignmentStatus =
  | 'PENDING' | 'CONFIRMED' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELED';

export type CrewAssignmentStatus =
  | 'PENDING' | 'ACKNOWLEDGED' | 'ON_DUTY' | 'COMPLETED' | 'CANCELED';

export type ConflictResolutionStatus = 'UNRESOLVED' | 'RESOLVED';

// ── Train ─────────────────────────────────────────────────────

export interface TrainRequest {
  number: string;
  operator: string;
  origin: string;
  destination: string;
}

export interface TrainResponse {
  id: number;
  number: string;
  operator: string;
  origin: string;
  destination: string;
  status: TrainStatus;
}

// ── Wagon ─────────────────────────────────────────────────────

export interface WagonRequest {
  type: WagonType;
  capacityTon: number;
  serialNumber: string;
}

export interface WagonResponse {
  id: number;
  type: WagonType;
  capacityTon: number;
  serialNumber: string;
  status: AssetOperationalStatus;
  wagonNumber:number
}

// ── Locomotive ────────────────────────────────────────────────

export interface LocomotiveRequest {
  model: string;
  capacityTon: number;
  serialNumber: string;
}

export interface LocomotiveResponse {
  id: number;
  model: string;
  capacityTon: number;
  serialNumber: string;
  status: AssetOperationalStatus;
  locomotiveNumber:number
}

// ── Timetable ─────────────────────────────────────────────────

export interface TimetableRequest {
  trainId: number;
  departureTime: string;   // ISO LocalDateTime — e.g. "2026-06-01T08:30:00"
  arrivalTime: string;
  pathCode: string;
}

export interface TimetableUpdateRequest {
  departureTime: string;
  arrivalTime: string;
  pathCode: string;
}

export interface TimetableResponse {
  id: number;
  departureTime: string;
  arrivalTime: string;
  pathCode: string;
  status: string;
  trainId: number;
}

export interface TimetableAssetsResponse {
  timetableId: number;
  trainId: number;
  departureTime: string;
  arrivalTime: string;
  status: TimetableStatus;
  wagons: WagonResponse[];
  locomotives: LocomotiveResponse[];
}



// ── Assignments ───────────────────────────────────────────────

export interface LocomotiveAssignmentRequest {
  timetableId: number;
  locomotiveId: number;
}

export interface LocomotiveAssignmentResponse {
  id: number;
  timetableId: number;
  locomotiveId: number;
  locomotiveModel: string;
  serialNumber: string;
  status: AssetAssignmentStatus;
}

export interface WagonAssignmentRequest {
  timetableId: number;
  bookingId: number;
  wagonId: number;
}

export interface WagonAssignmentResponse {
  id: number;
  wagonId: number;
  bookingId: number;
  timetableId: number;
  assetAssignmentStatus: AssetAssignmentStatus;
  wagonSerialNumber: string;
  wagonType: string;
}

/** Mirrors com.railflow.assetservice.dto.WagonAvailableResponse */
export interface WagonAvailableResponse {
  wagonId: number;
  serialNumber: string;
  wagonType: WagonType;
  currentYardId: number | null;
  currentSoltId: number | null;   // backend field name (typo for "Slot")
}

export interface CrewAssignmentRequest {
  timetableId: number;
  userId: number;
  crewRole: 'LOCOMOTIVE_ENGINEER' | 'MAINTENANCE_CREW' | 'YARD_MANAGER';
}

export interface CrewAssignmentResponse {
  id: number;
  timetableId: number;
  userId: number;
  userName: string;
  crewRole: string;
  status: CrewAssignmentStatus;
}

export interface CrewUserResponse {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
}

// ── Path conflict ─────────────────────────────────────────────

export interface PathConflictResponse {
  id: number;
  resolutionStatus: string;
  resolutionNote?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  detectedAt: string;
  timetableId1: number;
  pathCode1: string;
  departureTime1: string;
  timetableId2: number;
  pathCode2: string;
  departureTime2: string;
}

export interface ResolveConflictRequest {
  resolutionNote: string;
  newDepartureTime: string;
  newArrivalTime: string;
}
