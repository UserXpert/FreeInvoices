// lib/api-helpers.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export type Handler = (req: NextApiRequest, res: NextApiResponse, userId: string | null) => Promise<void>;

export async function withMethods(methods: string[], handler: Handler) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    if (!methods.includes(req.method || "")) {
      res.setHeader("Allow", methods);
      return res.status(405).json({ error: "Method not allowed" });
    }
    const session = await getServerSession(req, res, authOptions);
    const userId = session?.user?.id ?? null; // optional auth is allowed
    try {
      await handler(req, res, userId);
    } catch (e: any) {
      console.error(e);
      return res.status(500).json({ error: "Server error" });
    }
  };
}
