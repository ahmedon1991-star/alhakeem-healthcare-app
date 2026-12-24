import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, authorize, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { forbidden, notFound } from '../../lib/errors';
import { makeCode } from '../../lib/vat';

export const treatmentsRouter = Router();

const createPlanSchema = z.object({
  body: z.object({
    patientId: z.string().min(1),
    dentistId: z.string().min(1),
    titleAr: z.string().min(2).max(160),
    titleEn: z.string().min(2).max(160),
    notes: z.string().max(1000).optional(),
    items: z
      .array(
        z.object({
          serviceId: z.string().min(1),
          toothNumber: z.number().int().optional(),
          unitPrice: z.number().positive(),
          quantity: z.number().int().positive().default(1),
          notes: z.string().max(300).optional(),
        }),
      )
      .min(1),
  }),
});

treatmentsRouter.get(
  '/',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const where: Record<string, unknown> = {};
    if (req.user!.role === 'PATIENT') {
      const patient = await prisma.patientProfile.findUnique({ where: { userId: req.user!.sub } });
      where.patientId = patient?.id ?? '__none__';
    }
    const plans = await prisma.treatmentPlan.findMany({
      where,
      include: {
        patient: { select: { id: true, fileNumber: true, fullNameAr: true, fullNameEn: true } },
        dentist: { include: { user: { select: { fullNameAr: true, fullNameEn: true } } } },
        items: { include: { service: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ success: true, data: plans });
  }),
);

treatmentsRouter.post(
  '/',
  authenticate,
  authorize('ADMIN', 'DENTIST'),
  validate(createPlanSchema),
  asyncHandler(async (req, res) => {
    const { patientId, dentistId, titleAr, titleEn, notes, items } = req.body;
    const plan = await prisma.treatmentPlan.create({
      data: {
        code: makeCode('TX'),
        patientId,
        dentistId,
        titleAr,
        titleEn,
        notes,
        items: { create: items },
      },
      include: { items: { include: { service: true } } },
    });
    return res.status(201).json({ success: true, data: plan });
  }),
);

treatmentsRouter.patch(
  '/:id/approve',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const plan = await prisma.treatmentPlan.findUnique({
      where: { id: req.params.id },
      include: { patient: true },
    });
    if (!plan) throw notFound('Treatment plan not found');
    if (req.user!.role === 'PATIENT' && plan.patient.userId !== req.user!.sub) {
      throw forbidden();
    }
    const updated = await prisma.treatmentPlan.update({
      where: { id: plan.id },
      data: { status: 'APPROVED' },
    });
    return res.json({ success: true, data: updated });
  }),
);
