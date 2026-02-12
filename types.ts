
export enum UserRole {
  ADMIN = 'Admin',
  STAFF = 'Staff',
  THERAPIST = 'Therapist'
}

export interface User {
  id: string;
  username: string;
  role: UserRole;
  displayName: string;
}

export enum TherapyCategory {
  PSYCHOLOGY = 'Psychology',
  OCCUPATIONAL = 'OccupationalTherapy',
  RTMS = 'rTMS'
}

export interface TreatmentItem {
  id: string;
  name: string;
  category: TherapyCategory;
  defaultPrice: number;
  defaultFee: number;
  isGroup: boolean;
}

export enum AppointmentStatus {
  SCHEDULED = 'Scheduled',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
  LEAVE = 'Leave'
}

export interface Appointment {
  id: string;
  patientName: string;
  therapistId: string;
  therapistName: string;
  date: string; // ISO String (YYYY-MM-DD)
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: TherapyCategory;
  treatmentItemId: string; // Added to link to item definition
  treatmentItem: string;
  patientPrice: number;
  therapistFee: number;
  isGroupTherapy: boolean;
  status: AppointmentStatus;
  room?: string;
  notes?: string;
  lastUpdated?: number;
}

export interface Therapist {
  id: string;
  name: string;
  category: TherapyCategory[];
  color: string;
  baseSalary?: number;
}

export interface ClinicDataSnapshot {
  appointments: Appointment[];
  therapists: Therapist[];
  treatmentItems: TreatmentItem[];
  lastSync: number;
}
