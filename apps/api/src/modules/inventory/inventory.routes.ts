import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { badRequest, notFound } from '../../lib/errors';

export const inventoryRouter = Router();

const createItemSchema = z.object({
  body: z.object({
    sku: z.string().min(2).max(40),
    nameAr: z.string().min(2).max(160),
    nameEn: z.string().min(2).max(160),
    category: z.string().min(2).max(80),
    unit: z.string().min(1).max(40),
    quantity: z.number().int().nonnegative().default(0),
    reorderLevel: z.number().int().nonnegative().default(10),
    unitCost: z.number().nonnegative(),
    supplier: z.string().max(120).optional(),
    expiryDate: z.string().datetime().optional(),
  }),
});

const movementSchema = z.object({
  body: z.object({
    type: z.enum(['IN', 'OUT', 'ADJUSTMENT']),
    quantity: z.number().int().positive(),
    note: z.string().max(300).optional(),
  }),
});

inventoryRouter.get(
  '/',
  authenticate,
  authorize('ADMIN', 'DENTIST', 'RECEPTIONIST', 'ACCOUNTANT'),
  asyncHandler(async (_req, res) => {
    const items = await prisma.inventoryItem.findMany({
      include: { movements: { orderBy: { createdAt: 'desc' }, take: 5 } },
      orderBy: { nameEn: 'asc' },
    });
    const enriched = items.map((item) => ({
      ...item,
      lowStock: item.quantity <= item.reorderLevel,
    }));
    return res.json({ success: true, data: enriched });
  }),
);

inventoryRouter.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  validate(createItemSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.inventoryItem.create({
      data: {
        ...req.body,
        expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : undefined,
      },
    });
    return res.status(201).json({ success: true, data: created });
  }),
);

inventoryRouter.post(
  '/:id/movements',
  authenticate,
  authorize('ADMIN', 'DENTIST', 'RECEPTIONIST'),
  validate(movementSchema),
  asyncHandler(async (req, res) => {
    const item = await prisma.inventoryItem.findUnique({ where: { id: req.params.id } });
    if (!item) throw notFound('Inventory item not found');

    const { type, quantity, note } = req.body;
    const nextQty =
      type === 'IN' ? item.quantity + quantity : type === 'OUT' ? item.quantity - quantity : quantity;
    if (nextQty < 0) throw badRequest('Insufficient stock quantity for withdrawal');

    const [movement, updated] = await prisma.$transaction([
      prisma.stockMovement.create({ data: { itemId: item.id, type, quantity, note } }),
      prisma.inventoryItem.update({ where: { id: item.id }, data: { quantity: nextQty } }),
    ]);

    return res.status(201).json({ success: true, data: { movement, item: updated } });
  }),
);
