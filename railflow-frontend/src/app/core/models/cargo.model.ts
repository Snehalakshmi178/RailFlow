/* =============================================================
   Cargo-service models — mirror DTOs in
   com.railflow.cargoservice.dto and enums.*
   ============================================================= */

// ── Enums ─────────────────────────────────────────────────────

export type CargoType =
  | 'LIQUID' | 'HAZARDOUS' | 'DRY_BULK' | 'CONTAINER'
  | 'HEAVY_MACHINERY' | 'REFRIGERATED' | 'STEEL' | 'TIMBER';

export const CARGO_TYPES: CargoType[] = [
  'LIQUID', 'HAZARDOUS', 'DRY_BULK', 'CONTAINER',
  'HEAVY_MACHINERY', 'STEEL', 'TIMBER'
];

export type BookingStatus =
  | 'PENDING' | 'CONFIRMED' | 'ASSIGNED' | 'IN_TRANSIT' | 'CANCELLED' | 'COMPLETED';

export const BOOKING_STATUSES: BookingStatus[] = [
  'PENDING', 'CONFIRMED', 'ASSIGNED', 'IN_TRANSIT', 'CANCELLED', 'COMPLETED'
];

export type ManifestStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export const MANIFEST_STATUSES: ManifestStatus[] = ['DRAFT', 'PUBLISHED', 'ARCHIVED'];

export type ManifestBookingStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELED';

// ── Booking ───────────────────────────────────────────────────

export interface BookingRequest {
  origin: string;
  destination: string;
  cargoType: CargoType;
  weightTon: number;
}

export interface BookingResponse {
  id: number;
  origin: string;
  destination: string;
  cargoType: string;
  weightTon: number;
  status: string;
  createdAt: string;
  userId: number;
  userName: string;
}

// ── Manifest ──────────────────────────────────────────────────

export interface ManifestRequest {
  timetableId: number;
}

export interface ManifestResponse {
  id: number;
  timetableId: number;
  pathCode: string;
  departureTime: string;
  createdBy: string;
  createdAt: string;
  status: ManifestStatus;
}

export interface AddBookingToManifestRequest {
  bookingId: number;
  manifestId: number;
}

export interface ManifestStatusRequest {
  status: ManifestStatus;
}

export interface ManifestBookingResponse {
  id: number;
  manifestId: number;
  bookingId: number;
  origin: string;
  destination: string;
  cargoType: string;
  status: ManifestBookingStatus;
}
