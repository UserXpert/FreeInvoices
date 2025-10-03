import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { clientSchema } from "@/lib/validation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDevUserId } from "@/lib/dev";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = String(req.query.id || "");
  if (!id) return res.status(400).json({ error: "Missing id" });

  const session = await getServerSession(req, res, authOptions);
  const userId = session?.user?.id ?? null;
  const allowAnonymous = process.env.NODE_ENV !== "production";

  if (req.method === "GET") {
    // allow read without auth
    const data = await prisma.client.findFirst({
      where: { id, ...(userId ? { userId } : {}) },
    });
    if (!data) return res.status(404).json({ error: "Not found" });
    return res.status(200).json({ data });
  }

  // write requires a user
  const uid = userId ?? (allowAnonymous ? await getDevUserId() : null);
  if (!uid) return res.status(401).json({ error: "Sign in required" });

  if (req.method === "PUT") {
    const parsed = clientSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

    const existing = await prisma.client.findFirst({ where: { id, userId: uid } });
    if (!existing) return res.status(404).json({ error: "Not found" });

    const data = await prisma.client.update({ where: { id }, data: parsed.data });
    return res.status(200).json({ data });
  }

  if (req.method === "DELETE") {
    const existing = await prisma.client.findFirst({ where: { id, userId: uid } });
    if (!existing) return res.status(404).json({ error: "Not found" });

    await prisma.client.delete({ where: { id } });
    return res.status(204).end();
  }

  res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
  return res.status(405).json({ error: "Method not allowed" });
}
