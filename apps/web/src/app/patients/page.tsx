'use client';

import React, { useState } from 'react';
import { AlertCircle, Search } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { Odontogram } from '@/components/Odontogram';
import { DEMO_PATIENTS } from '@/lib/mock-data';
import type { Patient, ToothCondition } from '@/lib/types';

export default function PatientsPage() {
  const { locale, t } = useLanguage();
  const [patients, setPatients] = useState<Patient[]>(DEMO_PATIENTS);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(DEMO_PATIENTS[0].id);

  const filtered = patients.filter(
    (p) =>
      p.fullNameAr.includes(query) ||
      p.fullNameEn.toLowerCase().includes(query.toLowerCase()) ||
      p.phone.includes(query) ||
      p.fileNumber.toLowerCase().includes(query.toLowerCase()),
  );
  const activePatient = patients.find((p) => p.id === selectedId) ?? patients[0];

  const handleToothChange = (toothNumber: number, condition: ToothCondition) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === activePatient.id
          ? { ...p, teeth: { ...p.teeth, [toothNumber]: condition } }
          : p,
      ),
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('سجل المرضى ومخطط الأسنان', 'Patients EMR & Dental Chart')}</h1>
          <p className="page-subtitle">
            {t(
              'الملف الصحي الإلكتروني مع تنبيهات الحساسية ومخطط FDI التفاعلي لـ 32 سناً.',
              'Electronic dental records with allergy alerts and interactive 32-tooth FDI odontogram.',
            )}
          </p>
        </div>
      </div>

      <div className="chat-layout">
        <div className="card">
          <div style={{ position: 'relative', marginBottom: 14 }}>
            <Search size={16} style={{ position: 'absolute', top: 11, insetInlineStart: 12, color: 'var(--ink-muted)' }} />
            <input
              className="input"
              style={{ paddingInlineStart: 36 }}
              placeholder={t('بحث بالاسم أو الجوال أو رقم الملف...', 'Search name, phone, or file #...')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="stack-sm">
            {filtered.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`thread-item ${p.id === activePatient.id ? 'active' : ''}`}
                onClick={() => setSelectedId(p.id)}
              >
                <div className="row-between">
                  <strong>{locale === 'ar' ? p.fullNameAr : p.fullNameEn}</strong>
                  <span className="badge badge-neutral mono">{p.bloodGroup}</span>
                </div>
                <div className="muted mono">{p.fileNumber} · {p.phone}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="stack-md">
          <div className="card">
            <div className="row-between" style={{ flexWrap: 'wrap', marginBottom: 14 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                  {locale === 'ar' ? activePatient.fullNameAr : activePatient.fullNameEn}
                </h2>
                <div className="muted mono">
                  {activePatient.fileNumber} · {activePatient.phone} · {t('آخر زيارة:', 'Last visit:')} {activePatient.lastVisit}
                </div>
              </div>
              <span className="badge badge-info">
                {t('التأمين:', 'Insurance:')} {activePatient.insuranceProvider}
              </span>
            </div>

            <div className="grid-3">
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}>
                <div className="muted">{t('فصيلة الدم', 'Blood Group')}</div>
                <strong className="mono">{activePatient.bloodGroup}</strong>
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}>
                <div className="muted">{t('رقم الوثيقة', 'Policy No.')}</div>
                <strong className="mono">{activePatient.insurancePolicyNo}</strong>
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: 'var(--accent-danger-soft)', border: '1px solid #f2c8c8' }}>
                <div className="muted" style={{ color: '#8f2222', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <AlertCircle size={14} /> {t('الحساسيات', 'Allergies')}
                </div>
                <strong style={{ color: '#7a1c1c', fontSize: '0.88rem' }}>{activePatient.allergies}</strong>
              </div>
            </div>
          </div>

          <div className="card">
            <Odontogram teeth={activePatient.teeth} onChange={handleToothChange} />
          </div>
        </div>
      </div>
    </div>
  );
}
