// pages/api/auth/[...nextauth].ts
import type { NextAuthOptions } from "next-auth";
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  debug: true,                 // << turn on server-side logs
  session: { strategy: "jwt" },
  pages: { signIn: "/signin" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          console.log("AUTH: attempt", credentials?.email);
          if (!credentials?.email || !credentials?.password) {
            console.log("AUTH: missing credentials");
            return null;
          }

          const email = String(credentials.email).toLowerCase();
          const user = await prisma.user.findUnique({ where: { email } });
          if (!user) {
            console.log("AUTH: user not found", email);
            return null;
          }
          if (!user.passwordHash) {
            console.log("AUTH: user has no passwordHash column value");
            return null;
          }

          const ok = await bcrypt.compare(credentials.password, user.passwordHash);
          if (!ok) {
            console.log("AUTH: bad password for", email);
            return null;
          }

          console.log("AUTH: success", email);
          return { id: user.id, name: user.name ?? "", email: user.email };
        } catch (e) {
          console.error("AUTH: exception", e);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.uid = (user as any).id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token?.uid) (session.user as any).id = token.uid;
      return session;
    },
  },
};

export default NextAuth(authOptions);
