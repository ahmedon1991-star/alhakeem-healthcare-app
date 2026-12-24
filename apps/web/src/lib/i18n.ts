import type { Locale, ToothCondition } from './types';

export const STATUS_LABELS: Record<string, { ar: string; en: string; tone: string }> = {
  PENDING: { ar: 'قيد الانتظار', en: 'Pending', tone: 'warn' },
  CONFIRMED: { ar: 'مؤكد', en: 'Confirmed', tone: 'info' },
  CHECKED_IN: { ar: 'وصل للعيادة', en: 'Checked In', tone: 'info' },
  IN_PROGRESS: { ar: 'داخل الغرفة', en: 'In Progress', tone: 'warn' },
  COMPLETED: { ar: 'مكتمل', en: 'Completed', tone: 'success' },
  CANCELLED: { ar: 'ملغى', en: 'Cancelled', tone: 'danger' },
  NO_SHOW: { ar: 'لم يحضر', en: 'No Show', tone: 'neutral' },
  PROPOSED: { ar: 'مقترحة', en: 'Proposed', tone: 'neutral' },
  APPROVED: { ar: 'معتمدة', en: 'Approved', tone: 'info' },
  OPEN: { ar: 'مفتوحة', en: 'Open', tone: 'warn' },
  ANSWERED: { ar: 'تم الرد', en: 'Answered', tone: 'success' },
  CLOSED: { ar: 'مغلقة', en: 'Closed', tone: 'neutral' },
  ROUTINE: { ar: 'عادية', en: 'Routine', tone: 'neutral' },
  URGENT: { ar: 'عاجلة', en: 'Urgent', tone: 'warn' },
  EMERGENCY: { ar: 'طارئة', en: 'Emergency', tone: 'danger' },
  ORDERED: { ar: 'تم الطلب', en: 'Ordered', tone: 'neutral' },
  IN_LAB: { ar: 'قيد التصنيع', en: 'In Lab', tone: 'info' },
  READY: { ar: 'جاهزة للتسليم', en: 'Ready', tone: 'success' },
  DELIVERED: { ar: 'تم التسليم', en: 'Delivered', tone: 'success' },
  UNPAID: { ar: 'غير مدفوعة', en: 'Unpaid', tone: 'danger' },
  PARTIAL: { ar: 'دفع جزئي', en: 'Partial', tone: 'warn' },
  PAID: { ar: 'مدفوعة', en: 'Paid', tone: 'success' },
};

export const TOOTH_CONDITIONS: Record<ToothCondition, { ar: string; en: string; color: string }> = {
  HEALTHY: { ar: 'سليم', en: 'Healthy', color: '#E8F4F2' },
  CARIES: { ar: 'تسوس', en: 'Caries', color: '#D9534F' },
  FILLED: { ar: 'حشوة', en: 'Filled', color: '#2B7BB9' },
  CROWN: { ar: 'تاج / تلبيسة', en: 'Crown', color: '#D49A2A' },
  ROOT_CANAL: { ar: 'علاج عصب', en: 'Root Canal', color: '#8C5A9A' },
  IMPLANT: { ar: 'زراعة', en: 'Implant', color: '#0B6E69' },
  MISSING: { ar: 'مفقود', en: 'Missing', color: '#9BA9A7' },
  EXTRACTION_NEEDED: { ar: 'يحتاج خلع', en: 'Extraction', color: '#A92A2A' },
  BRIDGE: { ar: 'جسر', en: 'Bridge', color: '#3E8E7E' },
};

export function formatSar(amount: number, locale: Locale): string {
  return locale === 'ar'
    ? `${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ر.س`
    : `SAR ${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}
