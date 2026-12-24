'use client';

import React from 'react';
import { STATUS_LABELS } from '@/lib/i18n';
import { useLanguage } from './LanguageProvider';

export function StatusBadge({ status }: { status: string }) {
  const { locale } = useLanguage();
  const entry = STATUS_LABELS[status] ?? { ar: status, en: status, tone: 'neutral' };
  return <span className={`badge badge-${entry.tone}`}>{locale === 'ar' ? entry.ar : entry.en}</span>;
}
