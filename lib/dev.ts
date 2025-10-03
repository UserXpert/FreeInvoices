// lib/dev.ts
// Provides dev-only helpers so API routes can resolve a user id even when unauthenticated.

import { prisma } from "@/lib/prisma";

/**
 * Prefer the seeded demo user so your dashboard shows seed data.
 * If it doesn't exist, create and return a stable anon-dev-user.
 */
export async function resolveDevUserId(): Promise<string> {
  const demo = await prisma.user.findUnique({ where: { email: "demo@example.com" } });
  if (demo) return demo.id;

  const id = "anon-dev-user";
  await prisma.user.upsert({
    where: { id },
    update: {},
    create: {
      id,
      email: "anon@dev.local",
      name: "Anon Dev",
      licenseStatus: "FREE",
      settings: JSON.stringify({
        defaultCurrency: "INR",
        numberingPrefix: "INV-DEV-",
        pageSize: "A4",
      }),
    },
  });
  return id;
}

/**
 * Backward-compatible alias used by existing API routes.
 * If your routes import `getDevUserId`, they can keep doing so.
 */
export async function getDevUserId(): Promise<string> {
  return resolveDevUserId();
}
