import { Router } from 'express';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';

export const dashboardRouter = Router();

dashboardRouter.get(
  '/summary',
  authenticate,
  authorize('ADMIN', 'DENTIST', 'RECEPTIONIST', 'ACCOUNTANT'),
  asyncHandler(async (_req, res) => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      todayAppointments,
      totalPatients,
      openConsultations,
      pendingLabOrders,
      monthlyPayments,
      lowStockItems,
      upcomingAppointments,
    ] = await Promise.all([
      prisma.appointment.count({
        where: { startsAt: { gte: startOfDay, lt: endOfDay }, status: { not: 'CANCELLED' } },
      }),
      prisma.patientProfile.count(),
      prisma.consultation.count({ where: { status: 'OPEN' } }),
      prisma.labOrder.count({ where: { status: { in: ['ORDERED', 'IN_LAB'] } } }),
      prisma.payment.aggregate({
        where: { paidAt: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      prisma.inventoryItem.findMany({ orderBy: { quantity: 'asc' }, take: 50 }),
      prisma.appointment.findMany({
        where: { startsAt: { gte: startOfDay }, status: { not: 'CANCELLED' } },
        include: {
          patient: { select: { id: true, fileNumber: true, fullNameAr: true, fullNameEn: true, phone: true } },
          dentist: { include: { user: { select: { fullNameAr: true, fullNameEn: true } } } },
          service: { select: { nameAr: true, nameEn: true, durationMinutes: true, price: true } },
          chair: { select: { nameAr: true, nameEn: true, code: true } },
        },
        orderBy: { startsAt: 'asc' },
        take: 10,
      }),
    ]);

    const criticalInventory = lowStockItems.filter((item) => item.quantity <= item.reorderLevel);

    return res.json({
      success: true,
      data: {
        kpis: {
          todayAppointments,
          totalPatients,
          openConsultations,
          pendingLabOrders,
          monthlyRevenueSar: Number(monthlyPayments._sum.amount ?? 0),
          lowStockCount: criticalInventory.length,
        },
        upcomingAppointments,
        lowStockAlerts: criticalInventory.slice(0, 6),
      },
    });
  }),
);
