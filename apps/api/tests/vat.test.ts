import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateInvoiceTotals, resolveInvoiceStatus, roundMoney } from '../src/lib/vat';

describe('Saudi VAT & Invoice Helpers', () => {
  it('calculates 15% VAT accurately with discount', () => {
    const totals = calculateInvoiceTotals(
      [
        { quantity: 1, unitPrice: 300 },
        { quantity: 2, unitPrice: 350 },
      ],
      100,
      0.15,
    );

    assert.equal(totals.subtotal, 1000);
    assert.equal(totals.discount, 100);
    assert.equal(totals.taxableAmount, 900);
    assert.equal(totals.vatAmount, 135);
    assert.equal(totals.total, 1035);
  });

  it('clamps discount so taxable amount is never negative', () => {
    const totals = calculateInvoiceTotals([{ quantity: 1, unitPrice: 200 }], 500, 0.15);
    assert.equal(totals.discount, 200);
    assert.equal(totals.taxableAmount, 0);
    assert.equal(totals.vatAmount, 0);
    assert.equal(totals.total, 0);
  });

  it('resolves invoice payment status correctly', () => {
    assert.equal(resolveInvoiceStatus(575, 0), 'UNPAID');
    assert.equal(resolveInvoiceStatus(575, 200), 'PARTIAL');
    assert.equal(resolveInvoiceStatus(575, 575), 'PAID');
    assert.equal(resolveInvoiceStatus(575, 600), 'PAID');
  });

  it('rounds floating point currency safely', () => {
    assert.equal(roundMoney(10.005), 10.01);
    assert.equal(roundMoney(0.1 + 0.2), 0.3);
  });
});
