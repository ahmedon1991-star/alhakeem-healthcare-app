'use client';

import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CalendarDays,
  MessageSquareHeart,
  Receipt,
  Users,
} from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import {
  DEMO_APPOINTMENTS,
  DEMO_CONSULTATIONS,
  DEMO_INVENTORY,
  DEMO_INVOICES,
  DEMO_PATIENTS,
} from '@/lib/mock-data';
import { formatSar } from '@/lib/i18n';

export default function DashboardPage() {
  const { locale, t } = useLanguage();
  const totalCollected = DEMO_INVOICES.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const openConsults = DEMO_CONSULTATIONS.filter((c) => c.status === 'OPEN').length;
  const lowStock = DEMO_INVENTORY.filter((item) => item.quantity <= item.reorderLevel);

  return (
    <div>
      <div className="hero-banner">
        <img src="/images/clinic-hero.jpg" alt={t('عيادة الحكيم لطب الأسنان', 'Al-Hakeem Dental Clinic')} />
        <div className="hero-scrim" />
        <div className="hero-body">
          <h2>{t('مرحباً بك في عيادة الحكيم لطب الأسنان', 'Welcome to Al-Hakeem Dental Clinic')}</h2>
          <p>
            {t(
              'إدارة شاملة للمواعيد، الاستشارات عن بُعد، مخطط الأسنان التفاعلي (FDI)، خطط العلاج، الفوترة بضريبة 15%، والمخزون في منصة واحدة.',
              'Unified scheduling, tele-dentistry consultations, interactive FDI odontogram charting, treatment plans, VAT 15% billing, and inventory.',
            )}
          </p>
          <div className="filter-bar">
            <Link href="/booking" className="btn btn-primary">
              {t('فتح بوابة الحجز للمرضى', 'Open Patient Booking')}
            </Link>
            <Link
              href="/patients"
              className="btn btn-secondary"
              style={{ background: 'rgba(255,255,255,0.92)', borderColor: 'transparent' }}
            >
              {t('مخطط الأسنان التفاعلي', 'Interactive Odontogram')}
            </Link>
          </div>
        </div>
      </div>

      <div className="demo-banner">
        <span>
          {t(
            'وضع المعاينة التفاعلية نشط — تتصل الواجهة تلقائياً بخادم API عند تشغيل docker compose أو apps/api.',
            'Interactive preview mode active — connects automatically to the backend API once docker compose or apps/api is running.',
          )}
        </span>
      </div>

      <div className="grid-4" style={{ marginBottom: 22 }}>
        <StatCard
          label={t('مواعيد اليوم', "Today's Appointments")}
          value={DEMO_APPOINTMENTS.length}
          hint={t('3 غرف نشطة الآن', '3 active dental chairs')}
          icon={<CalendarDays size={20} />}
        />
        <StatCard
          label={t('المرضى المسجلون', 'Registered Patients')}
          value={DEMO_PATIENTS.length}
          hint={t('ملفات إلكترونية مكتملة', 'Complete dental EMR')}
          icon={<Users size={20} />}
        />
        <StatCard
          label={t('استشارات تنتظر الرد', 'Open Consultations')}
          value={openConsults}
          hint={t('الأولوية: عاجلة', 'Priority: Urgent')}
          icon={<MessageSquareHeart size={20} />}
        />
        <StatCard
          label={t('الإيرادات المحصّلة', 'Collected Revenue')}
          value={formatSar(totalCollected, locale)}
          hint={t('شاملة ضريبة 15%', 'Incl. 15% VAT')}
          icon={<Receipt size={20} />}
        />
      </div>

      <div className="grid-main-side">
        <section className="card">
          <div className="card-header">
            <h3 className="section-title" style={{ margin: 0 }}>
              {t('جدول مواعيد اليوم', "Today's Schedule")}
            </h3>
            <Link href="/appointments" className="btn btn-secondary btn-sm">
              {t('عرض الكل', 'View All')}
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('الوقت', 'Time')}</th>
                  <th>{t('المريض', 'Patient')}</th>
                  <th>{t('الخدمة', 'Service')}</th>
                  <th>{t('الطبيب', 'Dentist')}</th>
                  <th>{t('الحالة', 'Status')}</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_APPOINTMENTS.map((apt) => (
                  <tr key={apt.id}>
                    <td className="mono" style={{ fontWeight: 600 }}>{apt.time}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{locale === 'ar' ? apt.patientNameAr : apt.patientNameEn}</div>
                      <div className="muted mono">{apt.referenceCode}</div>
                    </td>
                    <td>{locale === 'ar' ? apt.serviceNameAr : apt.serviceNameEn}</td>
                    <td>{locale === 'ar' ? apt.dentistNameAr : apt.dentistNameEn}</td>
                    <td><StatusBadge status={apt.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="stack-md">
          <div className="card">
            <div className="card-header">
              <h3 className="section-title" style={{ margin: 0 }}>
                {t('تنبيهات المخزون الحرجة', 'Low Stock Alerts')}
              </h3>
              <AlertTriangle size={18} color="#b56d00" />
            </div>
            <div className="stack-sm">
              {lowStock.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: '#fdf4e3',
                    border: '1px solid #f2dfb3',
                  }}
                >
                  <div className="row-between">
                    <strong style={{ fontSize: '0.88rem' }}>
                      {locale === 'ar' ? item.nameAr : item.nameEn}
                    </strong>
                    <span className="badge badge-warn mono">{item.quantity} / {item.reorderLevel}</span>
                  </div>
                  <div className="muted" style={{ marginTop: 3 }}>
                    {t('المورد:', 'Supplier:')} {item.supplier}
                  </div>
                </div>
              ))}
              <Link href="/inventory" className="btn btn-secondary btn-sm" style={{ marginTop: 4 }}>
                {t('إدارة المخزون', 'Manage Inventory')}
              </Link>
            </div>
          </div>

          <div className="card">
            <h3 className="section-title">{t('الاستشارات السريعة', 'Recent Tele-Consultations')}</h3>
            <div className="stack-sm">
              {DEMO_CONSULTATIONS.map((c) => (
                <Link
                  key={c.id}
                  href="/consultations"
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    display: 'block',
                  }}
                >
                  <div className="row-between" style={{ marginBottom: 4 }}>
                    <strong style={{ fontSize: '0.86rem' }}>
                      {locale === 'ar' ? c.patientNameAr : c.patientNameEn}
                    </strong>
                    <StatusBadge status={c.urgency} />
                  </div>
                  <div className="muted">{c.subject}</div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
