'use client';

import React from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { DEMO_SERVICES, DEMO_TREATMENTS } from '@/lib/mock-data';
import { formatSar } from '@/lib/i18n';

export default function TreatmentsPage() {
  const { locale, t } = useLanguage();

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">{t('خطط العلاج ودليل الخدمات', 'Treatment Plans & Service Catalog')}</h1>
          <p className="page-subtitle">
            {t(
              'متابعة مراحل العلاج المعتمدة وتكلفة كل خطة مرتبطة بأرقام الأسنان.',
              'Track multi-session dental treatment plans linked to FDI tooth numbers and standard pricing.',
            )}
          </p>
        </div>
      </div>

      <section className="grid-3">
        {DEMO_TREATMENTS.map((plan) => {
          const pct = Math.round((plan.completedSessions / plan.totalSessions) * 100);
          return (
            <article key={plan.id} className="card stack-sm">
              <div className="row-between">
                <span className="mono muted">{plan.code}</span>
                <StatusBadge status={plan.status} />
              </div>
              <h3 style={{ margin: 0, fontSize: '1rem' }}>
                {locale === 'ar' ? plan.titleAr : plan.titleEn}
              </h3>
              <div className="muted">
                {locale === 'ar' ? plan.patientNameAr : plan.patientNameEn} ·{' '}
                {locale === 'ar' ? plan.dentistNameAr : plan.dentistNameEn}
              </div>
              <div className="filter-bar">
                {plan.teeth.map((n) => (
                  <span key={n} className="badge badge-neutral mono">#{n}</span>
                ))}
              </div>
              <div>
                <div className="row-between muted" style={{ marginBottom: 5 }}>
                  <span>{t('تقدم الجلسات', 'Session Progress')}</span>
                  <span className="mono">{plan.completedSessions} / {plan.totalSessions} ({pct}%)</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <div className="row-between" style={{ paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                <span className="muted">{t('التكلفة التقديرية', 'Estimated Cost')}</span>
                <strong className="mono" style={{ color: 'var(--primary)' }}>{formatSar(plan.totalCost, locale)}</strong>
              </div>
            </article>
          );
        })}
      </section>

      <section className="card">
        <h3 className="section-title">{t('دليل الخدمات والأسعار المعتمدة', 'Dental Services & Price List')}</h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('الرمز', 'Code')}</th>
                <th>{t('التصنيف', 'Category')}</th>
                <th>{t('الخدمة', 'Service')}</th>
                <th>{t('المدة', 'Duration')}</th>
                <th>{t('السعر (قبل الضريبة)', 'Price (Excl. VAT)')}</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_SERVICES.map((srv) => (
                <tr key={srv.id}>
                  <td className="mono">{srv.code}</td>
                  <td>{locale === 'ar' ? srv.categoryAr : srv.categoryEn}</td>
                  <td style={{ fontWeight: 600 }}>{locale === 'ar' ? srv.nameAr : srv.nameEn}</td>
                  <td className="mono">{srv.durationMinutes} {t('دقيقة', 'min')}</td>
                  <td className="mono" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    {formatSar(srv.price, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
