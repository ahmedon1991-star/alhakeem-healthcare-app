import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, authorize, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { forbidden, notFound } from '../../lib/errors';
import { makeCode } from '../../lib/vat';
import { writeAuditLog } from '../../middleware/audit';

export const patientsRouter = Router();

const createPatientSchema = z.object({
  body: z.object({
    fullNameAr: z.string().min(2).max(120),
    fullNameEn: z.string().min(2).max(120),
    phone: z.string().min(8).max(20),
    email: z.string().email().optional(),
    nationalId: z.string().min(8).max(20).optional(),
    gender: z.enum(['MALE', 'FEMALE']).default('MALE'),
    bloodGroup: z.string().max(10).optional(),
    allergies: z.string().max(500).optional(),
    chronicConditions: z.string().max(500).optional(),
    insuranceProvider: z.string().max(100).optional(),
    insurancePolicyNo: z.string().max(80).optional(),
    notes: z.string().max(1000).optional(),
  }),
});

const upsertToothSchema = z.object({
  body: z.object({
    toothNumber: z.number().int().refine(
      (n) => [11,12,13,14,15,16,17,18,21,22,23,24,25,26,27,28,31,32,33,34,35,36,37,38,41,42,43,44,45,46,47,48].includes(n),
      'Must be a valid FDI permanent tooth number (11-48)',
    ),
    condition: z.enum([
      'HEALTHY',
      'CARIES',
      'FILLED',
      'CROWN',
      'ROOT_CANAL',
      'IMPLANT',
      'MISSING',
      'EXTRACTION_NEEDED',
      'BRIDGE',
    ]),
    surface: z.string().max(20).optional(),
    notes: z.string().max(500).optional(),
  }),
});

patientsRouter.get(
  '/',
  authenticate,
  authorize('ADMIN', 'DENTIST', 'RECEPTIONIST', 'ACCOUNTANT'),
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const patients = await prisma.patientProfile.findMany({
      where: q
        ? {
            OR: [
              { fullNameAr: { contains: q, mode: 'insensitive' } },
              { fullNameEn: { contains: q, mode: 'insensitive' } },
              { phone: { contains: q } },
              { fileNumber: { contains: q, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: {
        toothRecords: { where: { condition: { not: 'HEALTHY' } } },
        _count: { select: { appointments: true, treatmentPlans: true, invoices: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return res.json({ success: true, data: patients });
  }),
);

patientsRouter.post(
  '/',
  authenticate,
  authorize('ADMIN', 'RECEPTIONIST', 'DENTIST'),
  validate(createPatientSchema),
  asyncHandler(async (req: AuthRequest, res) => {
    const patient = await prisma.patientProfile.create({
      data: {
        ...req.body,
        fileNumber: makeCode('PT'),
      },
    });
    await writeAuditLog({
      userId: req.user!.sub,
      action: 'PATIENT_CREATED',
      entity: 'PatientProfile',
      entityId: patient.id,
      ipAddress: req.ip,
    });
    return res.status(201).json({ success: true, data: patient });
  }),
);

patientsRouter.get(
  '/:id',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const patient = await prisma.patientProfile.findUnique({
      where: { id: req.params.id },
      include: {
        toothRecords: { orderBy: { toothNumber: 'asc' } },
        appointments: {
          orderBy: { startsAt: 'desc' },
          take: 10,
          include: {
            service: true,
            dentist: { include: { user: { select: { fullNameAr: true, fullNameEn: true } } } },
          },
        },
        treatmentPlans: { include: { items: { include: { service: true } } } },
        prescriptions: { include: { items: true }, orderBy: { issuedAt: 'desc' } },
        invoices: { orderBy: { issuedAt: 'desc' } },
      },
    });
    if (!patient) throw notFound('Patient not found');
    if (req.user!.role === 'PATIENT' && patient.userId !== req.user!.sub) {
      throw forbidden('Cannot access another patient record');
    }
    return res.json({ success: true, data: patient });
  }),
);

patientsRouter.get(
  '/:id/odontogram',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const patient = await prisma.patientProfile.findUnique({ where: { id: req.params.id } });
    if (!patient) throw notFound('Patient not found');
    if (req.user!.role === 'PATIENT' && patient.userId !== req.user!.sub) {
      throw forbidden();
    }
    const records = await prisma.toothRecord.findMany({
      where: { patientId: patient.id },
      orderBy: { toothNumber: 'asc' },
    });
    return res.json({ success: true, data: records });
  }),
);

patientsRouter.put(
  '/:id/odontogram',
  authenticate,
  authorize('ADMIN', 'DENTIST'),
  validate(upsertToothSchema),
  asyncHandler(async (req: AuthRequest, res) => {
    const patient = await prisma.patientProfile.findUnique({ where: { id: req.params.id } });
    if (!patient) throw notFound('Patient not found');

    const dentist = await prisma.dentistProfile.findUnique({ where: { userId: req.user!.sub } });
    const { toothNumber, condition, surface, notes } = req.body;

    const record = await prisma.toothRecord.upsert({
      where: { patientId_toothNumber: { patientId: patient.id, toothNumber } },
      update: { condition, surface, notes, dentistId: dentist?.id },
      create: { patientId: patient.id, toothNumber, condition, surface, notes, dentistId: dentist?.id },
    });

    await writeAuditLog({
      userId: req.user!.sub,
      action: 'ODONTOGRAM_UPDATED',
      entity: 'ToothRecord',
      entityId: record.id,
      ipAddress: req.ip,
      meta: { toothNumber, condition },
    });

    return res.json({ success: true, data: record });
  }),
);
