export type Role = 'PATIENT' | 'DOCTOR' | 'HOSPITAL_STAFF' | 'ADMIN';
export type UrgencyLevel = 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED';
export type LanguageCode = 'en' | 'hi' | 'bn' | 'ta' | 'te' | 'mr';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  language: LanguageCode;
  abhaId?: string;
  patientId?: string;
  doctorId?: string;
  hospitalId?: string;
  hospitalName?: string;
}

export interface Hospital {
  id: string;
  name: string;
  tier: 'PHC' | 'CHC' | 'DISTRICT' | 'TERTIARY';
  address: string;
  lat: number;
  lng: number;
  phone: string;
  totalBeds: number;
  availableBeds: number;
  icuBeds: number;
  availableIcuBeds: number;
  oxygenBeds: number;
  availableOxygenBeds: number;
  equipments?: Equipment[];
  doctors?: Doctor[];
}

export interface Equipment {
  id: string;
  hospitalId: string;
  name: string;
  total: number;
  available: number;
  status: 'OPERATIONAL' | 'MAINTENANCE' | 'OUT_OF_SERVICE';
}

export interface Doctor {
  id: string;
  userId: string;
  hospitalId: string;
  name: string;
  specialization: string;
  schedule: string;
  isAvailable: boolean;
  hospital?: Hospital;
}

export interface TriageResult {
  urgencyLevel: UrgencyLevel;
  urgencyScore: number;
  suggestedSpecialty: string;
  summaryText: string;
  redFlagsDetected: string[];
  advisoryNotice: string;
  recommendedActions: string[];
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId?: string;
  hospitalId: string;
  date: string;
  timeSlot: string;
  urgencyLevel: UrgencyLevel;
  tokenNumber: number;
  status: 'WAITING' | 'IN_CONSULTATION' | 'COMPLETED' | 'CANCELLED';
  patient?: {
    user: { name: string; phone: string; abhaId?: string };
    triageAssessments?: { symptoms: string; urgencyScore: number }[];
  };
  hospital?: Hospital;
  doctor?: Doctor;
  createdAt: string;
}

export interface Referral {
  id: string;
  patientId: string;
  sourceHospitalId: string;
  targetHospitalId: string;
  urgencyLevel: UrgencyLevel;
  reason: string;
  status: 'PENDING' | 'ACCEPTED' | 'IN_TRANSIT' | 'COMPLETED' | 'REJECTED';
  matchScore: number;
  distanceKm: number;
  matchedSpecialist?: string;
  matchedEquipment?: string;
  notes?: string;
  patient?: { user: { name: string; phone: string; abhaId?: string } };
  sourceHospital?: Hospital;
  targetHospital?: Hospital;
  createdAt: string;
}

export interface MedicineReminder {
  id: string;
  patientId: string;
  medicineName: string;
  dosage: string;
  timeOfDay: string;
  frequency: string;
  isTaken: boolean;
}

export interface EmergencySOSAlert {
  id: string;
  patientId: string;
  lat: number;
  lng: number;
  address: string;
  status: 'ACTIVE' | 'RESPONDED' | 'RESOLVED';
  timestamp: string;
  patient?: { user: { name: string; phone: string } };
}

export interface OfflineQueueItem {
  id: string;
  type: 'TRIAGE' | 'APPOINTMENT' | 'MEDICINE_LOG';
  payload: any;
  timestamp: string;
}
