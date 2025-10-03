// lib/license.ts
import { prisma } from "./prisma";

export async function cacheLicenseResult(userId: string, key: string, ok: boolean) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      licenseKey: key,
      licenseStatus: ok ? "PRO" : "INVALID",
      licenseVerifiedAt: new Date(),
    },
  });
}
