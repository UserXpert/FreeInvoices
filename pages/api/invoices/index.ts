// pages/api/invoices/index.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { prisma } from "@/lib/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method === "GET") {
      const session = await getServerSession(req, res, authOptions);
      if (!session?.user?.email) return res.status(401).json({ error: "Unauthorized" });

      const user = await prisma.user.findUnique({ where: { email: session.user.email } });
      if (!user) return res.status(401).json({ error: "Unauthorized" });

      const data = await prisma.invoice.findMany({
        where: { userId: user.id },
        include: {
          client: { select: { id: true, name: true } },
          items: true,
        },
        orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
      });

      return res.status(200).json({ data });
    }

    if (req.method === "POST") {
      const session = await getServerSession(req, res, authOptions);
      if (!session?.user?.email) return res.status(401).json({ error: "Unauthorized" });

      const user = await prisma.user.findUnique({ where: { email: session.user.email } });
      if (!user) return res.status(401).json({ error: "Unauthorized" });

      const body = req.body ?? {};

      const {
        clientId = null,          // optional, existing client id
        clientName = null,        // optional, create or connect by name if id not provided
        number,
        status = "draft",         // your schema uses lowercase by default
        currency = "USD",         // default in schema
        issueDate,
        dueDate,
        notes = null,
        terms = null,
        totals = {},              // object or string
        items = [],               // array of line items
        templateId = "clean",
        brandOptions = {},
      } = body;

      // basic validation
      if (!number) return res.status(422).json({ error: "Invoice number is required" });
      if (!issueDate) return res.status(422).json({ error: "issueDate is required" });
      if (!dueDate) return res.status(422).json({ error: "dueDate is required" });

      const toDate = (d: any) => {
        const dt = d ? new Date(d) : null;
        if (!dt || Number.isNaN(dt.getTime())) return null;
        return dt;
      };

      const issue = toDate(issueDate);
      const due = toDate(dueDate);
      if (!issue || !due) {
        return res.status(422).json({ error: "Invalid issueDate or dueDate" });
      }

      // schema stores these as strings, not Json
      const toStringifiedJson = (v: any) => {
        if (v == null) return "{}";
        if (typeof v === "string") {
          // trust caller if it looks like JSON, else wrap as stringified string
          try {
            JSON.parse(v);
            return v;
          } catch {
            return JSON.stringify(v);
          }
        }
        return JSON.stringify(v);
      };

      const itemsCreate = (Array.isArray(items) ? items : []).map((it: any) => ({
        name: String(it.name ?? ""),
        description: it.description != null ? String(it.description) : null,
        qty: Number(it.qty ?? it.quantity ?? 0),
        unitPrice: Number(it.unitPrice ?? 0),
        discount: it.discount != null ? Number(it.discount) : null,
        taxRate: it.taxRate != null ? Number(it.taxRate) : null,
        lineTotal: Number(it.lineTotal ?? 0),
      }));

      // Build client relation, do not pass clientId directly in data
      let clientRelation: any = undefined;
      if (clientId) {
        clientRelation = { connect: { id: String(clientId) } };
      } else if (clientName) {
        clientRelation = {
          connectOrCreate: {
            where: { name: String(clientName) },
            create: { name: String(clientName), userId: user.id },
          },
        };
      } else {
        return res.status(422).json({ error: "Provide clientId or clientName" });
      }

      const created = await prisma.invoice.create({
        data: {
          user: { connect: { id: user.id } },
          client: clientRelation,                      // relation connect here
          number: String(number),
          status: String(status).toLowerCase(),        // draft, sent, paid
          currency: String(currency),
          issueDate: issue,
          dueDate: due,
          notes: notes != null ? String(notes) : null,
          terms: terms != null ? String(terms) : null,
          templateId: String(templateId),
          totals: toStringifiedJson(totals),           // schema expects String
          brandOptions: toStringifiedJson(brandOptions),
          items: { create: itemsCreate },
        },
        include: {
          client: { select: { id: true, name: true } },
          items: true,
        },
      });

      return res.status(201).json({ data: created });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err: any) {
    console.error("invoice api error", err);
    return res.status(500).json({ error: err?.message || "Server error" });
  }
}
