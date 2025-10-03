// lib/auth.ts
import type { NextAuthOptions, DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "./prisma";
import bcrypt from "bcryptjs";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      licenseStatus: "FREE" | "PRO" | "INVALID";
      email?: string | null;
      name?: string | null;
    } & DefaultSession["user"];
  }
  interface User {
    id: string;
    licenseStatus: "FREE" | "PRO" | "INVALID";
  }
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(creds) {
        if (!creds?.email || !creds?.password) return null;
        const user = await prisma.user.findUnique({ where: { email: creds.email } });
        if (!user || !user.passwordHash) return null;
        const ok = await bcrypt.compare(creds.password, user.passwordHash);
        if (!ok) return null;
        return {
          id: user.id,
          email: user.email,
          name: user.name ?? null,
          licenseStatus: user.licenseStatus,
        };
      },
    }),
  ],
  pages: {
    signIn: "/sign-in",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        // @ts-expect-error add custom
        token.licenseStatus = user.licenseStatus;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub as string;
      // @ts-expect-error read custom
      session.user.licenseStatus = token.licenseStatus ?? "FREE";
      return session;
    },
  },
};
