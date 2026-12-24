'use client';

import React from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { DEMO_LAB_ORDERS, DEMO_PRESCRIPTIONS } from '@/lib/mock-data';
import { formatSar } from '@/lib/i18n';

export default function LabPharmacyPage() {
  const { locale, t } = useLanguage();

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">{t('الوصفات الطبية ومعمل الأسنان', 'Prescriptions & Dental Lab Orders')}</h1>
          <p className="page-subtitle">
            {t(
              'إصدار الوصفات الدوائية وتتبع حالات التيجان والتركيبات لدى المعامل الخارجية.',
              'Manage dental prescriptions and track external prosthodontic lab cases.',
            )}
          </p>
        </div>
      </div>

      <section className="card">
        <h3 className="section-title">{t('طلبات معمل الأسنان', 'Dental Lab Cases')}</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('الرمز', 'Code')}</th>
                <th>{t('المريض', 'Patient')}</th>
                <th>{t('المعمل', 'Lab Name')}</th>
                <th>{t('نوع الحالة', 'Case Type')}</th>
                <th>{t('الأسنان / اللون', 'Teeth / Shade')}</th>
                <th>{t('موعد التسليم', 'Due Date')}</th>
                <th>{t('التكلفة', 'Cost')}</th>
                <th>{t('الحالة', 'Status')}</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_LAB_ORDERS.map((order) => (
                <tr key={order.id}>
                  <td className="mono">{order.code}</td>
                  <td style={{ fontWeight: 600 }}>{locale === 'ar' ? order.patientNameAr : order.patientNameEn}</td>
                  <td>{order.labName}</td>
                  <td>{order.caseType}</td>
                  <td className="mono">#{order.toothNumbers} · {order.shade}</td>
                  <td className="mono">{order.dueDate}</td>
                  <td className="mono">{formatSar(order.cost, locale)}</td>
                  <td><StatusBadge status={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h3 className="section-title">{t('الوصفات الطبية الصادرة', 'Issued Prescriptions')}</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('رقم الوصفة', 'Rx #')}</th>
                <th>{t('المريض', 'Patient')}</th>
                <th>{t('الطبيب', 'Dentist')}</th>
                <th>{t('التشخيص', 'Diagnosis')}</th>
                <th>{t('الدواء', 'Medication')}</th>
                <th>{t('الجرعة والمدة', 'Dosage & Duration')}</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_PRESCRIPTIONS.map((rx) => (
                <tr key={rx.id}>
                  <td className="mono">{rx.code}</td>
                  <td style={{ fontWeight: 600 }}>{locale === 'ar' ? rx.patientNameAr : rx.patientNameEn}</td>
                  <td>{locale === 'ar' ? rx.dentistNameAr : rx.dentistNameEn}</td>
                  <td>{rx.diagnosis}</td>
                  <td style={{ fontWeight: 600 }}>{rx.medication}</td>
                  <td>{rx.dosage} · <span className="mono">{rx.durationDays} {t('أيام', 'days')}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
