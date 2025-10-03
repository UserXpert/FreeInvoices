// pages/api/invoices/index.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      // If you scope by user, add where: { userId: ... }
      const invoices = await prisma.invoice.findMany({
        include: { client: { select: { id: true, name: true } } },
        orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
      });
      return res.status(200).json({ data: invoices });
    } catch (e: any) {
      console.error(e);
      return res.status(500).json({ error: e.message ?? "Failed to load invoices" });
    }
  }

  if (req.method === "POST") {
    try {
      const body = req.body ?? {};

      const totalsSerialized =
        typeof body.totals === "string" ? body.totals : JSON.stringify(body.totals ?? {});
      const brandOptionsSerialized =
        typeof body.brandOptions === "string" ? body.brandOptions : JSON.stringify(body.brandOptions ?? {});

      const itemsCreate = Array.isArray(body.items)
        ? body.items.map((it: any, idx: number) => ({
            name: it.name ?? "",
            description: it.description ?? "",
            qty: Number(it.qty ?? 0),
            unitPrice: Number(it.unitPrice ?? 0),
            discount: Number(it.discount ?? 0),
            taxRate: Number(it.taxRate ?? 0),
            lineTotal: Number(it.lineTotal ?? 0),
            ...(it.itemId ? { itemId: String(it.itemId) } : {}),
          }))
        : [];

      const created = await prisma.invoice.create({
        data: {
          clientId: body.clientId ?? null,
          number: body.number,
          status: body.status ?? "DRAFT",
          currency: body.currency ?? "USD",
          issueDate: body.issueDate ? new Date(body.issueDate) : new Date(),
          dueDate: body.dueDate ? new Date(body.dueDate) : null,
          notes: body.notes ?? null,
          terms: body.terms ?? null,
          templateId: body.templateId ?? "clean",
          brandOptions: brandOptionsSerialized,
          totals: totalsSerialized,
          items: { create: itemsCreate },
        },
        include: { client: { select: { id: true, name: true } }, items: true },
      });

      return res.status(201).json({ data: created });
    } catch (e: any) {
      console.error(e);
      return res.status(500).json({ error: e.message ?? "Create failed" });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).end("Method Not Allowed");
}
