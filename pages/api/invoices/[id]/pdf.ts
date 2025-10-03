// pages/api/invoices/[id]/pdf.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

function sanitize(s: string) {
  return (s || "").replace(/[^\w.\-]+/g, "_");
}
function getBaseURL(req: NextApiRequest) {
  const host = (req.headers["x-forwarded-host"] as string) || req.headers.host || "localhost:3000";
  const proto =
    (req.headers["x-forwarded-proto"] as string) ||
    (host.includes("localhost") || host.includes("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST" && req.method !== "GET") {
    res.setHeader("Allow", ["POST", "GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  const id = req.query.id as string;
  if (!id) return res.status(400).json({ error: "Missing invoice id" });

  const inv = await prisma.invoice.findUnique({
    where: { id },
    include: { client: true, user: true },
  });
  if (!inv) return res.status(404).json({ error: "Invoice not found" });

  // Decide page size from user settings (string or JSON)
  let pageSize: "A4" | "LETTER" = "A4";
  try {
    const s = typeof inv.user?.settings === "string" ? JSON.parse(inv.user.settings) : inv.user?.settings || {};
    pageSize = (String(s.pageSize || "A4").toUpperCase() === "LETTER" ? "LETTER" : "A4") as any;
  } catch {/* default A4 */}

  const baseURL = getBaseURL(req);
  const printUrl = `${baseURL}/invoices/${encodeURIComponent(id)}/print?pagesize=${pageSize}`;

  try {
    // dynamic import so Next doesn't try to bundle playwright in edge
    const { chromium } = await import("playwright");
    const browser = await chromium.launch({ args: ["--no-sandbox"] });
    const page = await browser.newPage();

    await page.goto(printUrl, { waitUntil: "networkidle" });

    const pdf = await page.pdf({
      format: pageSize,
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate: `
        <div style="width:100%;font-size:9px;color:#6B7280;padding:6px 10mm;display:flex;justify-content:space-between;">
          <div>Invoice ${sanitize(inv.number)}</div><div></div>
        </div>`,
      footerTemplate: `
        <div style="width:100%;font-size:9px;color:#6B7280;padding:6px 10mm;display:flex;justify-content:space-between;">
          <div>${sanitize(inv.user?.name || "Smart Invoice Maker")}</div>
          <div>Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>
        </div>`,
      margin: { top: "24mm", bottom: "18mm", left: "10mm", right: "10mm" },
    });

    await browser.close();

    const filename = `${sanitize(inv.number)}_${sanitize(inv.client?.name || "Client")}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", Buffer.byteLength(pdf).toString());
    return res.status(200).send(Buffer.from(pdf));
  } catch (err: any) {
    // Helpful diagnostics in dev
    console.error("PDF export failed:", err?.message || err);
    const hint =
      err?.message?.includes("Cannot find module 'playwright'") ||
      err?.message?.includes("browserType.launch")
        ? "Playwright not installed or Chromium missing. Run: npm i -D playwright && npx playwright install chromium"
        : undefined;

    return res.status(500).json({
      error: "Failed to generate PDF",
      hint,
    });
  }
}
