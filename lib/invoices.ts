export type Invoice = {
  id: string;
  number: string;
  status: "DRAFT" | "SENT" | "PAID" | "CANCELLED";
  currency: string;
  totals?: any;     // string or object
  issueDate?: string;
};

export function parseTotals(t: any): { grandTotal?: number } {
  if (!t) return {};
  if (typeof t === "string") {
    try { return JSON.parse(t); } catch { return {}; }
  }
  return t || {};
}

export function mostCommonCurrency(invoices: Invoice[]) {
  const count: Record<string, number> = {};
  for (const inv of invoices) count[inv.currency] = (count[inv.currency] || 0) + 1;
  const sorted = Object.entries(count).sort((a, b) => b[1] - a[1]);
  return sorted[0]?.[0] || "USD";
}
