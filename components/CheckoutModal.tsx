"use client"

import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"

export function CheckoutModal() {
  const router = useRouter()
  const { checkoutGuest, setCheckoutGuest } = useApp()

  if (!checkoutGuest) return null

  const g = checkoutGuest

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.5)" }}
    >
      <div
        className="w-full max-w-md rounded-xl p-8 text-center"
        style={{
          background: "var(--lx-surface)",
          border: "1px solid var(--lx-border)",
        }}
      >
        <div
          className="mb-6 font-[family-name:var(--font-display)] text-[22px]"
          style={{ color: "var(--lx-text)" }}
        >
          {g.name}
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3">
          <div
            className="rounded-xl p-4"
            style={{ background: "var(--lx-mint-soft)" }}
          >
            <div
              className="mb-1 text-[10px] uppercase tracking-[2px]"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Guest Value Score
            </div>
            <div
              className="font-[family-name:var(--font-display)] text-4xl"
              style={{ color: "var(--lx-mint-text)" }}
            >
              {g.finalGvs}
            </div>
          </div>
          <div
            className="rounded-xl p-4"
            style={{ background: "var(--lx-amber-soft)" }}
          >
            <div
              className="mb-1 text-[10px] uppercase tracking-[2px]"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Loyalty Tier
            </div>
            <div
              className="font-[family-name:var(--font-display)] text-4xl capitalize"
              style={{ color: "var(--lx-amber-text)" }}
            >
              {g.tier}
            </div>
          </div>
        </div>

        <div
          className="mb-6 rounded-lg p-4"
          style={{
            background: "var(--lx-surface-alt)",
          }}
        >
          <div className="flex justify-between py-1.5 text-[13px]">
            <span style={{ color: "var(--lx-text-soft)" }}>
              Total spend
            </span>
            <span
              className="font-[family-name:var(--font-display)]"
              style={{ color: "var(--lx-text)" }}
            >
              Br {g.total_spend}
            </span>
          </div>
          <div className="flex justify-between py-1.5 text-[13px]">
            <span style={{ color: "var(--lx-text-soft)" }}>
              Room revenue
            </span>
            <span style={{ color: "var(--lx-text)" }}>
              Br {g.room_revenue}
            </span>
          </div>
          <div className="flex justify-between py-1.5 text-[13px]">
            <span style={{ color: "var(--lx-text-soft)" }}>
              Ancillary %
            </span>
            <span style={{ color: "var(--lx-text)" }}>
              {g.ancPct}%
            </span>
          </div>
          <div
            className="my-2 h-px"
            style={{ background: "var(--lx-border)" }}
          />
          <div className="flex justify-between py-1.5 text-[13px]">
            <span style={{ color: "var(--lx-text-soft)" }}>
              Projected LTV
            </span>
            <span
              className="font-[family-name:var(--font-display)] text-lg"
              style={{ color: "var(--lx-mint-text)" }}
            >
              Br {g.ltv}
            </span>
          </div>
        </div>

        <div
          className="mb-6 text-[12px]"
          style={{ color: "var(--lx-lav-text)" }}
        >
          {g.name} is now in the returning guest database.
        </div>

        <button
          onClick={() => {
            setCheckoutGuest(null)
            router.push("/")
          }}
          className="w-full cursor-pointer rounded-lg py-3 text-sm font-medium text-white"
          style={{
            background: "var(--lx-header-bg)",
            border: "none",
          }}
        >
          ← Dashboard
        </button>
      </div>
    </div>
  )
}
