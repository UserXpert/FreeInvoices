import { describe, it, expect } from "vitest"

function compute(items: { qty: number, unitPrice: number, discount?: number, taxRate?: number }[]) {
  const subtotal = items.reduce((s, it) => s + it.qty * it.unitPrice - (it.discount || 0), 0)
  const tax = items.reduce((s, it) => s + ((it.qty * it.unitPrice - (it.discount || 0)) * (it.taxRate || 0) / 100), 0)
  const total = subtotal + tax
  return { subtotal, tax, total }
}

describe("totals", () => {
  it("adds up lines with discount and tax", () => {
    const t = compute([
      { qty: 2, unitPrice: 50, taxRate: 10 },
      { qty: 1, unitPrice: 100, discount: 20, taxRate: 0 }
    ])
    expect(t.subtotal).toBe(180)
    expect(t.tax).toBeCloseTo(10) // 100 * 0.10
    expect(t.total).toBeCloseTo(190)
  })
})
