// app/signup/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setOk(null);
    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const j = await res.json().catch(() => ({}));
      setLoading(false);
      if (!res.ok) {
        setErr(j.error || "Could not create account");
        return;
      }
      setOk("Account created. You can sign in now.");
      setTimeout(() => router.push("/signin"), 600);
    } catch (e: any) {
      setLoading(false);
      setErr(e.message || "Could not create account");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow p-5">
        <h1 className="text-lg font-semibold">Create account</h1>
        <p className="text-sm text-muted-foreground mb-4">Set up your workspace</p>

        <form onSubmit={onSubmit} className="grid gap-3">
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Name</label>
            <input
              type="text"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-muted-foreground mb-1">Email</label>
            <input
              type="email"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs text-muted-foreground mb-1">Password</label>
            <input
              type="password"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Choose a strong password"
              required
            />
          </div>

          {err ? <p className="text-sm text-red-600">{err}</p> : null}
          {ok ? <p className="text-sm text-green-600">{ok}</p> : null}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white rounded-lg py-2 text-sm font-medium disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>

        <div className="mt-4 text-sm text-center">
          <span className="text-muted-foreground">Already have an account</span>{" "}
          <Link href="/signin" className="text-blue-600 font-medium">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
