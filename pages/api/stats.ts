import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDevUserId } from "@/lib/dev";

type StatsResponse = {
  summary: { totalRevenueThisPeriod: number, outstandingAmount: number, baseCurrency: string },
  byTime: Array<{ label: string, paid: number, outstanding: number, count: number }>,
  statusDistribution: Array<{ name: string, value: number }>
};

function startOfYear(d = new Date()) {
  return new Date(d.getFullYear(), 0, 1, 0, 0, 0, 0);
}
function endOfToday(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}
function monthLabel(d: Date) {
  return d.toLocaleDateString(undefined, { month: "short" });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    const userId =
      session?.user?.id ?? (process.env.NODE_ENV !== "production" ? await getDevUserId() : null);
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    // params, keep simple for now
    const groupBy = (req.query.groupBy as string) || "month";
    const range = (req.query.range as string) || "this_year";
    const currency = (req.query.currency as string) || "all";

    const from = range === "this_year" ? startOfYear() : startOfYear(); // extend later if needed
    const to = endOfToday();

    // get invoices for user and time window
    const invoices = await prisma.invoice.findMany({
      where: {
        userId,
        createdAt: { gte: from, lte: to },
        ...(currency !== "all" ? { currency } : {})
      },
      select: { id: true, total: true, status: true, createdAt: true, currency: true }
    });

    // base currency for formatting, pick first seen or INR
    const baseCurrency = invoices[0]?.currency ?? "INR";

    // summary
    const totalRevenueThisPeriod = invoices
      .filter(i => i.status === "paid")
      .reduce((s, i) => s + Number(i.total || 0), 0);

    const outstandingAmount = invoices
      .filter(i => i.status !== "paid")
      .reduce((s, i) => s + Number(i.total || 0), 0);

    // status distribution
    const statusDistributionMap: Record<string, number> = {};
    for (const inv of invoices) {
      const key = inv.status || "unknown";
      statusDistributionMap[key] = (statusDistributionMap[key] || 0) + Number(inv.total || 0);
    }
    const statusDistribution = Object.entries(statusDistributionMap).map(([name, value]) => ({ name, value }));

    // by time, month buckets
    const byMonthMap = new Map<string, { paid: number, outstanding: number, count: number }>();
    for (let m = 0; m < 12; m++) {
      const label = new Date(from.getFullYear(), m, 1);
      byMonthMap.set(monthLabel(label), { paid: 0, outstanding: 0, count: 0 });
    }
    for (const inv of invoices) {
      const label = monthLabel(inv.createdAt);
      const bucket = byMonthMap.get(label) || { paid: 0, outstanding: 0, count: 0 };
      if (inv.status === "paid") bucket.paid += Number(inv.total || 0);
      else bucket.outstanding += Number(inv.total || 0);
      bucket.count += 1;
      byMonthMap.set(label, bucket);
    }
    const byTime = Array.from(byMonthMap.entries()).map(([label, v]) => ({ label, ...v }));

    const payload: StatsResponse = {
      summary: { totalRevenueThisPeriod, outstandingAmount, baseCurrency },
      byTime: groupBy === "month" ? byTime : byTime,
      statusDistribution
    };

    res.json(payload);
  } catch (e: any) {
    console.error(e);
    res.status(500).json({ error: "Failed to compute stats" });
  }
}
