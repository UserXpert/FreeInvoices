// Minimal wrapper for react-hook-form
"use client"

import { ReactNode } from "react"

export function Form({ children }: { children: ReactNode }) {
  return <div className="space-y-4">{children}</div>
}
