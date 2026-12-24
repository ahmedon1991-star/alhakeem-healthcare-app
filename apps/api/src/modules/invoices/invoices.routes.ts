import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { env } from '../../config/env';
import { asyncHandler } from '../../lib/asyncHandler';
import { authenticate, authorize, AuthRequest } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { notFound } from '../../lib/errors';
import { calculateInvoiceTotals, makeCode, resolveInvoiceStatus, roundMoney } from '../../lib/vat';
import { writeAuditLog } from '../../middleware/audit';

export const invoicesRouter = Router();

const createInvoiceSchema = z.object({
  body: z.object({
    patientId: z.string().min(1),
    discount: z.number().min(0).default(0),
    notes: z.string().max(500).optional(),
    items: z
      .array(
        z.object({
          description: z.string().min(2).max(200),
          quantity: z.number().int().positive().default(1),
          unitPrice: z.number().positive(),
        }),
      )
      .min(1),
  }),
});

const paymentSchema = z.object({
  body: z.object({
    amount: z.number().positive(),
    method: z.enum(['CASH', 'MADA', 'CARD', 'BANK_TRANSFER', 'INSURANCE']),
    reference: z.string().max(120).optional(),
  }),
});

invoicesRouter.get(
  '/',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const where: Record<string, unknown> = {};
    if (req.user!.role === 'PATIENT') {
      const patient = await prisma.patientProfile.findUnique({ where: { userId: req.user!.sub } });
      where.patientId = patient?.id ?? '__none__';
    }
    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        patient: { select: { fileNumber: true, fullNameAr: true, fullNameEn: true, insuranceProvider: true } },
        items: true,
        payments: true,
        claims: true,
      },
      orderBy: { issuedAt: 'desc' },
    });
    return res.json({ success: true, data: invoices });
  }),
);

invoicesRouter.post(
  '/',
  authenticate,
  authorize('ADMIN', 'RECEPTIONIST', 'ACCOUNTANT'),
  validate(createInvoiceSchema),
  asyncHandler(async (req: AuthRequest, res) => {
    const { patientId, discount, notes, items } = req.body;
    const totals = calculateInvoiceTotals(items, discount, env.CLINIC_VAT_RATE);

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: makeCode('INV'),
        patientId,
        subtotal: totals.subtotal,
        discount: totals.discount,
        vatRate: totals.vatRate,
        vatAmount: totals.vatAmount,
        total: totals.total,
        notes,
        items: {
          create: items.map((item: { description: string; quantity: number; unitPrice: number }) => ({
            description: item.description,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            lineTotal: roundMoney(item.quantity * item.unitPrice),
          })),
        },
      },
      include: { items: true },
    });

    await writeAuditLog({
      userId: req.user!.sub,
      action: 'INVOICE_CREATED',
      entity: 'Invoice',
      entityId: invoice.id,
      ipAddress: req.ip,
      meta: { total: totals.total, vatAmount: totals.vatAmount },
    });

    return res.status(201).json({ success: true, data: invoice });
  }),
);

invoicesRouter.post(
  '/:id/payments',
  authenticate,
  authorize('ADMIN', 'RECEPTIONIST', 'ACCOUNTANT'),
  validate(paymentSchema),
  asyncHandler(async (req: AuthRequest, res) => {
    const invoice = await prisma.invoice.findUnique({ where: { id: req.params.id } });
    if (!invoice) throw notFound('Invoice not found');

    const newPaidAmount = roundMoney(Number(invoice.paidAmount) + req.body.amount);
    const nextStatus = resolveInvoiceStatus(Number(invoice.total), newPaidAmount);

    const [payment, updated] = await prisma.$transaction([
      prisma.payment.create({
        data: {
          invoiceId: invoice.id,
          amount: req.body.amount,
          method: req.body.method,
          reference: req.body.reference,
        },
      }),
      prisma.invoice.update({
        where: { id: invoice.id },
        data: { paidAmount: newPaidAmount, status: nextStatus },
        include: { payments: true },
      }),
    ]);

    return res.status(201).json({ success: true, data: { payment, invoice: updated } });
  }),
);
