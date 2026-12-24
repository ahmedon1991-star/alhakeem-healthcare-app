export type Locale = 'ar' | 'en';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export type ToothCondition =
  | 'HEALTHY'
  | 'CARIES'
  | 'FILLED'
  | 'CROWN'
  | 'ROOT_CANAL'
  | 'IMPLANT'
  | 'MISSING'
  | 'EXTRACTION_NEEDED'
  | 'BRIDGE';

export interface Dentist {
  id: string;
  nameAr: string;
  nameEn: string;
  specialtyAr: string;
  specialtyEn: string;
  licenseNumber: string;
  branchAr: string;
  branchEn: string;
  consultationFee: number;
  yearsExperience: number;
  shiftStart: string;
  shiftEnd: string;
  workingDays: string;
}

export interface DentalService {
  id: string;
  code: string;
  categoryAr: string;
  categoryEn: string;
  nameAr: string;
  nameEn: string;
  durationMinutes: number;
  price: number;
}

export interface Patient {
  id: string;
  fileNumber: string;
  fullNameAr: string;
  fullNameEn: string;
  phone: string;
  gender: 'MALE' | 'FEMALE';
  bloodGroup: string;
  allergies: string;
  insuranceProvider: string;
  insurancePolicyNo: string;
  lastVisit: string;
  teeth: Record<number, ToothCondition>;
}

export interface Appointment {
  id: string;
  referenceCode: string;
  patientNameAr: string;
  patientNameEn: string;
  phone: string;
  dentistNameAr: string;
  dentistNameEn: string;
  serviceNameAr: string;
  serviceNameEn: string;
  chairAr: string;
  chairEn: string;
  date: string;
  time: string;
  durationMinutes: number;
  status: AppointmentStatus;
  reason: string;
}

export interface TreatmentPlan {
  id: string;
  code: string;
  patientNameAr: string;
  patientNameEn: string;
  dentistNameAr: string;
  dentistNameEn: string;
  titleAr: string;
  titleEn: string;
  status: 'PROPOSED' | 'APPROVED' | 'IN_PROGRESS' | 'COMPLETED';
  totalCost: number;
  completedSessions: number;
  totalSessions: number;
  teeth: number[];
}

export interface ConsultationMessage {
  id: string;
  sender: 'PATIENT' | 'DENTIST';
  authorAr: string;
  authorEn: string;
  body: string;
  time: string;
}

export interface Consultation {
  id: string;
  reference: string;
  patientNameAr: string;
  patientNameEn: string;
  subject: string;
  urgency: 'ROUTINE' | 'URGENT' | 'EMERGENCY';
  status: 'OPEN' | 'ANSWERED' | 'CLOSED';
  updatedAt: string;
  messages: ConsultationMessage[];
}

export interface Prescription {
  id: string;
  code: string;
  patientNameAr: string;
  patientNameEn: string;
  dentistNameAr: string;
  dentistNameEn: string;
  diagnosis: string;
  medication: string;
  dosage: string;
  durationDays: number;
  issuedAt: string;
}

export interface LabOrder {
  id: string;
  code: string;
  patientNameAr: string;
  patientNameEn: string;
  labName: string;
  caseType: string;
  toothNumbers: string;
  shade: string;
  dueDate: string;
  cost: number;
  status: 'ORDERED' | 'IN_LAB' | 'READY' | 'DELIVERED';
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientNameAr: string;
  patientNameEn: string;
  subtotal: number;
  discount: number;
  vatAmount: number;
  total: number;
  paidAmount: number;
  status: 'UNPAID' | 'PARTIAL' | 'PAID';
  method: string;
  insuranceProvider?: string;
  issuedAt: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  nameAr: string;
  nameEn: string;
  category: string;
  unit: string;
  quantity: number;
  reorderLevel: number;
  unitCost: number;
  supplier: string;
  expiryDate: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  role: string;
  action: string;
  entity: string;
  timestamp: string;
}
