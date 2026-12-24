'use client';

import React, { useState } from 'react';
import { Banknote, CheckCircle2, Receipt } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { DEMO_INVOICES } from '@/lib/mock-data';
import { formatSar } from '@/lib/i18n';
import type { Invoice } from '@/lib/types';

export default function BillingPage() {
  const { locale, t } = useLanguage();
  const [invoices, setInvoices] = useState<Invoice[]>(DEMO_INVOICES);

  const totalBilled = invoices.reduce((s, i) => s + i.total, 0);
  const totalPaid = invoices.reduce((s, i) => s + i.paidAmount, 0);
  const totalVat = invoices.reduce((s, i) => s + i.vatAmount, 0);

  const markPaid = (id: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? { ...inv, paidAmount: inv.total, status: 'PAID', method: t('مدى (Mada)', 'Mada') }
          : inv,
      ),
    );
  };

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">{t('الفوترة والمدفوعات والتأمين', 'Billing, VAT 15% & Insurance')}</h1>
          <p className="page-subtitle">
            {t(
              'إدارة الفواتير الضريبية (15%)، المدفوعات الجزئية، ومطالبات شركات التأمين.',
              'Manage Saudi VAT 15% invoices, partial payments, and insurance provider tracking.',
            )}
          </p>
        </div>
      </div>

      <div className="grid-3">
        <StatCard
          label={t('إجمالي الفواتير', 'Total Billed')}
          value={formatSar(totalBilled, locale)}
          icon={<Receipt size={20} />}
        />
        <StatCard
          label={t('المحصّل فعلياً', 'Collected')}
          value={formatSar(totalPaid, locale)}
          icon={<CheckCircle2 size={20} />}
        />
        <StatCard
          label={t('إجمالي ضريبة 15%', 'Total VAT (15%)')}
          value={formatSar(totalVat, locale)}
          icon={<Banknote size={20} />}
        />
      </div>

      <section className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t('رقم الفاتورة', 'Invoice #')}</th>
                <th>{t('المريض / التأمين', 'Patient / Insurance')}</th>
                <th>{t('قبل الضريبة', 'Subtotal')}</th>
                <th>{t('الخصم', 'Discount')}</th>
                <th>{t('ضريبة 15%', 'VAT 15%')}</th>
                <th>{t('الإجمالي', 'Total')}</th>
                <th>{t('المدفوع', 'Paid')}</th>
                <th>{t('الحالة', 'Status')}</th>
                <th>{t('إجراء', 'Action')}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="mono">
                    <div style={{ fontWeight: 600 }}>{inv.invoiceNumber}</div>
                    <div className="muted">{inv.issuedAt}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{locale === 'ar' ? inv.patientNameAr : inv.patientNameEn}</div>
                    <div className="muted">{inv.insuranceProvider ?? t('نقدي', 'Self-Pay')}</div>
                  </td>
                  <td className="mono">{formatSar(inv.subtotal, locale)}</td>
                  <td className="mono">{formatSar(inv.discount, locale)}</td>
                  <td className="mono">{formatSar(inv.vatAmount, locale)}</td>
                  <td className="mono" style={{ fontWeight: 700 }}>{formatSar(inv.total, locale)}</td>
                  <td className="mono">{formatSar(inv.paidAmount, locale)}</td>
                  <td><StatusBadge status={inv.status} /></td>
                  <td>
                    {inv.status !== 'PAID' ? (
                      <button type="button" className="btn btn-primary btn-sm" onClick={() => markPaid(inv.id)}>
                        {t('تحصيل الكل', 'Mark Paid')}
                      </button>
                    ) : (
                      <span className="muted">{inv.method}</span>
                    )}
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
