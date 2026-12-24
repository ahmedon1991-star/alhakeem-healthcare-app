'use client';

import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { DEMO_CONSULTATIONS } from '@/lib/mock-data';
import type { Consultation } from '@/lib/types';

export default function ConsultationsPage() {
  const { locale, t } = useLanguage();
  const [threads, setThreads] = useState<Consultation[]>(DEMO_CONSULTATIONS);
  const [activeId, setActiveId] = useState(DEMO_CONSULTATIONS[0].id);
  const [draft, setDraft] = useState('');

  const active = threads.find((c) => c.id === activeId) ?? threads[0];

  const sendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setThreads((prev) =>
      prev.map((c) =>
        c.id === active.id
          ? {
              ...c,
              status: 'ANSWERED',
              updatedAt: t('الآن', 'Just now'),
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'DENTIST',
                  authorAr: 'د. سارة العتيبي',
                  authorEn: 'Dr. Sara Al-Otaibi',
                  body: draft.trim(),
                  time: new Date().toTimeString().slice(0, 5),
                },
              ],
            }
          : c,
      ),
    );
    setDraft('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{t('الاستشارات الطبية عن بُعد', 'Tele-Dentistry Consultations')}</h1>
          <p className="page-subtitle">
            {t(
              'صندوق استشارات المرضى مع تصنيف الاستعجال والرد الطبي المباشر.',
              'Patient consultation inbox with urgency triage and direct dentist messaging.',
            )}
          </p>
        </div>
      </div>

      <div className="chat-layout">
        <aside className="card stack-sm">
          <h3 className="section-title" style={{ marginBottom: 4 }}>
            {t('المحادثات الواردة', 'Incoming Threads')}
          </h3>
          {threads.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`thread-item ${c.id === active.id ? 'active' : ''}`}
              onClick={() => setActiveId(c.id)}
            >
              <div className="row-between">
                <strong style={{ fontSize: '0.9rem' }}>
                  {locale === 'ar' ? c.patientNameAr : c.patientNameEn}
                </strong>
                <StatusBadge status={c.urgency} />
              </div>
              <div style={{ fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>{c.subject}</div>
              <div className="row-between muted">
                <StatusBadge status={c.status} />
                <span>{c.updatedAt}</span>
              </div>
            </button>
          ))}
        </aside>

        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="row-between" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{active.subject}</h2>
              <div className="muted mono">
                {active.reference} · {locale === 'ar' ? active.patientNameAr : active.patientNameEn}
              </div>
            </div>
            <div className="filter-bar">
              <StatusBadge status={active.urgency} />
              <StatusBadge status={active.status} />
            </div>
          </div>

          <div className="chat-messages">
            {active.messages.map((msg) => (
              <div key={msg.id} className={`bubble ${msg.sender === 'PATIENT' ? 'patient' : 'staff'}`}>
                <div style={{ fontWeight: 600, fontSize: '0.78rem', marginBottom: 4 }}>
                  {locale === 'ar' ? msg.authorAr : msg.authorEn}
                </div>
                <div>{msg.body}</div>
                <div className="bubble-meta mono">{msg.time}</div>
              </div>
            ))}
          </div>

          <form onSubmit={sendReply} style={{ display: 'flex', gap: 10 }}>
            <input
              className="input"
              placeholder={t('اكتب رد الطبيب أو التوجيه العلاجي...', 'Write dentist reply or clinical guidance...')}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <Send size={15} />
              <span>{t('إرسال', 'Send')}</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
