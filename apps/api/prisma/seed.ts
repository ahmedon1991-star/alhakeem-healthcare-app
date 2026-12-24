import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password';
import { calculateInvoiceTotals } from '../src/lib/vat';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Al-Hakeem Dental Clinic database...');

  const branch = await prisma.branch.upsert({
    where: { code: 'RUH-OLAYA' },
    update: {},
    create: {
      code: 'RUH-OLAYA',
      nameAr: 'فرع العليا - الرياض',
      nameEn: 'Olaya Branch - Riyadh',
      cityAr: 'الرياض',
      cityEn: 'Riyadh',
      addressAr: 'طريق الملك فهد، حي العليا، الرياض',
      phone: '+966114002200',
    },
  });

  const chair1 = await prisma.dentalChair.upsert({
    where: { code: 'CH-01' },
    update: {},
    create: { branchId: branch.id, code: 'CH-01', nameAr: 'غرفة 1 - تجميل وزراعة', nameEn: 'Room 1 - Cosmetic & Implants' },
  });
  await prisma.dentalChair.upsert({
    where: { code: 'CH-02' },
    update: {},
    create: { branchId: branch.id, code: 'CH-02', nameAr: 'غرفة 2 - علاج الجذور', nameEn: 'Room 2 - Endodontics' },
  });
  await prisma.dentalChair.upsert({
    where: { code: 'CH-03' },
    update: {},
    create: { branchId: branch.id, code: 'CH-03', nameAr: 'غرفة 3 - تقويم وأطفال', nameEn: 'Room 3 - Ortho & Pediatric' },
  });

  // Development-only demo accounts
  await prisma.user.upsert({
    where: { email: 'admin@alhakeem.local' },
    update: {},
    create: {
      email: 'admin@alhakeem.local',
      phone: '+966500000001',
      passwordHash: await hashPassword('Admin@123456'),
      fullNameAr: 'د. أحمد الحكيم',
      fullNameEn: 'Dr. Ahmed Al-Hakeem',
      role: 'ADMIN',
    },
  });

  const drSaraUser = await prisma.user.upsert({
    where: { email: 'dr.sara@alhakeem.local' },
    update: {},
    create: {
      email: 'dr.sara@alhakeem.local',
      phone: '+966500000002',
      passwordHash: await hashPassword('Dentist@123456'),
      fullNameAr: 'د. سارة العتيبي',
      fullNameEn: 'Dr. Sara Al-Otaibi',
      role: 'DENTIST',
    },
  });

  const drSara = await prisma.dentistProfile.upsert({
    where: { userId: drSaraUser.id },
    update: {},
    create: {
      userId: drSaraUser.id,
      branchId: branch.id,
      licenseNumber: 'SCFHS-DEN-44102',
      specialtyAr: 'تجميل الأسنان والتركيبات',
      specialtyEn: 'Cosmetic & Prosthodontics',
      consultationFee: 200,
      yearsExperience: 10,
      shiftStart: '09:00',
      shiftEnd: '17:00',
    },
  });

  const drOmarUser = await prisma.user.upsert({
    where: { email: 'dr.omar@alhakeem.local' },
    update: {},
    create: {
      email: 'dr.omar@alhakeem.local',
      phone: '+966500000003',
      passwordHash: await hashPassword('Dentist@123456'),
      fullNameAr: 'د. عمر الشهري',
      fullNameEn: 'Dr. Omar Al-Shehri',
      role: 'DENTIST',
    },
  });

  await prisma.dentistProfile.upsert({
    where: { userId: drOmarUser.id },
    update: {},
    create: {
      userId: drOmarUser.id,
      branchId: branch.id,
      licenseNumber: 'SCFHS-DEN-55918',
      specialtyAr: 'علاج الجذور والأعصاب',
      specialtyEn: 'Endodontics',
      consultationFee: 180,
      yearsExperience: 8,
      shiftStart: '12:00',
      shiftEnd: '20:00',
    },
  });

  await prisma.user.upsert({
    where: { email: 'reception@alhakeem.local' },
    update: {},
    create: {
      email: 'reception@alhakeem.local',
      phone: '+966500000004',
      passwordHash: await hashPassword('Staff@123456'),
      fullNameAr: 'نورة القحطاني',
      fullNameEn: 'Noura Al-Qahtani',
      role: 'RECEPTIONIST',
    },
  });

  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@alhakeem.local' },
    update: {},
    create: {
      email: 'patient@alhakeem.local',
      phone: '+966551234567',
      passwordHash: await hashPassword('Patient@123456'),
      fullNameAr: 'خالد الدوسري',
      fullNameEn: 'Khalid Al-Dosari',
      role: 'PATIENT',
    },
  });

  const patient = await prisma.patientProfile.upsert({
    where: { fileNumber: 'PT-2026-100001' },
    update: {},
    create: {
      userId: patientUser.id,
      fileNumber: 'PT-2026-100001',
      fullNameAr: 'خالد الدوسري',
      fullNameEn: 'Khalid Al-Dosari',
      phone: '+966551234567',
      email: 'patient@alhakeem.local',
      gender: 'MALE',
      bloodGroup: 'O+',
      allergies: 'حساسية من البنسلين / Penicillin allergy',
      insuranceProvider: 'بوبا العربية / Bupa Arabia',
      insurancePolicyNo: 'BUPA-991827',
    },
  });

  const serviceDefs = [
    { code: 'EXM-01', categoryAr: 'فحص وتشخيص', categoryEn: 'Diagnostics', nameAr: 'كشف واستشارة مع أشعة رقمية', nameEn: 'Checkup & Digital X-Ray', durationMinutes: 30, price: 150 },
    { code: 'CLN-01', categoryAr: 'وقائي', categoryEn: 'Preventive', nameAr: 'تنظيف الأسنان وإزالة الجير', nameEn: 'Scaling & Polishing', durationMinutes: 45, price: 300 },
    { code: 'FIL-01', categoryAr: 'ترميمي', categoryEn: 'Restorative', nameAr: 'حشوة تجميلية بيضاء (Composite)', nameEn: 'Composite Filling', durationMinutes: 45, price: 350 },
    { code: 'RCT-01', categoryAr: 'علاج الجذور', categoryEn: 'Endodontics', nameAr: 'علاج عصب ضرس مع حشوة', nameEn: 'Root Canal Therapy', durationMinutes: 60, price: 950 },
    { code: 'CRN-01', categoryAr: 'تركيبات', categoryEn: 'Prosthodontics', nameAr: 'تاج زيركون ألماني', nameEn: 'Zirconia Crown', durationMinutes: 60, price: 1800 },
    { code: 'WHT-01', categoryAr: 'تجميل', categoryEn: 'Cosmetic', nameAr: 'تبييض الأسنان بالليزر (Zoom)', nameEn: 'Zoom Laser Whitening', durationMinutes: 60, price: 1200 },
    { code: 'IMP-01', categoryAr: 'زراعة', categoryEn: 'Implantology', nameAr: 'زراعة سن سويسرية متكاملة', nameEn: 'Swiss Dental Implant', durationMinutes: 90, price: 4200 },
    { code: 'ORT-01', categoryAr: 'تقويم', categoryEn: 'Orthodontics', nameAr: 'استشارة تقويم الأسنان الشفاف', nameEn: 'Clear Aligner Assessment', durationMinutes: 45, price: 250 },
  ];

  for (const s of serviceDefs) {
    await prisma.dentalService.upsert({ where: { code: s.code }, update: {}, create: s });
  }

  const checkupService = await prisma.dentalService.findUniqueOrThrow({ where: { code: 'CLN-01' } });
  const startsAt = new Date();
  startsAt.setMinutes(0, 0, 0);
  startsAt.setHours(startsAt.getHours() + 2);
  const endsAt = new Date(startsAt.getTime() + checkupService.durationMinutes * 60 * 1000);

  await prisma.appointment.upsert({
    where: { referenceCode: 'APT-2026-100001' },
    update: {},
    create: {
      referenceCode: 'APT-2026-100001',
      patientId: patient.id,
      dentistId: drSara.id,
      chairId: chair1.id,
      serviceId: checkupService.id,
      startsAt,
      endsAt,
      status: 'CONFIRMED',
      reason: 'تنظيف دوري ومتابعة حساسية اللثة',
    },
  });

  await prisma.toothRecord.upsert({
    where: { patientId_toothNumber: { patientId: patient.id, toothNumber: 16 } },
    update: {},
    create: { patientId: patient.id, dentistId: drSara.id, toothNumber: 16, condition: 'CROWN', notes: 'تاج زيركون - حالة ممتازة' },
  });
  await prisma.toothRecord.upsert({
    where: { patientId_toothNumber: { patientId: patient.id, toothNumber: 36 } },
    update: {},
    create: { patientId: patient.id, dentistId: drSara.id, toothNumber: 36, condition: 'CARIES', surface: 'MO', notes: 'يحتاج حشوة تجميلية' },
  });

  const totals = calculateInvoiceTotals([{ quantity: 1, unitPrice: 300 }, { quantity: 1, unitPrice: 350 }], 50, 0.15);
  await prisma.invoice.upsert({
    where: { invoiceNumber: 'INV-2026-100001' },
    update: {},
    create: {
      invoiceNumber: 'INV-2026-100001',
      patientId: patient.id,
      subtotal: totals.subtotal,
      discount: totals.discount,
      vatRate: totals.vatRate,
      vatAmount: totals.vatAmount,
      total: totals.total,
      paidAmount: totals.total,
      status: 'PAID',
      items: {
        create: [
          { description: 'تنظيف الأسنان وإزالة الجير', quantity: 1, unitPrice: 300, lineTotal: 300 },
          { description: 'حشوة تجميلية بيضاء', quantity: 1, unitPrice: 350, lineTotal: 350 },
        ],
      },
      payments: {
        create: { amount: totals.total, method: 'MADA', reference: 'MADA-884120' },
      },
    },
  });

  const inventoryDefs = [
    { sku: 'SUP-COMP-A2', nameAr: 'حشوة كمبوزيت A2 نانو', nameEn: 'Nano Composite Resin A2', category: 'Restorative', unit: 'syringe', quantity: 8, reorderLevel: 12, unitCost: 95, supplier: '3M Dental KSA' },
    { sku: 'SUP-ANES-2', nameAr: 'أمبولات تخدير موضعي (Lidocaine)', nameEn: 'Local Anesthetic Cartridges', category: 'Anesthesia', unit: 'box', quantity: 24, reorderLevel: 10, unitCost: 120, supplier: 'Al-Faisaliah Medical' },
    { sku: 'SUP-GLV-M', nameAr: 'قفازات فحص نيتريل (مقاس M)', nameEn: 'Nitrile Exam Gloves (M)', category: 'PPE', unit: 'box', quantity: 6, reorderLevel: 15, unitCost: 28, supplier: 'Saudi Medical Supplies' },
  ];
  for (const item of inventoryDefs) {
    await prisma.inventoryItem.upsert({ where: { sku: item.sku }, update: {}, create: item });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
