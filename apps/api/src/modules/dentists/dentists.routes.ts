import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';

export const dentistsRouter = Router();

dentistsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const dentists = await prisma.dentistProfile.findMany({
      include: {
        user: { select: { id: true, fullNameAr: true, fullNameEn: true, email: true, phone: true, isActive: true } },
        branch: { select: { id: true, code: true, nameAr: true, nameEn: true, cityAr: true } },
      },
      orderBy: { yearsExperience: 'desc' },
    });
    return res.json({ success: true, data: dentists });
  }),
);

dentistsRouter.get(
  '/:id/slots',
  asyncHandler(async (req, res) => {
    const dateParam = typeof req.query.date === 'string' ? req.query.date : new Date().toISOString().slice(0, 10);
    const dentist = await prisma.dentistProfile.findUnique({ where: { id: req.params.id } });
    if (!dentist) {
      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Dentist not found' } });
    }

    const dayStart = new Date(`${dateParam}T00:00:00.000Z`);
    const dayEnd = new Date(`${dateParam}T23:59:59.999Z`);
    const booked = await prisma.appointment.findMany({
      where: {
        dentistId: dentist.id,
        startsAt: { gte: dayStart, lte: dayEnd },
        status: { notIn: ['CANCELLED', 'NO_SHOW'] },
      },
      select: { startsAt: true, endsAt: true },
    });

    const [startHour] = dentist.shiftStart.split(':').map(Number);
    const [endHour] = dentist.shiftEnd.split(':').map(Number);
    const slots: { time: string; available: boolean }[] = [];

    for (let h = startHour; h < endHour; h += 1) {
      for (const m of [0, 30]) {
        const hh = String(h).padStart(2, '0');
        const mm = String(m).padStart(2, '0');
        const slotStart = new Date(`${dateParam}T${hh}:${mm}:00.000Z`);
        const slotEnd = new Date(slotStart.getTime() + 30 * 60 * 1000);
        const isTaken = booked.some((b) => b.startsAt < slotEnd && b.endsAt > slotStart);
        slots.push({ time: `${hh}:${mm}`, available: !isTaken });
      }
    }

    return res.json({ success: true, data: { dentistId: dentist.id, date: dateParam, slots } });
  }),
);
