'use client';

import React from 'react';
import { Clock, MapPin, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { DEMO_DENTISTS } from '@/lib/mock-data';
import { formatSar } from '@/lib/i18n';

export default function DentistsPage() {
  const { locale, t } = useLanguage();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('الأطباء والمناوبات', 'Dentists & Shifts')}</h1>
          <p className="page-subtitle">
            {t(
              'الكادر الطبي المرخّص من الهيئة السعودية للتخصصات الصحية وجداول المناوبات.',
              'SCFHS-licensed dental specialists, consultation fees, and shift schedules.',
            )}
          </p>
        </div>
      </div>

      <div className="grid-3">
        {DEMO_DENTISTS.map((doc) => (
          <article key={doc.id} className="card stack-sm">
            <div>
              <h2 style={{ margin: 0, fontSize: '1.12rem' }}>
                {locale === 'ar' ? doc.nameAr : doc.nameEn}
              </h2>
              <div style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.88rem', marginTop: 2 }}>
                {locale === 'ar' ? doc.specialtyAr : doc.specialtyEn}
              </div>
            </div>
            <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={15} />
              <span className="mono">{doc.licenseNumber}</span>
            </div>
            <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={15} />
              <span>{locale === 'ar' ? doc.branchAr : doc.branchEn}</span>
            </div>
            <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={15} />
              <span>{doc.workingDays} · <span className="mono">{doc.shiftStart}–{doc.shiftEnd}</span></span>
            </div>
            <div className="row-between" style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <span className="muted">{t('رسوم الاستشارة', 'Consultation Fee')}</span>
              <strong className="mono" style={{ color: 'var(--primary)' }}>{formatSar(doc.consultationFee, locale)}</strong>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
