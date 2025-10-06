// pages/api/invoices/[id].ts
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = String(req.query.id);

  if (req.method === "GET") {
    try {
      const invoice = await prisma.invoice.findFirst({
        where: { id },
        include: { client: true, items: true },
      });
      if (!invoice) return res.status(404).json({ error: "Not found" });
      return res.status(200).json({ data: invoice });
    } catch (e: any) {
      console.error(e);
      return res.status(500).json({ error: e.message ?? "Failed to load" });
    }
  }

  // New, lightweight status update used by the bottom sheet
  if (req.method === "PATCH") {
    try {
      const { status } = req.body ?? {};
      const s = String(status || "").toLowerCase();
      const allowed = ["draft", "sent", "paid", "overdue", "partial"];
      if (!allowed.includes(s)) {
        return res.status(422).json({ error: "Invalid status" });
      }

      const updated = await prisma.invoice.update({
        where: { id },
        data: { status: s },
        include: { client: { select: { id: true, name: true } }, items: true },
      });

      return res.status(200).json({ data: updated });
    } catch (e: any) {
      console.error(e);
      return res.status(500).json({ error: e.message ?? "Update failed" });
    }
  }

  if (req.method === "PUT") {
    try {
      const body = req.body ?? {};

      const totalsSerialized =
        typeof body.totals === "string" ? body.totals : JSON.stringify(body.totals ?? {});
      const brandOptionsSerialized =
        typeof body.brandOptions === "string" ? body.brandOptions : JSON.stringify(body.brandOptions ?? {});

      const itemsCreate = Array.isArray(body.items)
        ? body.items.map((it: any) => ({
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

      // Normalize status to lowercase, but allow omitting to keep existing value
      const normalizedStatus =
        body.status === undefined ? undefined : String(body.status).toLowerCase();

      const updated = await prisma.invoice.update({
        where: { id },
        data: {
          clientId: body.clientId ?? null, // your schema supports scalar FK, keep as is
          number: body.number,
          status: normalizedStatus,
          currency: body.currency,
          issueDate: body.issueDate ? new Date(body.issueDate) : undefined,
          dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
          notes: body.notes ?? null,
          terms: body.terms ?? null,
          templateId: body.templateId ?? "clean",
          brandOptions: brandOptionsSerialized,
          totals: totalsSerialized,
          items: {
            deleteMany: {},
            create: itemsCreate,
          },
        },
        include: { client: { select: { id: true, name: true } }, items: true },
      });

      return res.status(200).json({ data: updated });
    } catch (e: any) {
      console.error(e);
      return res.status(500).json({ error: e.message ?? "Update failed" });
    }
  }

  if (req.method === "DELETE") {
    try {
      await prisma.invoice.delete({ where: { id } });
      return res.status(200).json({ ok: true });
    } catch (e: any) {
      console.error(e);
      return res.status(500).json({ error: e.message ?? "Delete failed" });
    }
  }

  res.setHeader("Allow", "GET, PATCH, PUT, DELETE");
  return res.status(405).end("Method Not Allowed");
}
