import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { clientSchema } from "@/lib/validation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getDevUserId } from "@/lib/dev";
import { resolveDevUserId } from "@/lib/dev";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions).catch(() => null);
  const userId = session?.user?.id ?? null;

  if (req.method === "GET") {
  let uid = userId;
  if (!uid && process.env.NODE_ENV !== "production") {
    uid = await resolveDevUserId();
  }
  if (!uid) return res.status(200).json({ data: [] });

  const data = await prisma.client.findMany({
    where: { userId: uid },
    orderBy: { createdAt: "desc" },
  });
  return res.status(200).json({ data });
}

  if (req.method === "POST") {
    const parsed = clientSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input" });

    const uid = userId ?? (process.env.NODE_ENV !== "production" ? await getDevUserId() : null);
    if (!uid) return res.status(401).json({ error: "Sign in to create" });

    const created = await prisma.client.create({
      data: { ...parsed.data, userId: uid },
    });
    return res.status(201).json({ data: created });
  }

  res.setHeader("Allow", ["GET", "POST"]);
  return res.status(405).json({ error: "Method not allowed" });
}
