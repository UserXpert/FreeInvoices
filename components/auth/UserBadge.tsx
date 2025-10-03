// components/auth/UserBadge.tsx
"use client";

import { useSession, signOut } from "next-auth/react";
import { BadgeCheck, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function UserBadge() {
  const { data } = useSession();
  if (!data?.user) return null;
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm">{data.user.email}</span>
      <span className="inline-flex items-center gap-1 text-xs rounded px-2 py-1 bg-muted">
        <BadgeCheck className="h-3 w-3" />
        {data.user.licenseStatus}
      </span>
      <Button size="sm" variant="outline" onClick={() => signOut({ callbackUrl: "/" })}>
        <LogOut className="h-4 w-4 mr-1" /> Sign out
      </Button>
    </div>
  );
}
