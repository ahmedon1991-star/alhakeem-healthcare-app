import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, authorize, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { makeCode } from '../../lib/vat';

export const prescriptionsRouter = Router();
export const labOrdersRouter = Router();

const createPrescriptionSchema = z.object({
  body: z.object({
    patientId: z.string().min(1),
    dentistId: z.string().min(1),
    diagnosis: z.string().min(2).max(500),
    instructions: z.string().max(1000).optional(),
    items: z
      .array(
        z.object({
          medication: z.string().min(2).max(160),
          dosage: z.string().min(1).max(80),
          frequency: z.string().min(1).max(80),
          durationDays: z.number().int().min(1).max(365),
        }),
      )
      .min(1),
  }),
});

prescriptionsRouter.get(
  '/',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const where: Record<string, unknown> = {};
    if (req.user!.role === 'PATIENT') {
      const patient = await prisma.patientProfile.findUnique({ where: { userId: req.user!.sub } });
      where.patientId = patient?.id ?? '__none__';
    }
    const list = await prisma.prescription.findMany({
      where,
      include: {
        patient: { select: { fileNumber: true, fullNameAr: true, fullNameEn: true } },
        dentist: { include: { user: { select: { fullNameAr: true, fullNameEn: true } } } },
        items: true,
      },
      orderBy: { issuedAt: 'desc' },
    });
    return res.json({ success: true, data: list });
  }),
);

prescriptionsRouter.post(
  '/',
  authenticate,
  authorize('ADMIN', 'DENTIST'),
  validate(createPrescriptionSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.prescription.create({
      data: {
        code: makeCode('RX'),
        patientId: req.body.patientId,
        dentistId: req.body.dentistId,
        diagnosis: req.body.diagnosis,
        instructions: req.body.instructions,
        items: { create: req.body.items },
      },
      include: { items: true },
    });
    return res.status(201).json({ success: true, data: created });
  }),
);

const createLabOrderSchema = z.object({
  body: z.object({
    patientId: z.string().min(1),
    dentistId: z.string().min(1),
    labName: z.string().min(2).max(160),
    caseType: z.string().min(2).max(120),
    toothNumbers: z.string().max(80).optional(),
    shade: z.string().max(40).optional(),
    dueDate: z.string().datetime(),
    cost: z.number().nonnegative(),
    notes: z.string().max(500).optional(),
  }),
});

labOrdersRouter.get(
  '/',
  authenticate,
  authorize('ADMIN', 'DENTIST', 'RECEPTIONIST', 'ACCOUNTANT'),
  asyncHandler(async (_req, res) => {
    const orders = await prisma.labOrder.findMany({
      include: {
        patient: { select: { fileNumber: true, fullNameAr: true, fullNameEn: true } },
        dentist: { include: { user: { select: { fullNameAr: true, fullNameEn: true } } } },
      },
      orderBy: { dueDate: 'asc' },
    });
    return res.json({ success: true, data: orders });
  }),
);

labOrdersRouter.post(
  '/',
  authenticate,
  authorize('ADMIN', 'DENTIST'),
  validate(createLabOrderSchema),
  asyncHandler(async (req, res) => {
    const order = await prisma.labOrder.create({
      data: {
        ...req.body,
        code: makeCode('LAB'),
        dueDate: new Date(req.body.dueDate),
      },
    });
    return res.status(201).json({ success: true, data: order });
  }),
);
