import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';

export const adminRouter = Router();

adminRouter.get(
  '/branches',
  asyncHandler(async (_req, res) => {
    const branches = await prisma.branch.findMany({
      where: { isActive: true },
      include: { chairs: { where: { isActive: true } } },
    });
    return res.json({ success: true, data: branches });
  }),
);

adminRouter.get(
  '/staff',
  authenticate,
  authorize('ADMIN'),
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      where: { role: { not: 'PATIENT' } },
      select: {
        id: true,
        email: true,
        phone: true,
        fullNameAr: true,
        fullNameEn: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return res.json({ success: true, data: users });
  }),
);

adminRouter.get(
  '/audit-logs',
  authenticate,
  authorize('ADMIN'),
  asyncHandler(async (_req, res) => {
    const logs = await prisma.auditLog.findMany({
      include: { user: { select: { email: true, fullNameAr: true, role: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return res.json({ success: true, data: logs });
  }),
);
