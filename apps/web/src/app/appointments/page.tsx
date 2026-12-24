'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { Modal } from '@/components/Modal';
import { DEMO_APPOINTMENTS, DEMO_DENTISTS, DEMO_SERVICES } from '@/lib/mock-data';
import type { Appointment, AppointmentStatus } from '@/lib/types';

const STATUSES: Array<'ALL' | AppointmentStatus> = [
  'ALL',
  'PENDING',
  'CONFIRMED',
  'CHECKED_IN',
  'IN_PROGRESS',
  'COMPLETED',
];

export default function AppointmentsPage() {
  const { locale, t } = useLanguage();
  const [appointments, setAppointments] = useState<Appointment[]>(DEMO_APPOINTMENTS);
  const [filter, setFilter] = useState<'ALL' | AppointmentStatus>('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [dentistId, setDentistId] = useState(DEMO_DENTISTS[0].id);
  const [serviceId, setServiceId] = useState(DEMO_SERVICES[0].id);
  const [date, setDate] = useState('2026-12-25');
  const [time, setTime] = useState('10:30');
  const [reason, setReason] = useState('');

  const filtered = filter === 'ALL' ? appointments : appointments.filter((a) => a.status === filter);

  const updateStatus = (id: string, status: AppointmentStatus) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const dentist = DEMO_DENTISTS.find((d) => d.id === dentistId)!;
    const service = DEMO_SERVICES.find((s) => s.id === serviceId)!;
    const next: Appointment = {
      id: `apt-${Date.now()}`,
      referenceCode: `APT-2026-${Math.floor(5000 + Math.random() * 4000)}`,
      patientNameAr: patientName || 'مريض جديد',
      patientNameEn: patientName || 'New Patient',
      phone: phone || '0500000000',
      dentistNameAr: dentist.nameAr,
      dentistNameEn: dentist.nameEn,
      serviceNameAr: service.nameAr,
      serviceNameEn: service.nameEn,
      chairAr: 'غرفة 1',
      chairEn: 'Room 1',
      date,
      time,
      durationMinutes: service.durationMinutes,
      status: 'CONFIRMED',
      reason: reason || t('زيارة مجدولة', 'Scheduled visit'),
    };
    setAppointments((prev) => [next, ...prev]);
    setPatientName('');
    setPhone('');
    setReason('');
    setModalOpen(false);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('إدارة المواعيد والجدول', 'Appointments & Schedule')}</h1>
          <p className="page-subtitle">
            {t(
              'متابعة حالة المرضى من الحجز حتى إتمام الجلسة مع منع تعارض الأطباء والكراسي.',
              'Track visits from booking to completion with automatic dentist & chair conflict prevention.',
            )}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} />
          <span>{t('موعد جديد', 'New Appointment')}</span>
        </button>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div className="filter-bar">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              className={`pill-btn ${filter === st ? 'active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st === 'ALL' ? t('الكل', 'All') : <StatusBadge status={st} />}
            </button>
          ))}
        </div>
      </div>

      <section className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('المرجع', 'Ref')}</th>
                <th>{t('التاريخ / الوقت', 'Date / Time')}</th>
                <th>{t('المريض', 'Patient')}</th>
                <th>{t('الطبيب / الغرفة', 'Dentist / Room')}</th>
                <th>{t('الإجراء', 'Service')}</th>
                <th>{t('الحالة', 'Status')}</th>
                <th>{t('تحديث سريع', 'Quick Action')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((apt) => (
                <tr key={apt.id}>
                  <td className="mono">{apt.referenceCode}</td>
                  <td className="mono">
                    <div style={{ fontWeight: 600 }}>{apt.time}</div>
                    <div className="muted">{apt.date}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{locale === 'ar' ? apt.patientNameAr : apt.patientNameEn}</div>
                    <div className="muted mono">{apt.phone}</div>
                  </td>
                  <td>
                    <div>{locale === 'ar' ? apt.dentistNameAr : apt.dentistNameEn}</div>
                    <div className="muted">{locale === 'ar' ? apt.chairAr : apt.chairEn}</div>
                  </td>
                  <td>
                    <div>{locale === 'ar' ? apt.serviceNameAr : apt.serviceNameEn}</div>
                    <div className="muted">{apt.durationMinutes} {t('دقيقة', 'min')}</div>
                  </td>
                  <td><StatusBadge status={apt.status} /></td>
                  <td>
                    <select
                      className="select"
                      style={{ minWidth: 138, padding: '6px 8px', fontSize: '0.82rem' }}
                      value={apt.status}
                      onChange={(e) => updateStatus(apt.id, e.target.value as AppointmentStatus)}
                      aria-label={t('تغيير الحالة', 'Change status')}
                    >
                      <option value="PENDING">{t('قيد الانتظار', 'Pending')}</option>
                      <option value="CONFIRMED">{t('مؤكد', 'Confirmed')}</option>
                      <option value="CHECKED_IN">{t('وصل للعيادة', 'Checked In')}</option>
                      <option value="IN_PROGRESS">{t('داخل الغرفة', 'In Progress')}</option>
                      <option value="COMPLETED">{t('مكتمل', 'Completed')}</option>
                      <option value="CANCELLED">{t('ملغى', 'Cancelled')}</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={modalOpen}
        title={t('حجز موعد جديد', 'Schedule New Appointment')}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleCreate} className="form-grid">
          <div className="field">
            <label htmlFor="apt-patient">{t('اسم المريض', 'Patient Name')}</label>
            <input id="apt-patient" className="input" required value={patientName} onChange={(e) => setPatientName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="apt-phone">{t('رقم الجوال', 'Phone')}</label>
            <input id="apt-phone" className="input" required placeholder="05XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="apt-dentist">{t('الطبيب', 'Dentist')}</label>
            <select id="apt-dentist" className="select" value={dentistId} onChange={(e) => setDentistId(e.target.value)}>
              {DEMO_DENTISTS.map((d) => (
                <option key={d.id} value={d.id}>{locale === 'ar' ? d.nameAr : d.nameEn}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="apt-service">{t('الخدمة', 'Service')}</label>
            <select id="apt-service" className="select" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              {DEMO_SERVICES.map((s) => (
                <option key={s.id} value={s.id}>{locale === 'ar' ? s.nameAr : s.nameEn}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="apt-date">{t('التاريخ', 'Date')}</label>
            <input id="apt-date" type="date" className="input" required value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="apt-time">{t('الوقت', 'Time')}</label>
            <input id="apt-time" type="time" className="input" required value={time} onChange={(e) => setTime(e.target.value)} />
          </div>
          <div className="field full">
            <label htmlFor="apt-reason">{t('سبب الزيارة / ملاحظات', 'Reason / Notes')}</label>
            <textarea id="apt-reason" className="textarea" value={reason} onChange={(e) => setReason(e.target.value)} />
          </div>
          <div className="field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              {t('إلغاء', 'Cancel')}
            </button>
            <button type="submit" className="btn btn-primary">{t('تأكيد الموعد', 'Confirm Appointment')}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
