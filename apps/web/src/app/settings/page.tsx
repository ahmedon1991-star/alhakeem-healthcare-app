'use client';

import React from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import { DEMO_AUDIT_LOGS } from '@/lib/mock-data';

const ROLES = [
  { role: 'ADMIN', ar: 'مدير النظام', en: 'Administrator', access: 'كامل الصلاحيات والإعدادات والتدقيق' },
  { role: 'DENTIST', ar: 'طبيب أسنان', en: 'Dentist', access: 'المرضى، مخطط الأسنان، الخطط، الاستشارات، الوصفات' },
  { role: 'RECEPTIONIST', ar: 'موظف استقبال', en: 'Receptionist', access: 'المواعيد، تسجيل المرضى، الفواتير الأولية' },
  { role: 'ACCOUNTANT', ar: 'محاسب', en: 'Accountant', access: 'الفواتير، المدفوعات، ضريبة 15%، التأمين' },
  { role: 'PATIENT', ar: 'مريض', en: 'Patient', access: 'حجز المواعيد، الاستشارات، عرض ملفه وفواتيره' },
];

export default function SettingsPage() {
  const { locale, t } = useLanguage();

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">{t('الإعدادات والصلاحيات وسجل التدقيق', 'Settings, RBAC & Audit Log')}</h1>
          <p className="page-subtitle">
            {t(
              'إعدادات الفروع وضريبة القيمة المضافة ونظام الصلاحيات ومتابعة العمليات الحساسة.',
              'Clinic configuration, VAT settings, role-based access control, and security audit logs.',
            )}
          </p>
        </div>
      </div>

      <section className="grid-2">
        <div className="card stack-sm">
          <h3 className="section-title" style={{ margin: 0 }}>{t('إعدادات العيادة الأساسية', 'Clinic Configuration')}</h3>
          <div className="row-between"><span className="muted">{t('اسم المنشأة', 'Clinic Name')}</span><strong>{t('عيادة الحكيم لطب الأسنان', 'Al-Hakeem Dental Clinic')}</strong></div>
          <div className="row-between"><span className="muted">{t('الفرع الرئيسي', 'Main Branch')}</span><strong>{t('حي العليا - الرياض', 'Olaya - Riyadh')}</strong></div>
          <div className="row-between"><span className="muted">{t('العملة', 'Currency')}</span><strong className="mono">SAR</strong></div>
          <div className="row-between"><span className="muted">{t('ضريبة القيمة المضافة', 'VAT Rate')}</span><strong className="mono">15%</strong></div>
          <div className="row-between"><span className="muted">{t('الامتثال', 'Compliance')}</span><span className="badge badge-success">PDPL Ready</span></div>
        </div>

        <div className="card stack-sm">
          <h3 className="section-title" style={{ margin: 0 }}>{t('أدوار الصلاحيات (RBAC)', 'RBAC Roles')}</h3>
          {ROLES.map((r) => (
            <div key={r.role} className="row-between" style={{ paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
              <div>
                <strong>{locale === 'ar' ? r.ar : r.en}</strong>
                <div className="muted">{r.access}</div>
              </div>
              <span className="badge badge-neutral mono">{r.role}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h3 className="section-title">{t('سجل التدقيق الأمني (Audit Log)', 'Security Audit Log')}</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('الوقت', 'Timestamp')}</th>
                <th>{t('المستخدم', 'Actor')}</th>
                <th>{t('الدور', 'Role')}</th>
                <th>{t('العملية', 'Action')}</th>
                <th>{t('الكيان', 'Entity')}</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_AUDIT_LOGS.map((log) => (
                <tr key={log.id}>
                  <td className="mono">{log.timestamp}</td>
                  <td style={{ fontWeight: 600 }}>{log.actor}</td>
                  <td><span className="badge badge-neutral mono">{log.role}</span></td>
                  <td className="mono">{log.action}</td>
                  <td className="mono">{log.entity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
