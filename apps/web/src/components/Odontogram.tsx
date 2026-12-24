'use client';

import React, { useState } from 'react';
import { TOOTH_CONDITIONS } from '@/lib/i18n';
import type { ToothCondition } from '@/lib/types';
import { useLanguage } from './LanguageProvider';

const UPPER_ARCH = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_ARCH = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

interface OdontogramProps {
  teeth: Record<number, ToothCondition>;
  onChange?: (toothNumber: number, condition: ToothCondition) => void;
}

function ToothGlyph({ color, missing }: { color: string; missing: boolean }) {
  return (
    <svg width="26" height="30" viewBox="0 0 26 30" aria-hidden="true">
      <path
        d="M6.5 4.5C9.2 2.5 11.4 3.5 13 4.8C14.6 3.5 16.8 2.5 19.5 4.5C22.4 6.7 22.8 11.5 21 15.8C19.6 19.1 19.1 25.5 16.8 26.8C15.1 27.7 14.3 23.2 13 23.2C11.7 23.2 10.9 27.7 9.2 26.8C6.9 25.5 6.4 19.1 5 15.8C3.2 11.5 3.6 6.7 6.5 4.5Z"
        fill={missing ? '#f2f5f4' : color}
        stroke={missing ? '#9ba9a7' : '#2f4b47'}
        strokeWidth="1.4"
        strokeDasharray={missing ? '3 2' : undefined}
      />
    </svg>
  );
}

export function Odontogram({ teeth, onChange }: OdontogramProps) {
  const { locale, t } = useLanguage();
  const [selectedTooth, setSelectedTooth] = useState<number>(36);
  const currentCondition: ToothCondition = teeth[selectedTooth] ?? 'HEALTHY';

  const renderArch = (numbers: number[]) => (
    <div className="tooth-row">
      {numbers.map((num) => {
        const cond: ToothCondition = teeth[num] ?? 'HEALTHY';
        const meta = TOOTH_CONDITIONS[cond];
        return (
          <button
            key={num}
            type="button"
            className={`tooth-btn ${selectedTooth === num ? 'selected' : ''}`}
            onClick={() => setSelectedTooth(num)}
            title={`${t('السن', 'Tooth')} ${num} — ${locale === 'ar' ? meta.ar : meta.en}`}
          >
            <span className="tooth-num">{num}</span>
            <ToothGlyph color={meta.color} missing={cond === 'MISSING'} />
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="odontogram-wrap">
      <div className="row-between" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
        <div>
          <strong style={{ fontSize: '0.96rem' }}>
            {t('مخطط الأسنان التفاعلي (FDI Odontogram)', 'Interactive FDI Odontogram')}
          </strong>
          <div className="muted">
            {t(
              `السن المحدد: #${selectedTooth} — ${TOOTH_CONDITIONS[currentCondition].ar}`,
              `Selected tooth: #${selectedTooth} — ${TOOTH_CONDITIONS[currentCondition].en}`,
            )}
          </div>
        </div>
        {onChange ? (
          <div className="filter-bar">
            {(Object.keys(TOOTH_CONDITIONS) as ToothCondition[]).map((cond) => (
              <button
                key={cond}
                type="button"
                className={`pill-btn ${currentCondition === cond ? 'active' : ''}`}
                onClick={() => onChange(selectedTooth, cond)}
              >
                {locale === 'ar' ? TOOTH_CONDITIONS[cond].ar : TOOTH_CONDITIONS[cond].en}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="arch-label">{t('الفك العلوي (Upper Arch: 18–28)', 'Upper Arch (18–28)')}</div>
      {renderArch(UPPER_ARCH)}

      <div className="arch-label">{t('الفك السفلي (Lower Arch: 48–38)', 'Lower Arch (48–38)')}</div>
      {renderArch(LOWER_ARCH)}

      <div className="legend-row">
        {(Object.keys(TOOTH_CONDITIONS) as ToothCondition[]).map((cond) => (
          <span key={cond} className="legend-item">
            <span className="legend-dot" style={{ background: TOOTH_CONDITIONS[cond].color, border: '1px solid #9bb0ac' }} />
            {locale === 'ar' ? TOOTH_CONDITIONS[cond].ar : TOOTH_CONDITIONS[cond].en}
          </span>
        ))}
      </div>
    </div>
  );
}
