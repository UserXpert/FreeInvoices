// lib/totals.ts
type Line = {
  qty: number;
  unitPrice: number;
  discount?: number | null; // absolute per line
  taxRate?: number | null;  // percent
};

export function moneyToInt(n: number) {
  return Math.round(n * 100); // cents/paise
}
export function intToMoney(n: number) {
  return Number((n / 100).toFixed(2));
}

export function computeLineTotal(line: Line) {
  const base = moneyToInt(line.qty * line.unitPrice);
  const discount = moneyToInt(line.discount || 0);
  const net = Math.max(0, base - discount);
  const tax = line.taxRate ? Math.round(net * (line.taxRate / 100)) : 0;
  return { net, tax, gross: net + tax };
}

export function computeInvoiceTotals(
  lines: Line[],
  invoiceLevelDiscount = 0,
  invoiceLevelTax = 0
) {
  let subtotal = 0;
  let lineTaxes = 0;
  for (const l of lines) {
    const t = computeLineTotal(l);
    subtotal += t.net;
    lineTaxes += t.tax;
  }
  const invDiscount = moneyToInt(invoiceLevelDiscount);
  const afterDiscount = Math.max(0, subtotal - invDiscount);
  const invTax = Math.round(afterDiscount * (invoiceLevelTax / 100));
  const grand = afterDiscount + lineTaxes + invTax;
  return {
    subtotal: intToMoney(subtotal),
    lineTaxes: intToMoney(lineTaxes),
    invoiceDiscount: intToMoney(invDiscount),
    invoiceTax: intToMoney(invTax),
    grandTotal: intToMoney(grand),
  };
}
