"use client";

import { useSession } from "next-auth/react";

export function AdProvider() {
  const { data } = useSession();
  const isPro = data?.user?.licenseStatus === "PRO";
  if (isPro) return null;

  return (
    <div className="w-full h-[50px] grid place-items-center">
      <div className="w-[320px] h-[50px] border rounded grid place-items-center text-xs">
        Upgrade to Pro, remove ads, unlock 10 premium templates
      </div>
    </div>
  );
}
