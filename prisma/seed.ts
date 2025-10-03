// prisma/seed.ts
// Run with: npm run seed

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/** JSON helpers for String fields */
const J = {
  s: (v: unknown) => {
    try {
      return JSON.stringify(v ?? {});
    } catch {
      return "{}";
    }
  },
};

/** integer math for totals */
const m = {
  toInt: (n: number) => Math.round(n * 100),
  toMoney: (n: number) => Number((n / 100).toFixed(2)),
};

type Line = { qty: number; unitPrice: number; discount?: number; taxRate?: number };

function computeTotals(lines: Line[], invoiceLevelDiscount = 0, invoiceLevelTax = 0) {
  let subtotal = 0;
  let lineTaxes = 0;
  for (const l of lines) {
    const base = m.toInt(l.qty * l.unitPrice);
    const disc = m.toInt(l.discount || 0);
    const net = Math.max(0, base - disc);
    const tax = l.taxRate ? Math.round(net * (l.taxRate / 100)) : 0;
    subtotal += net;
    lineTaxes += tax;
  }
  const invDisc = m.toInt(invoiceLevelDiscount);
  const afterDisc = Math.max(0, subtotal - invDisc);
  const invTax = Math.round(afterDisc * (invoiceLevelTax / 100));
  const grand = afterDisc + lineTaxes + invTax;
  return {
    subtotal: m.toMoney(subtotal),
    lineTaxes: m.toMoney(lineTaxes),
    invoiceDiscount: m.toMoney(invDisc),
    invoiceTax: m.toMoney(invTax),
    grandTotal: m.toMoney(grand),
  };
}

async function main() {
  console.log("Seeding...");

  // Users
  const demoPass = await bcrypt.hash("demo123", 10);
  const demo = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      name: "Demo User",
      passwordHash: demoPass,
      licenseStatus: "FREE",
      settings: J.s({
        defaultCurrency: "INR",
        dateFormat: "dd MMM yyyy",
        numberingPrefix: "INV-2025-",
        pageSize: "A4",
      }),
    },
  });

  // Clients (10)
  const clientsData = [
    { name: "Acme Corporation", email: "contact@acme.com", phone: "+91-9876543210", addressLine1: "123 Business Street", addressLine2: "Suite 45", shippingAddressLine1: "Warehouse Road", shippingAddressLine2: "Sector 9", taxId: "GSTIN12345", taxNumber: "PAN1234X", licenseNumber: "LIC98765", currency: "INR", notes: "Preferred client, long term project" },
    { name: "Globex Ltd.", email: "hello@globex.com", phone: "+1-202-555-0189", addressLine1: "456 Market Avenue", addressLine2: "Floor 10", shippingAddressLine1: "Export Yard", shippingAddressLine2: "Dock 3", taxId: "VAT56789", taxNumber: "TIN9988", licenseNumber: "LIC12321", currency: "USD", notes: "International payments in USD" },
    { name: "Initech Solutions", email: "support@initech.com", phone: "+49-30-1234567", addressLine1: "Innovation Park", addressLine2: "Building B", shippingAddressLine1: "Shipping Lane", shippingAddressLine2: "Unit 12", taxId: "EU1234567", taxNumber: "DETIN4455", licenseNumber: "GER-LIC-7788", currency: "EUR", notes: "Invoices require EU VAT" },
    { name: "Soylent Works", email: "ap@soylent.works", phone: "+44-20-1234-9876", addressLine1: "1 Greenway", addressLine2: "Level 3", shippingAddressLine1: "Dockside 2", shippingAddressLine2: "Bay 7", taxId: "GBVAT778899", taxNumber: "GB-PAN-8899", licenseNumber: "UK-LIC-3344", currency: "GBP", notes: "PO required before invoice" },
    { name: "Stark Industries", email: "finance@stark.example", phone: "+1-310-555-0471", addressLine1: "200 Park Ave", addressLine2: "", shippingAddressLine1: "", shippingAddressLine2: "", taxId: "US-TAX-7788", taxNumber: "EIN-99-1234567", licenseNumber: "", currency: "USD", notes: "Use ACH only" },
    { name: "Wayne Enterprises", email: "accounts@wayne.example", phone: "+1-212-555-0100", addressLine1: "100 Gotham Plaza", addressLine2: "Suite 19", shippingAddressLine1: "", shippingAddressLine2: "", taxId: "", taxNumber: "", licenseNumber: "", currency: "USD", notes: "" },
    { name: "Hooli Inc.", email: "billing@hooli.example", phone: "+1-415-555-0022", addressLine1: "500 Market St", addressLine2: "", shippingAddressLine1: "Warehouse 14", shippingAddressLine2: "", taxId: "CA-VAT-1122", taxNumber: "", licenseNumber: "", currency: "USD", notes: "" },
    { name: "Pied Piper", email: "ap@piedpiper.example", phone: "+1-669-555-2211", addressLine1: "1 Compression Ave", addressLine2: "", shippingAddressLine1: "", shippingAddressLine2: "", taxId: "", taxNumber: "", licenseNumber: "", currency: "USD", notes: "Net 14" },
    { name: "Nakatomi Trading", email: "finance@nakatomi.example", phone: "+81-3-5555-1010", addressLine1: "Shinjuku Tower", addressLine2: "12F", shippingAddressLine1: "", shippingAddressLine2: "", taxId: "JP-TAX-4455", taxNumber: "", licenseNumber: "", currency: "USD", notes: "Invoices in USD" },
    { name: "Blue Sun Pvt Ltd", email: "ap@bluesun.in", phone: "+91-9988776655", addressLine1: "Koramangala 5th Block", addressLine2: "No 42", shippingAddressLine1: "", shippingAddressLine2: "", taxId: "29ABCDE1234F1Z5", taxNumber: "PANABCDE1234F", licenseNumber: "", currency: "INR", notes: "UPI preferred" },
  ];
  const clients: any[] = [];
  for (const c of clientsData) {
    const created = await prisma.client.create({ data: { ...c, userId: demo.id } });
    clients.push(created);
  }

  // Items (8)
  const itemsSeed = [
    { name: "Design Consultation", description: "UI and UX strategy session", unit: "hr", unitPrice: 1500, taxRate: 18 },
    { name: "Frontend Development", description: "Next.js screens", unit: "hr", unitPrice: 2500, taxRate: 18 },
    { name: "Backend Integration", description: "API wiring and DB", unit: "hr", unitPrice: 2800, taxRate: 18 },
    { name: "Logo Design", description: "Brand mark and lockups", unit: "pc", unitPrice: 12000, taxRate: 18 },
    { name: "Illustration", description: "One custom illustration", unit: "pc", unitPrice: 8000, taxRate: 18 },
    { name: "Copywriting", description: "Landing page copy", unit: "hr", unitPrice: 1200, taxRate: 18 },
    { name: "QA and Testing", description: "Manual test passes", unit: "hr", unitPrice: 900, taxRate: 18 },
    { name: "Maintenance", description: "Monthly retainer", unit: "mo", unitPrice: 15000, taxRate: 18 },
  ];
  const items: any[] = [];
  for (const it of itemsSeed) {
    const created = await prisma.item.create({ data: { ...it, userId: demo.id } });
    items.push(created);
  }

  // Invoices (10)
  const today = new Date();
  const addDays = (n: number) => new Date(today.getTime() + n * 86400000);

  const buildInvoice = async (args: {
    number: string;
    clientIndex: number;
    currency: "INR" | "USD" | "EUR" | "GBP";
    status: "DRAFT" | "SENT" | "PAID" | "CANCELLED";
    issueOffset: number;
    dueOffset: number;
    lines: Line[];
    invDisc?: number;
    invTax?: number;
    templateId?: string;
    brandColor?: string;
  }) => {
    const c = clients[args.clientIndex];
    const totals = computeTotals(args.lines, args.invDisc ?? 0, args.invTax ?? 0);

    await prisma.invoice.create({
      data: {
        userId: demo.id,
        clientId: c.id,
        number: args.number,
        status: args.status,
        currency: args.currency,
        issueDate: addDays(args.issueOffset),
        dueDate: addDays(args.dueOffset),
        notes: "Thank you for your business.",
        terms: "Payment due within 7 to 14 days as stated.",
        templateId: args.templateId ?? "clean",
        totals: J.s(totals),
        brandOptions: J.s({ color: args.brandColor ?? "#4F46E5", watermark: false }),
        items: {
          create: args.lines.map((ln, idx) => ({
            name: items[idx % items.length].name,
            description: items[idx % items.length].description,
            qty: ln.qty,
            unitPrice: ln.unitPrice,
            discount: ln.discount || 0,
            taxRate: ln.taxRate || 0,
            lineTotal: 0,
          })),
        },
      },
    });
  };

  await Promise.all([
    buildInvoice({ number: "INV-2025-0001", clientIndex: 0, currency: "INR", status: "DRAFT",    issueOffset: -10, dueOffset: -3,  lines: [{ qty: 4, unitPrice: 1500, taxRate: 18 }, { qty: 6, unitPrice: 2500, taxRate: 18 }] }),
    buildInvoice({ number: "INV-2025-0002", clientIndex: 1, currency: "USD", status: "SENT",     issueOffset: -14, dueOffset: -1,  lines: [{ qty: 1, unitPrice: 1200, taxRate: 0 }, { qty: 8, unitPrice: 2500, taxRate: 0 }] }),
    buildInvoice({ number: "INV-2025-0003", clientIndex: 2, currency: "EUR", status: "PAID",     issueOffset: -20, dueOffset: -10, lines: [{ qty: 1, unitPrice: 12000, taxRate: 18 }, { qty: 3, unitPrice: 2800, taxRate: 18 }] }),
    buildInvoice({ number: "INV-2025-0004", clientIndex: 3, currency: "GBP", status: "PAID",     issueOffset: -30, dueOffset: -20, lines: [{ qty: 10, unitPrice: 900, taxRate: 18 }] }),
    buildInvoice({ number: "INV-2025-0005", clientIndex: 4, currency: "USD", status: "SENT",     issueOffset: -5,  dueOffset: 5,  lines: [{ qty: 2, unitPrice: 8000, taxRate: 18 }, { qty: 1, unitPrice: 12000, taxRate: 18 }] }),
    buildInvoice({ number: "INV-2025-0006", clientIndex: 5, currency: "USD", status: "DRAFT",    issueOffset: -2,  dueOffset: 7,  lines: [{ qty: 15, unitPrice: 1200, taxRate: 18 }] }),
    buildInvoice({ number: "INV-2025-0007", clientIndex: 6, currency: "USD", status: "SENT",     issueOffset: -8,  dueOffset: 2,  lines: [{ qty: 6, unitPrice: 2500, taxRate: 18 }, { qty: 12, unitPrice: 900, taxRate: 18 }], invDisc: 1000 }),
    buildInvoice({ number: "INV-2025-0008", clientIndex: 7, currency: "USD", status: "PAID",     issueOffset: -40, dueOffset: -25,lines: [{ qty: 1, unitPrice: 15000, taxRate: 18 }] }),
    buildInvoice({ number: "INV-2025-0009", clientIndex: 8, currency: "USD", status: "CANCELLED", issueOffset: -12, dueOffset: -5, lines: [{ qty: 5, unitPrice: 1500, taxRate: 18 }] }),
    buildInvoice({ number: "INV-2025-0010", clientIndex: 9, currency: "INR", status: "SENT",     issueOffset: -1,  dueOffset: 6,  lines: [{ qty: 2, unitPrice: 2500, taxRate: 18 }, { qty: 1, unitPrice: 12000, taxRate: 18 }], templateId: "minimal" }),
  ]);

  console.log("Seed complete. Demo login, demo@example.com / demo123");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
