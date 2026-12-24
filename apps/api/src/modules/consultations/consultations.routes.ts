import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { forbidden, notFound } from '../../lib/errors';
import { makeCode } from '../../lib/vat';

export const consultationsRouter = Router();

const createConsultationSchema = z.object({
  body: z.object({
    patientId: z.string().min(1).optional(),
    dentistId: z.string().optional(),
    subject: z.string().min(3).max(200),
    urgency: z.enum(['ROUTINE', 'URGENT', 'EMERGENCY']).default('ROUTINE'),
    message: z.string().min(3).max(2000),
  }),
});

const messageSchema = z.object({
  body: z.object({
    body: z.string().min(1).max(2000),
  }),
});

consultationsRouter.get(
  '/',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const where: Record<string, unknown> = {};
    if (req.user!.role === 'PATIENT') {
      const patient = await prisma.patientProfile.findUnique({ where: { userId: req.user!.sub } });
      where.patientId = patient?.id ?? '__none__';
    }
    const consultations = await prisma.consultation.findMany({
      where,
      include: {
        patient: { select: { id: true, fileNumber: true, fullNameAr: true, fullNameEn: true, phone: true } },
        dentist: { include: { user: { select: { fullNameAr: true, fullNameEn: true } } } },
        messages: {
          orderBy: { createdAt: 'asc' },
          include: { sender: { select: { fullNameAr: true, fullNameEn: true, role: true } } },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
    return res.json({ success: true, data: consultations });
  }),
);

consultationsRouter.post(
  '/',
  authenticate,
  validate(createConsultationSchema),
  asyncHandler(async (req: AuthRequest, res) => {
    let patientId = req.body.patientId as string | undefined;
    if (req.user!.role === 'PATIENT') {
      const patient = await prisma.patientProfile.findUnique({ where: { userId: req.user!.sub } });
      if (!patient) throw notFound('Patient profile not found');
      patientId = patient.id;
    }
    if (!patientId) throw notFound('patientId is required');

    const consultation = await prisma.consultation.create({
      data: {
        reference: makeCode('CNS'),
        patientId,
        dentistId: req.body.dentistId,
        subject: req.body.subject,
        urgency: req.body.urgency,
        messages: {
          create: {
            senderId: req.user!.sub,
            senderRole: req.user!.role,
            body: req.body.message,
          },
        },
      },
      include: { messages: true },
    });
    return res.status(201).json({ success: true, data: consultation });
  }),
);

consultationsRouter.post(
  '/:id/messages',
  authenticate,
  validate(messageSchema),
  asyncHandler(async (req: AuthRequest, res) => {
    const consultation = await prisma.consultation.findUnique({
      where: { id: req.params.id },
      include: { patient: true },
    });
    if (!consultation) throw notFound('Consultation not found');
    if (req.user!.role === 'PATIENT' && consultation.patient.userId !== req.user!.sub) {
      throw forbidden();
    }

    const message = await prisma.consultationMessage.create({
      data: {
        consultationId: consultation.id,
        senderId: req.user!.sub,
        senderRole: req.user!.role,
        body: req.body.body,
      },
    });

    const nextStatus = req.user!.role === 'DENTIST' || req.user!.role === 'ADMIN' ? 'ANSWERED' : 'OPEN';
    await prisma.consultation.update({
      where: { id: consultation.id },
      data: { status: nextStatus },
    });

    return res.status(201).json({ success: true, data: message });
  }),
);
