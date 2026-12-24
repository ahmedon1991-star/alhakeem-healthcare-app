# عيادة الحكيم لطب الأسنان | Al-Hakeem Dental Clinic Platform

منصة رقمية متكاملة لإدارة عيادات الأسنان وحجز المواعيد والاستشارات عن بُعد، مبنية ببنية **Full-Stack Monorepo** حديثة تدعم اللغتين العربية (`RTL`) والإنجليزية (`LTR`) ومهيّأة لبيئة العمل في المملكة العربية السعودية (الريال السعودي `SAR` وضريبة القيمة المضافة `15%`).

> Full-stack bilingual (AR/EN) dental clinic management, appointment booking, tele-dentistry consultation, treatment planning, odontogram charting, lab/pharmacy, billing (VAT 15%), and inventory platform.

---

## المكونات والتقنيات | Architecture & Stack

| الطبقة | المسار | التقنيات |
|---|---|---|
| **تطبيق الجوال (Patient & Clinic Mobile)** | [`apps/mobile`](apps/mobile) | Flutter 3 (Material 3), Dart, REST API Client, RTL/LTR |
| **لوحة التحكم وبوابة الحجز (Web Dashboard & Booking)** | [`apps/web`](apps/web) | Next.js 15 (App Router), React 19, TypeScript, Vanilla CSS Design System, Interactive SVG Odontogram |
| **الخادم الخلفي (Backend REST API)** | [`apps/api`](apps/api) | Node.js 22, Express, TypeScript, Prisma ORM, Zod Validation, JWT (Access/Refresh), RBAC, OpenAPI 3.0 |
| **قاعدة البيانات (Database)** | PostgreSQL 16 | 18 نموذجاً مترابطاً عبر [`prisma/schema.prisma`](apps/api/prisma/schema.prisma) |
| **البنية التحتية (Infra & CI)** | Docker & GitHub Actions | `docker-compose.yml` + `.github/workflows/ci.yml` |

---

## الوحدات الرئيسية | Core Modules

1. **لوحة التحكم العامة (Overview Dashboard):** مؤشرات الأداء اليومية (المواعيد، المرضى الجدد، الاستشارات المفتوحة، الإيرادات)، تنبيهات المخزون، وجدول اليوم.
2. **إدارة المواعيد والحجز الذكي (Appointments & Public Booking):** بوابة حجز للمرضى (`/booking`) + كشف تعارض الأطباء والكراسي تلقائياً + دورة حياة كاملة للحالة (`PENDING → CONFIRMED → CHECKED_IN → IN_PROGRESS → COMPLETED`).
3. **إدارة المرضى والملف الصحي الإلكتروني (Patients & Dental EMR):** التاريخ الطبي، الحساسيات، الملاحظات السريرية، ومخطط الأسنان التفاعلي (**FDI 32-Tooth Odontogram**).
4. **خطط العلاج ودليل الخدمات (Treatment Plans & Services):** خطط متعددة المراحل مرتبطة بأرقام الأسنان مع تقدير التكلفة وحالة موافقة المريض.
5. **الاستشارات عن بُعد (Tele-dentistry Consultations):** محادثات استشارية، تصنيف الاستعجال (`ROUTINE` / `URGENT` / `EMERGENCY`)، وردود الأطباء.
6. **الوصفات الطبية ومعمل الأسنان (Prescriptions & Dental Lab):** إدارة الوصفات الدوائية وتتبع حالات التيجان والعدسات والتقويم لدى المعامل الخارجية.
7. **الفوترة والمدفوعات والتأمين (Billing, VAT 15% & Insurance):** فواتير متوافقة مع حساب ضريبة القيمة المضافة السعودية (`15%`)، دفعات جزئية، ومطالبات التأمين.
8. **المخزون والمستلزمات (Inventory):** مراقبة الكميات الحرجة وتواريخ الانتهاء وسجل حركات الصرف والتوريد.
9. **الإدارة والأطباء والصلاحيات (Admin, Staff & RBAC):** صلاحيات (`ADMIN`, `DENTIST`, `RECEPTIONIST`, `ACCOUNTANT`, `PATIENT`)، الفروع والكراسي، وسجل التدقيق الأمني (`AuditLog`).

---

## التشغيل السريع | Quick Start

### 1. عبر Docker Compose (الأسهل)
```bash
cp .env.example .env
# حدّث كلمات المرور ومفاتيح JWT في ملف .env
docker compose up --build -d
```
- واجهة الويب وبوابة الحجز: `http://localhost:3000`
- الخادم API: `http://localhost:4000/api/v1`
- فحص الصحة: `http://localhost:4000/api/v1/health`
- توثيق OpenAPI JSON: `http://localhost:4000/api/docs/openapi.json`

### 2. التشغيل المحلي لكل تطبيق

#### الخادم (API)
```bash
cd apps/api
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev
```

#### لوحة الويب (Next.js)
```bash
cd apps/web
cp .env.example .env.local
npm install
npm run dev
```
> تعمل لوحة الويب بسلاسة مع الخادم عند تشغيله، وتعرض **وضع المعاينة التجريبية** تلقائياً مع إشعار واضح إذا كان الـ API غير متصل بعد.

#### تطبيق الجوال (Flutter)
```bash
cd apps/mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:4000/api/v1
```

---

## الحسابات التجريبية (بعد تشغيل `prisma:seed`)

> كلمات المرور التالية مخصّصة للبيئة التطويرية فقط — يجب تغييرها فوراً في الإنتاج.

| الدور | البريد الإلكتروني | كلمة المرور |
|---|---|---|
| مدير النظام (`ADMIN`) | `admin@alhakeem.local` | `Admin@123456` |
| طبيب أسنان (`DENTIST`) | `dr.sara@alhakeem.local` | `Dentist@123456` |
| استقبال (`RECEPTIONIST`) | `reception@alhakeem.local` | `Staff@123456` |
| مريض (`PATIENT`) | `patient@alhakeem.local` | `Patient@123456` |

---

## الاختبارات والتحقق | Testing & Verification

```bash
# API
npm run api:typecheck && npm run api:build && npm run api:test

# Web
npm run web:typecheck && npm run web:build

# Mobile
cd apps/mobile && flutter analyze && flutter test
```

## التوثيق الإضافي | Documentation
- [البنية المعمارية وقاعدة البيانات](docs/ARCHITECTURE.md)
- [دليل النشر والأمان](docs/DEPLOYMENT.md)

## الرخصة | License
[MIT](LICENSE)