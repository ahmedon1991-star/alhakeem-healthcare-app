import type { Metadata } from 'next';
import { Cairo, IBM_Plex_Sans_Arabic } from 'next/font/google';
import '@/styles/globals.css';
import { LanguageProvider } from '@/components/LanguageProvider';
import { AppShell } from '@/components/AppShell';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cairo',
  display: 'swap',
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'عيادة الحكيم لطب الأسنان | Al-Hakeem Dental Clinic',
  description:
    'منصة متكاملة لإدارة عيادات الأسنان، حجز المواعيد، الاستشارات عن بُعد، مخطط الأسنان التفاعلي (Odontogram)، الفوترة الإلكترونية، والمخزون.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${ibmArabic.variable}`}>
      <body>
        <LanguageProvider>
          <AppShell>{children}</AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
