'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/components/LanguageProvider';
import { DEMO_INVENTORY } from '@/lib/mock-data';
import { formatSar } from '@/lib/i18n';
import type { InventoryItem } from '@/lib/types';

export default function InventoryPage() {
  const { locale, t } = useLanguage();
  const [items, setItems] = useState<InventoryItem[]>(DEMO_INVENTORY);

  const adjust = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item,
      ),
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('إدارة المخزون والمستلزمات', 'Dental Supplies Inventory')}</h1>
          <p className="page-subtitle">
            {t(
              'مراقبة المواد الاستهلاكية وحد إعادة الطلب وتواريخ الصلاحية.',
              'Monitor consumables, reorder thresholds, suppliers, and expiry dates.',
            )}
          </p>
        </div>
      </div>

      <section className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>{t('الصنف', 'Item')}</th>
                <th>{t('التصنيف', 'Category')}</th>
                <th>{t('الكمية / الحد الأدنى', 'Stock / Reorder')}</th>
                <th>{t('التكلفة', 'Unit Cost')}</th>
                <th>{t('المورد', 'Supplier')}</th>
                <th>{t('الصلاحية', 'Expiry')}</th>
                <th>{t('حركة سريعة', 'Quick Adjust')}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const low = item.quantity <= item.reorderLevel;
                return (
                  <tr key={item.id}>
                    <td className="mono">{item.sku}</td>
                    <td style={{ fontWeight: 600 }}>{locale === 'ar' ? item.nameAr : item.nameEn}</td>
                    <td>{item.category}</td>
                    <td>
                      <span className={`badge mono ${low ? 'badge-warn' : 'badge-success'}`}>
                        {item.quantity} / {item.reorderLevel} {item.unit}
                      </span>
                    </td>
                    <td className="mono">{formatSar(item.unitCost, locale)}</td>
                    <td>{item.supplier}</td>
                    <td className="mono">{item.expiryDate}</td>
                    <td>
                      <div className="filter-bar">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => adjust(item.id, -1)}>−1</button>
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => adjust(item.id, 5)}>+5</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
