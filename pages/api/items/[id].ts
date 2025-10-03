import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";
import { withMethods } from "@/lib/api-helpers";
import { idSchema, itemSchema } from "@/lib/validation";

export default withMethods(["GET","PUT","DELETE"], async (req: NextApiRequest, res: NextApiResponse, userId) => {
  const id = String(req.query.id || "");
  if (!idSchema.safeParse(id).success) return res.status(400).json({ error: "Invalid id" });

  if (req.method === "GET") {
    const data = await prisma.item.findFirst({ where: { id, ...(userId ? { userId } : {}) } });
    if (!data) return res.status(404).json({ error: "Not found" });
    return res.status(200).json({ data });
  }

  if (!userId) return res.status(401).json({ error: "Sign in required" });

  if (req.method === "PUT") {
    const parsed = itemSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input" });
    const data = await prisma.item.update({ where: { id }, data: parsed.data });
    return res.status(200).json({ data });
  }

  await prisma.item.delete({ where: { id } });
  return res.status(204).end();
});
