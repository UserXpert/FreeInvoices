// lib/validation.ts
import { z } from "zod";

export const idSchema = z.string().min(1);

export const clientSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),

  address: z.string().optional().nullable(),         
  addressLine1: z.string().optional().nullable(),
  addressLine2: z.string().optional().nullable(),
  shippingAddressLine1: z.string().optional().nullable(),
  shippingAddressLine2: z.string().optional().nullable(),

  taxId: z.string().optional().nullable(),
  taxNumber: z.string().optional().nullable(),
  licenseNumber: z.string().optional().nullable(),

  currency: z.enum(["INR", "USD", "EUR"]).optional().nullable(),
  notes: z.string().optional().nullable(),
});


export const itemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  unit: z.string().optional().nullable(),
  unitPrice: z.number().gte(0),
  taxRate: z.number().min(0).max(100).optional().nullable(),
});

export const invoiceItemInput = z.object({
  itemId: z.string().optional().nullable(),
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  qty: z.number().gt(0), // reject zero quantity
  unitPrice: z.number().gte(0),
  discount: z.number().min(0).optional().nullable(),
  taxRate: z.number().min(0).max(100).optional().nullable(),
  position: z.number().int().min(0).optional(),
});

export const invoiceSchema = z.object({
  clientId: z.string().optional().nullable(),
  number: z.string().min(1),
  status: z.enum(["DRAFT", "SENT", "PAID", "CANCELLED"]).default("DRAFT"),
  currency: z.enum(["INR", "USD", "EUR"]),
  issueDate: z.string().or(z.date()),
  dueDate: z.string().or(z.date()),
  notes: z.string().optional().nullable(),
  terms: z.string().optional().nullable(),
  templateId: z.string().optional().nullable(),
  brandOptions: z.any().optional(),
  items: z.array(invoiceItemInput).min(1),
  invoiceLevelDiscount: z.number().min(0).optional().default(0),
  invoiceLevelTax: z.number().min(0).max(100).optional().default(0),
});
