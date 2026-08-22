"use client"

import React from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"

const CheckoutModal = React.memo(function CheckoutModal() {
  const router = useRouter()
  const { checkoutGuest, setCheckoutGuest } = useApp()

  const close = React.useCallback(() => {
    setCheckoutGuest(null)
    router.push("/")
  }, [setCheckoutGuest, router])

  if (!checkoutGuest) return null

  const g = checkoutGuest

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
      role="dialog"
      aria-modal="true"
      aria-label={`Checkout summary for ${g.name}`}
    >
      <div
        className="animate-modal-in relative w-full max-w-md rounded-xl p-8 text-center"
        style={{
          background: "var(--lx-surface)",
          border: "1px solid var(--lx-border)",
          boxShadow: "var(--lx-shadow)",
        }}
      >
        <button
          onClick={close}
          aria-label="Close"
          className="pressable absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-sm"
          style={{ background: "transparent", border: "none", color: "var(--lx-text-muted)" }}
        >
          ✕
        </button>

        <div
          className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full"
          style={{ background: "var(--lx-mint-soft)" }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--lx-mint-text)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>

        <div
          className="mb-1 font-[family-name:var(--font-display)] text-[22px]"
          style={{ color: "var(--lx-text)" }}
        >
          {g.name}
        </div>
        <div className="mb-6 text-xs uppercase tracking-[2px]" style={{ color: "var(--lx-text-muted)" }}>
          Stay complete
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3">
          <div
            className="rounded-xl p-4 card-hover"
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
            className="rounded-xl p-4 card-hover capitalize"
            style={{ background: "var(--lx-amber-soft)" }}
          >
            <div
              className="mb-1 text-[10px] uppercase tracking-[2px]"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Loyalty Tier
            </div>
            <div
              className="font-[family-name:var(--font-display)] text-4xl"
              style={{ color: "var(--lx-amber-text)" }}
            >
              {g.tier}
            </div>
          </div>
        </div>

        <div
          className="mb-6 rounded-lg p-4 text-left"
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
              Br {g.total_spend.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between py-1.5 text-[13px]">
            <span style={{ color: "var(--lx-text-soft)" }}>
              Room revenue
            </span>
            <span style={{ color: "var(--lx-text)" }}>
              Br {g.room_revenue.toLocaleString()}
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
              Br {g.ltv.toLocaleString()}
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
          onClick={close}
          className="pressable w-full cursor-pointer rounded-lg py-3 text-sm font-medium text-white"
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
})

export { CheckoutModal }
