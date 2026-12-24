export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export interface InvoiceLineInput {
  quantity: number;
  unitPrice: number;
}

export interface InvoiceTotals {
  subtotal: number;
  discount: number;
  taxableAmount: number;
  vatRate: number;
  vatAmount: number;
  total: number;
}

/**
 * Calculates Saudi-compliant invoice totals with VAT (default 15%).
 * Discount is clamped so the taxable amount is never negative.
 */
export function calculateInvoiceTotals(
  items: InvoiceLineInput[],
  discount = 0,
  vatRate = 0.15,
): InvoiceTotals {
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
  );
  const clampedDiscount = roundMoney(Math.max(0, Math.min(discount, subtotal)));
  const taxableAmount = roundMoney(subtotal - clampedDiscount);
  const vatAmount = roundMoney(taxableAmount * vatRate);
  const total = roundMoney(taxableAmount + vatAmount);

  return {
    subtotal,
    discount: clampedDiscount,
    taxableAmount,
    vatRate,
    vatAmount,
    total,
  };
}

export function resolveInvoiceStatus(total: number, paidAmount: number): 'UNPAID' | 'PARTIAL' | 'PAID' {
  const roundedTotal = roundMoney(total);
  const roundedPaid = roundMoney(paidAmount);
  if (roundedPaid <= 0) return 'UNPAID';
  if (roundedPaid + 0.009 >= roundedTotal) return 'PAID';
  return 'PARTIAL';
}

export function makeCode(prefix: string): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${year}-${rand}`;
}
