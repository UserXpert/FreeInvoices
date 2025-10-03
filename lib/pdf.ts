// lib/pdf.ts
import { chromium } from "playwright";

export type PdfOpts = {
  url: string;        // absolute URL to the print page
  format: "A4" | "LETTER";
  headerText?: string;
  footerText?: string;
};

export async function generatePdf({ url, format, headerText, footerText }: PdfOpts): Promise<Buffer> {
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const page = await browser.newPage();

  await page.goto(url, { waitUntil: "networkidle" });

  // Use Playwright templates for header/footer small text lines
  const pdf = await page.pdf({
    printBackground: true,
    format: format,
    displayHeaderFooter: true,
    headerTemplate: headerTpl(headerText),
    footerTemplate: footerTpl(footerText),
    margin: { top: "24mm", bottom: "18mm", left: "10mm", right: "10mm" },
  });

  await browser.close();
  return pdf;
}

function headerTpl(text?: string) {
  // Use small header showing invoice number or brand
  return `
  <div style="width:100%; font-size:9px; color:#6B7280; padding:6px 10mm; display:flex; justify-content:space-between;">
    <div>${escapeHtml(text || "")}</div>
    <div></div>
  </div>`;
}

function footerTpl(text?: string) {
  return `
  <div style="width:100%; font-size:9px; color:#6B7280; padding:6px 10mm; display:flex; justify-content:space-between;">
    <div>${escapeHtml(text || "")}</div>
    <div>Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>
  </div>`;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (m) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]!));
}
