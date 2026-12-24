'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  Boxes,
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  FlaskConical,
  Globe,
  LayoutDashboard,
  Menu,
  MessageSquareHeart,
  Receipt,
  Settings,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useLanguage } from './LanguageProvider';

const NAV_GROUPS = [
  {
    labelAr: 'العمليات اليومية',
    labelEn: 'Daily Operations',
    items: [
      { href: '/', ar: 'نظرة عامة', en: 'Overview', icon: LayoutDashboard },
      { href: '/appointments', ar: 'المواعيد والجدول', en: 'Appointments', icon: CalendarDays },
      { href: '/booking', ar: 'بوابة حجز المرضى', en: 'Patient Booking', icon: CalendarPlus },
      { href: '/consultations', ar: 'الاستشارات عن بُعد', en: 'Tele-Consultations', icon: MessageSquareHeart },
    ],
  },
  {
    labelAr: 'الملف السريري',
    labelEn: 'Clinical Care',
    items: [
      { href: '/patients', ar: 'المرضى ومخطط الأسنان', en: 'Patients & Chart', icon: Users },
      { href: '/treatments', ar: 'خطط العلاج والخدمات', en: 'Treatments & Services', icon: ClipboardList },
      { href: '/lab-pharmacy', ar: 'الوصفات ومعمل الأسنان', en: 'Rx & Dental Lab', icon: FlaskConical },
      { href: '/dentists', ar: 'الأطباء والمناوبات', en: 'Dentists & Shifts', icon: Stethoscope },
    ],
  },
  {
    labelAr: 'الإدارة والمالية',
    labelEn: 'Finance & Admin',
    items: [
      { href: '/billing', ar: 'الفواتير والتأمين', en: 'Billing & Insurance', icon: Receipt },
      { href: '/inventory', ar: 'المخزون والمستلزمات', en: 'Inventory', icon: Boxes },
      { href: '/settings', ar: 'الإعدادات والتدقيق', en: 'Settings & Audit', icon: Settings },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, toggleLocale, t } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Activity size={21} />
          </div>
          <div>
            <div className="brand-title">{t('عيادة الحكيم', 'Al-Hakeem')}</div>
            <div className="brand-subtitle">{t('منصة طب الأسنان', 'Dental Platform')}</div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm mobile-menu-btn"
            style={{ marginInlineStart: 'auto' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="nav-group" aria-label={t('القائمة الرئيسية', 'Main navigation')}>
          {NAV_GROUPS.map((group) => (
            <div key={group.labelEn}>
              <div className="nav-label">{t(group.labelAr, group.labelEn)}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-link ${active ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon size={18} />
                    <span>{t(item.ar, item.en)}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>
            {t('د. أحمد الحكيم', 'Dr. Ahmed Al-Hakeem')}
          </div>
          <div className="muted" style={{ fontSize: '0.76rem' }}>
            {t('مدير النظام · فرع العليا', 'Admin · Olaya Branch')}
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={19} />
            </button>
            <span className="muted">
              {t('الرياض · توقيت المملكة العربية السعودية (SAR · VAT 15%)', 'Riyadh · Saudi Arabia (SAR · VAT 15%)')}
            </span>
          </div>

          <div className="topbar-right">
            <button type="button" className="btn btn-secondary btn-sm" onClick={toggleLocale}>
              <Globe size={15} />
              <span>{locale === 'ar' ? 'English' : 'العربية'}</span>
            </button>
            <Link href="/booking" className="btn btn-primary btn-sm">
              <CalendarPlus size={15} />
              <span>{t('حجز موعد', 'Book Visit')}</span>
            </Link>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
