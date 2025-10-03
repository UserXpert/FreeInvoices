import type { NextApiRequest, NextApiResponse } from "next";
import { withMethods } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { cacheLicenseResult } from "@/lib/license";

const bodySchema = z.object({
  key: z.string().min(6),
  email: z.string().email().optional(),
});

export default withMethods(["POST"], async (req: NextApiRequest, res: NextApiResponse, userId) => {
  if (!userId) return res.status(401).json({ error: "Sign in required" });

  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

  const { key, email } = parsed.data;

  // Offline grace: if verified in last 7 days, accept cached
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (u?.licenseVerifiedAt) {
    const days = (Date.now() - new Date(u.licenseVerifiedAt).getTime()) / 86_400_000;
    if (days <= 7 && u.licenseKey === key && u.licenseStatus === "PRO") {
      return res.status(200).json({ pro: true, cached: true });
    }
  }

  // Server to Gumroad call
  const apiUrl = process.env.GUMROAD_API_URL || "https://api.gumroad.com/v2/licenses/verify";
  const productId = process.env.GUMROAD_PRODUCT_ID;
  const token = process.env.GUMROAD_PERSONAL_TOKEN;

  try {
    const resp = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ product_id: productId, license_key: key, increment_uses_count: false, email }),
    });
    const json = await resp.json();

    const valid =
      json?.success === true &&
      json?.purchase?.refunded === false &&
      json?.purchase?.chargebacked === false;

    await cacheLicenseResult(userId, key, valid);

    return res.status(200).json({
      pro: !!valid,
      features: valid ? ["no-ads","10-pro-templates","font-upload","docx-export","numbering-per-client","watermark-toggle","email-pdf"] : [],
    });
  } catch (e) {
    // Network issue, do not punish the user, soft fail
    return res.status(200).json({ pro: u?.licenseStatus === "PRO", softFail: true });
  }
});
