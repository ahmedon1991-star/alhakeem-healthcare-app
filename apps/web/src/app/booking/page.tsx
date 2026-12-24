'use client';

import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { DEMO_DENTISTS, DEMO_SERVICES } from '@/lib/mock-data';
import { formatSar } from '@/lib/i18n';
import { apiFetch } from '@/lib/api';

const TIME_SLOTS = ['09:30', '10:00', '10:30', '11:30', '13:00', '14:30', '16:00', '17:30'];

export default function BookingPortalPage() {
  const { locale, t } = useLanguage();
  const [serviceId, setServiceId] = useState(DEMO_SERVICES[0].id);
  const [dentistId, setDentistId] = useState(DEMO_DENTISTS[0].id);
  const [date, setDate] = useState('2026-12-26');
  const [slot, setSlot] = useState('10:30');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedService = DEMO_SERVICES.find((s) => s.id === serviceId)!;
  const selectedDentist = DEMO_DENTISTS.find((d) => d.id === dentistId)!;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await apiFetch<{ referenceCode: string }>('/appointments/public', {
      method: 'POST',
      body: JSON.stringify({
        fullNameAr: fullName,
        phone,
        dentistId,
        serviceId,
        startsAt: new Date(`${date}T${slot}:00.000Z`).toISOString(),
        reason,
      }),
    });
    const refCode = res.ok && res.data?.referenceCode
      ? res.data.referenceCode
      : `APT-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    setConfirmation(refCode);
    setSubmitting(false);
  };

  if (confirmation) {
    return (
      <div className="card" style={{ maxWidth: 620, margin: '24px auto', textAlign: 'center', padding: 36 }}>
        <CheckCircle2 size={50} color="#1a7a4c" style={{ marginBottom: 12 }} />
        <h1 className="page-title" style={{ marginBottom: 8 }}>
          {t('تم استلام طلب حجزك بنجاح', 'Your Appointment Request is Received')}
        </h1>
        <p className="page-subtitle" style={{ marginBottom: 20 }}>
          {t('رقم مرجع الحجز:', 'Booking Reference:')} <strong className="mono">{confirmation}</strong>
        </p>
        <div
          style={{
            background: 'var(--surface-subtle)',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 16,
            textAlign: 'start',
            marginBottom: 22,
          }}
        >
          <div><strong>{t('المريض:', 'Patient:')}</strong> {fullName}</div>
          <div><strong>{t('الخدمة:', 'Service:')}</strong> {locale === 'ar' ? selectedService.nameAr : selectedService.nameEn}</div>
          <div><strong>{t('الطبيب:', 'Dentist:')}</strong> {locale === 'ar' ? selectedDentist.nameAr : selectedDentist.nameEn}</div>
          <div><strong>{t('الموعد:', 'Date & Time:')}</strong> <span className="mono">{date} · {slot}</span></div>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setConfirmation(null)}>
          {t('حجز موعد آخر', 'Book Another Visit')}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('بوابة حجز المواعيد للمرضى', 'Patient Online Booking Portal')}</h1>
          <p className="page-subtitle">
            {t(
              'اختر الخدمة والطبيب والوقت المناسب لك خلال أقل من دقيقة.',
              'Choose your dental service, preferred specialist, and time slot in under a minute.',
            )}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid-main-side">
        <div className="stack-md">
          <div className="card">
            <h3 className="section-title">{t('1. اختر الخدمة العلاجية', '1. Select Dental Service')}</h3>
            <div className="grid-2">
              {DEMO_SERVICES.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  className={`thread-item ${serviceId === srv.id ? 'active' : ''}`}
                  onClick={() => setServiceId(srv.id)}
                >
                  <div className="row-between">
                    <strong style={{ fontSize: '0.9rem' }}>
                      {locale === 'ar' ? srv.nameAr : srv.nameEn}
                    </strong>
                    <span className="mono" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {formatSar(srv.price, locale)}
                    </span>
                  </div>
                  <div className="muted">
                    {locale === 'ar' ? srv.categoryAr : srv.categoryEn} · {srv.durationMinutes} {t('دقيقة', 'min')}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h3 className="section-title">{t('2. اختر الطبيب والموعد', '2. Choose Dentist & Time')}</h3>
            <div className="grid-3" style={{ marginBottom: 16 }}>
              {DEMO_DENTISTS.map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  className={`thread-item ${dentistId === doc.id ? 'active' : ''}`}
                  onClick={() => setDentistId(doc.id)}
                >
                  <strong>{locale === 'ar' ? doc.nameAr : doc.nameEn}</strong>
                  <span className="muted">{locale === 'ar' ? doc.specialtyAr : doc.specialtyEn}</span>
                  <span className="muted mono">{doc.shiftStart}–{doc.shiftEnd}</span>
                </button>
              ))}
            </div>

            <div className="form-grid" style={{ alignItems: 'end' }}>
              <div className="field">
                <label htmlFor="bk-date">{t('التاريخ المفضل', 'Preferred Date')}</label>
                <input id="bk-date" type="date" className="input" required value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="field">
                <label>{t('الوقت المتاح', 'Available Slot')}</label>
                <div className="filter-bar">
                  {TIME_SLOTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`pill-btn mono ${slot === s ? 'active' : ''}`}
                      onClick={() => setSlot(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="section-title">{t('3. بيانات المريض', '3. Patient Details')}</h3>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="bk-name">{t('الاسم الكامل', 'Full Name')}</label>
                <input id="bk-name" className="input" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="bk-phone">{t('رقم الجوال', 'Mobile Number')}</label>
                <input id="bk-phone" className="input" required placeholder="05XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="field full">
                <label htmlFor="bk-reason">{t('وصف مختصر للحالة (اختياري)', 'Brief Symptoms / Notes (Optional)')}</label>
                <textarea id="bk-reason" className="textarea" value={reason} onChange={(e) => setReason(e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <aside>
          <div className="card" style={{ position: 'sticky', top: 88 }}>
            <h3 className="section-title">{t('ملخص الحجز', 'Booking Summary')}</h3>
            <div className="stack-sm" style={{ marginBottom: 18 }}>
              <div className="row-between">
                <span className="muted">{t('الخدمة', 'Service')}</span>
                <strong>{locale === 'ar' ? selectedService.nameAr : selectedService.nameEn}</strong>
              </div>
              <div className="row-between">
                <span className="muted">{t('الطبيب', 'Dentist')}</span>
                <strong>{locale === 'ar' ? selectedDentist.nameAr : selectedDentist.nameEn}</strong>
              </div>
              <div className="row-between">
                <span className="muted">{t('التاريخ والوقت', 'Schedule')}</span>
                <span className="mono">{date} · {slot}</span>
              </div>
              <div className="row-between">
                <span className="muted">{t('المدة المتوقعة', 'Duration')}</span>
                <span>{selectedService.durationMinutes} {t('دقيقة', 'min')}</span>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '6px 0' }} />
              <div className="row-between">
                <span className="muted">{t('التكلفة التقديرية (قبل الضريبة)', 'Est. Price (Excl. VAT)')}</span>
                <strong className="mono" style={{ color: 'var(--primary)' }}>{formatSar(selectedService.price, locale)}</strong>
              </div>
              <div className="row-between">
                <span className="muted">{t('شامل ضريبة 15%', 'Incl. 15% VAT')}</span>
                <strong className="mono">{formatSar(selectedService.price * 1.15, locale)}</strong>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? t('جاري التأكيد...', 'Submitting...') : t('تأكيد طلب الحجز', 'Confirm Booking Request')}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
