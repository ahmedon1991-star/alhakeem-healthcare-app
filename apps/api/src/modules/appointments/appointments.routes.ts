import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, authorize, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { conflict, notFound } from '../../lib/errors';
import { makeCode } from '../../lib/vat';
import { writeAuditLog } from '../../middleware/audit';

export const appointmentsRouter = Router();

const createAppointmentSchema = z.object({
  body: z.object({
    patientId: z.string().min(1),
    dentistId: z.string().min(1),
    serviceId: z.string().min(1),
    chairId: z.string().optional(),
    startsAt: z.string().datetime(),
    reason: z.string().max(500).optional(),
  }),
});

const publicBookingSchema = z.object({
  body: z.object({
    fullNameAr: z.string().min(2).max(120),
    phone: z.string().min(8).max(20),
    email: z.string().email().optional(),
    dentistId: z.string().min(1),
    serviceId: z.string().min(1),
    startsAt: z.string().datetime(),
    reason: z.string().max(500).optional(),
  }),
});

const statusUpdateSchema = z.object({
  body: z.object({
    status: z.enum(['PENDING', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW']),
    clinicalNotes: z.string().max(1000).optional(),
  }),
});

async function assertNoConflict(dentistId: string, startsAt: Date, endsAt: Date, chairId?: string) {
  const dentistClash = await prisma.appointment.findFirst({
    where: {
      dentistId,
      status: { notIn: ['CANCELLED', 'NO_SHOW'] },
      startsAt: { lt: endsAt },
      endsAt: { gt: startsAt },
    },
  });
  if (dentistClash) {
    throw conflict('Selected dentist already has an appointment during this time slot');
  }

  if (chairId) {
    const chairClash = await prisma.appointment.findFirst({
      where: {
        chairId,
        status: { notIn: ['CANCELLED', 'NO_SHOW'] },
        startsAt: { lt: endsAt },
        endsAt: { gt: startsAt },
      },
    });
    if (chairClash) {
      throw conflict('Selected dental chair is occupied during this time slot');
    }
  }
}

appointmentsRouter.get(
  '/',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    if (req.user!.role === 'PATIENT') {
      const patient = await prisma.patientProfile.findUnique({ where: { userId: req.user!.sub } });
      where.patientId = patient?.id ?? '__none__';
    } else if (req.user!.role === 'DENTIST') {
      const dentist = await prisma.dentistProfile.findUnique({ where: { userId: req.user!.sub } });
      if (dentist) where.dentistId = dentist.id;
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: { select: { id: true, fileNumber: true, fullNameAr: true, fullNameEn: true, phone: true } },
        dentist: { include: { user: { select: { fullNameAr: true, fullNameEn: true } } } },
        service: true,
        chair: true,
      },
      orderBy: { startsAt: 'asc' },
      take: 150,
    });

    return res.json({ success: true, data: appointments });
  }),
);

appointmentsRouter.post(
  '/',
  authenticate,
  validate(createAppointmentSchema),
  asyncHandler(async (req: AuthRequest, res) => {
    const { patientId, dentistId, serviceId, chairId, startsAt: startsAtIso, reason } = req.body;
    const service = await prisma.dentalService.findUnique({ where: { id: serviceId } });
    if (!service) throw notFound('Dental service not found');

    const startsAt = new Date(startsAtIso);
    const endsAt = new Date(startsAt.getTime() + service.durationMinutes * 60 * 1000);
    await assertNoConflict(dentistId, startsAt, endsAt, chairId);

    const created = await prisma.appointment.create({
      data: {
        referenceCode: makeCode('APT'),
        patientId,
        dentistId,
        serviceId,
        chairId,
        startsAt,
        endsAt,
        reason,
        status: req.user!.role === 'PATIENT' ? 'PENDING' : 'CONFIRMED',
      },
      include: { patient: true, service: true, dentist: { include: { user: true } } },
    });

    await writeAuditLog({
      userId: req.user!.sub,
      action: 'APPOINTMENT_CREATED',
      entity: 'Appointment',
      entityId: created.id,
      ipAddress: req.ip,
    });

    return res.status(201).json({ success: true, data: created });
  }),
);

appointmentsRouter.post(
  '/public',
  validate(publicBookingSchema),
  asyncHandler(async (req, res) => {
    const { fullNameAr, phone, email, dentistId, serviceId, startsAt: startsAtIso, reason } = req.body;
    const service = await prisma.dentalService.findUnique({ where: { id: serviceId } });
    if (!service) throw notFound('Dental service not found');

    const startsAt = new Date(startsAtIso);
    const endsAt = new Date(startsAt.getTime() + service.durationMinutes * 60 * 1000);
    await assertNoConflict(dentistId, startsAt, endsAt);

    let patient = await prisma.patientProfile.findFirst({ where: { phone } });
    if (!patient) {
      patient = await prisma.patientProfile.create({
        data: {
          fileNumber: makeCode('PT'),
          fullNameAr,
          fullNameEn: fullNameAr,
          phone,
          email,
        },
      });
    }

    const created = await prisma.appointment.create({
      data: {
        referenceCode: makeCode('APT'),
        patientId: patient.id,
        dentistId,
        serviceId,
        startsAt,
        endsAt,
        reason,
        status: 'PENDING',
      },
      include: { service: true, dentist: { include: { user: { select: { fullNameAr: true, fullNameEn: true } } } } },
    });

    return res.status(201).json({ success: true, data: created });
  }),
);

appointmentsRouter.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN', 'DENTIST', 'RECEPTIONIST'),
  validate(statusUpdateSchema),
  asyncHandler(async (req: AuthRequest, res) => {
    const updated = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status: req.body.status, clinicalNotes: req.body.clinicalNotes },
    });
    await writeAuditLog({
      userId: req.user!.sub,
      action: 'APPOINTMENT_STATUS_UPDATED',
      entity: 'Appointment',
      entityId: updated.id,
      ipAddress: req.ip,
      meta: { status: req.body.status },
    });
    return res.json({ success: true, data: updated });
  }),
);
