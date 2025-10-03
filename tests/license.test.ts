import { describe, it, expect } from "vitest"
import { needsRecheck } from "../lib/license"

describe("license", () => {
  it("requires recheck after 7 days", () => {
    const now = Date.now()
    expect(needsRecheck(new Date(now - 8*24*3600*1000) as any)).toBe(true)
    expect(needsRecheck(new Date(now - 2*24*3600*1000) as any)).toBe(false)
  })
})
