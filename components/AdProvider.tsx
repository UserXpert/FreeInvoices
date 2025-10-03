"use client"
import { useEffect, useState } from "react"
import Link from "next/link"

const houseAds = [
  { id: "pro", title: "Upgrade to Pro", body: "Remove ads, unlock 10 premium templates.", cta: "See Pro", href: "/pro" }
]

export function AdProvider() {
  // In a real app, hide if user is Pro by reading user profile. For demo, read localStorage flag.
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const isPro = localStorage.getItem("sim_pro") === "true"
    setHidden(!!isPro)
  }, [])
  if (hidden) return null
  const ad = houseAds[0]
  return (
    <div className="col-span-2 border-t">
      <div className="mx-auto flex h-[50px] max-w-5xl items-center justify-between px-4 text-sm">
        <div>
          <strong>{ad.title}</strong>
          <span className="ml-2 text-gray-600">{ad.body}</span>
        </div>
        <Link className="btn-primary" href={ad.href}>{ad.cta}</Link>
      </div>
    </div>
  )
}
