# البنية المعمارية | System Architecture

## نظرة عامة

يتبع مشروع **عيادة الحكيم لطب الأسنان** معمارية **Modular Monorepo** تفصل بين واجهات المستخدم (ويب وجوال) والخادم الخلفي وطبقة البيانات:

```mermaid
flowchart LR
  Mobile["Flutter Mobile App\n(iOS / Android)"] -->|HTTPS + JWT| API["Node.js / Express API\n(TypeScript + Zod)"]
  Web["Next.js Web Dashboard\n& Booking Portal"] -->|HTTPS + JWT| API
  API --> Prisma["Prisma ORM"]
  Prisma --> DB[("PostgreSQL 16")]
  API --> Audit["AuditLog\n(RBAC & Compliance)"]
```

## مصفوفة الصلاحيات (RBAC Matrix)

| الوحدة | `ADMIN` | `DENTIST` | `RECEPTIONIST` | `ACCOUNTANT` | `PATIENT` |
|---|:-:|:-:|:-:|:-:|:-:|
| لوحة المؤشرات (`/dashboard`) | قراءة | قراءة | قراءة | قراءة | — |
| المرضى والـ EMR | كامل | قراءة/تحديث | إنشاء/قراءة | قراءة محدودة | ملفه فقط |
| مخطط الأسنان (Odontogram) | كامل | كامل | قراءة | — | ملفه (قراءة) |
| المواعيد والحجز | كامل | مواعيده | كامل | — | مواعيده وإنشاء |
| خطط العلاج | كامل | كامل | قراءة | قراءة | خططه (قراءة/موافقة) |
| الاستشارات عن بُعد | كامل | كامل | تحويل | — | استشاراته |
| الوصفات ومعمل الأسنان | كامل | كامل | قراءة | — | وصفاته (قراءة) |
| الفواتير والمدفوعات والتأمين | كامل | — | إنشاء/قراءة | كامل | فواتيره (قراءة) |
| المخزون والمستلزمات | كامل | طلب صرف | قراءة | قراءة | — |
| الإعدادات وسجل التدقيق | كامل | — | — | — | — |

## مخطط الكيانات الرئيسي (ERD)

```mermaid
erDiagram
  User ||--o| PatientProfile : has
  User ||--o| DentistProfile : has
  Branch ||--o{ DentalChair : contains
  DentistProfile ||--o{ Appointment : conducts
  PatientProfile ||--o{ Appointment : books
  DentalChair ||--o{ Appointment : assigned
  DentalService ||--o{ Appointment : requested
  PatientProfile ||--o{ ToothRecord : charted
  PatientProfile ||--o{ TreatmentPlan : receives
  TreatmentPlan ||--o{ TreatmentItem : contains
  PatientProfile ||--o{ Consultation : opens
  Consultation ||--o{ ConsultationMessage : includes
  PatientProfile ||--o{ Prescription : issued
  PatientProfile ||--o{ LabOrder : ordered
  PatientProfile ||--o{ Invoice : billed
  Invoice ||--o{ InvoiceItem : details
  Invoice ||--o{ Payment : settles
  InventoryItem ||--o{ StockMovement : tracks
```

## معايير التصميم والأمان
- **توثيق الإدخال:** كل نقطة نهاية تمر عبر Zod Schemas صارمة.
- **التحقق والهوية:** JWT قصير العمر (`accessToken` + `refreshToken`) مع تجزئة كلمات المرور عبر `bcryptjs`.
- **منع تعارض المواعيد:** التحقق في الخادم من عدم تداخل مواعيد الطبيب أو كرسي الأسنان لنفس الفترة الزمنية.
- **الضريبة والعملة:** حساب ضريبة القيمة المضافة السعودية (`15%`) في طبقة خادم موثوقة وبدقة عشرية (`roundMoney`).
- **سجل التدقيق (`AuditLog`):** تسجيل العمليات الحساسة (إنشاء/تعديل/حذف/دخول).
- **الدعم ثنائي اللغة:** جميع الجداول الأساسية تخزّن حقول `nameAr` و `nameEn` للعرض الفوري بـ RTL أو LTR.
