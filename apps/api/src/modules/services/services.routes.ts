import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';

export const servicesRouter = Router();

const createServiceSchema = z.object({
  body: z.object({
    code: z.string().min(2).max(20),
    categoryAr: z.string().min(2).max(80),
    categoryEn: z.string().min(2).max(80),
    nameAr: z.string().min(2).max(120),
    nameEn: z.string().min(2).max(120),
    durationMinutes: z.number().int().min(10).max(240).default(30),
    price: z.number().positive(),
  }),
});

servicesRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const services = await prisma.dentalService.findMany({
      where: { isActive: true },
      orderBy: [{ categoryEn: 'asc' }, { price: 'asc' }],
    });
    return res.json({ success: true, data: services });
  }),
);

servicesRouter.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  validate(createServiceSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.dentalService.create({ data: req.body });
    return res.status(201).json({ success: true, data: created });
  }),
);
