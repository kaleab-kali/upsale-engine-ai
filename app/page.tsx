"use client"

import React, { useMemo } from "react"
import Link from "next/link"
import { useApp } from "@/lib/app-context"
import { PageSkeleton } from "@/components/Skeletons"
import { useCountUp } from "@/hooks/useCountUp"

const GVS_HIGH = 65 as const
const GVS_MID = 40 as const
const PERCENT = 100 as const

const CARD = "rounded-xl p-6 sm:p-7" as const
const CARD_STYLE = {
  background: "var(--lx-surface)",
  border: "1px solid var(--lx-border)",
  boxShadow: "var(--lx-shadow)",
} as const
const LABEL = "mb-2 text-xs font-medium uppercase tracking-widest" as const
const LABEL_STYLE = { color: "var(--lx-text-muted)" } as const

const DashboardPage = React.memo(
  () => {
    const { guests, allOffers, pastGuestDB, dbReady } = useApp()

    const inHouse = useMemo(
      () => guests.filter((g) => g.status === "in-house"),
      [guests]
    )
    const totalRevenue = useMemo(
      () => guests.reduce((s, g) => s + g.total_spend, 0),
      [guests]
    )
    const upsellRevenue = useMemo(
      () => allOffers.filter((o) => o.accepted).reduce((s, o) => s + (o.price ?? 0), 0),
      [allOffers]
    )
    const avgGvs = useMemo(
      () => (inHouse.length ? Math.round(inHouse.reduce((s, g) => s + g.gvs, 0) / inHouse.length) : 0),
      [inHouse]
    )
    const loyaltyCount = useMemo(
      () => guests.filter((g) => g.loyalty !== "none").length,
      [guests]
    )
    const acceptedCount = useMemo(
      () => allOffers.filter((o) => o.accepted).length,
      [allOffers]
    )
    const loyaltyPct = useMemo(
      () => (guests.length ? Math.round((loyaltyCount / guests.length) * PERCENT) : 0),
      [guests, loyaltyCount]
    )

    const animatedTotal = useCountUp(totalRevenue)
    const animatedUpsell = useCountUp(upsellRevenue)
    const animatedAvgGvs = useCountUp(avgGvs)

    if (!dbReady) return <PageSkeleton />

    return (
      <div className="flex flex-col gap-7">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div className={`${CARD} card-hover sm:row-span-2`} style={CARD_STYLE}>
            <div className={LABEL} style={LABEL_STYLE}>Total revenue</div>
            <div
              className="font-[family-name:var(--font-display)] text-5xl tracking-tight sm:text-[52px]"
              style={{ color: "var(--lx-text)" }}
            >
              Br {animatedTotal.toLocaleString()}
            </div>
            <div className="mt-2 text-sm font-medium" style={{ color: "var(--lx-mint)" }}>
              {inHouse.length} active guests
            </div>
            <div className="my-5 h-px" style={{ background: "var(--lx-border)" }} />
            <div className={LABEL} style={LABEL_STYLE}>Upsell captured</div>
            <div
              className="font-[family-name:var(--font-display)] text-4xl tracking-tight"
              style={{ color: "var(--lx-amber)" }}
            >
              Br {animatedUpsell}
            </div>
            <div className="mt-1.5 text-sm" style={{ color: "var(--lx-text-soft)" }}>
              {acceptedCount} offers accepted
            </div>
          </div>

          <div className={`${CARD} card-hover`} style={CARD_STYLE}>
            <div className={LABEL} style={LABEL_STYLE}>Avg guest value</div>
            <div className="flex items-baseline gap-2">
              <span
                className="font-[family-name:var(--font-display)] text-5xl tracking-tight"
                style={{ color: "var(--lx-text)" }}
              >
                {animatedAvgGvs}
              </span>
              <span className="text-base" style={{ color: "var(--lx-text-muted)" }}>/ 100</span>
            </div>
          </div>

          <div className={`${CARD} card-hover`} style={CARD_STYLE}>
            <div className={LABEL} style={LABEL_STYLE}>Loyalty enrolled</div>
            <div
              className="font-[family-name:var(--font-display)] text-5xl tracking-tight"
              style={{ color: "var(--lx-text)" }}
            >
              {loyaltyCount}
            </div>
            <div className="mt-1.5 text-sm" style={{ color: "var(--lx-text-soft)" }}>
              {loyaltyPct}% of guests
            </div>
          </div>

          <div className={`${CARD} card-hover sm:col-span-2`} style={CARD_STYLE}>
            <div className={LABEL} style={LABEL_STYLE}>Quick action</div>
            {pastGuestDB.length > 0 ? (
              <div className="text-[15px] leading-relaxed" style={{ color: "var(--lx-text-soft)" }}>
                {pastGuestDB.length} past guests in database. Try:{" "}
                <Link
                  href="/checkin"
                  className="text-[15px] font-medium underline"
                  style={{ color: "var(--lx-lav)" }}
                >
                  check in &quot;Sara Masresha&quot; or &quot;Meron Alemu&quot;
                </Link>{" "}
                as returning guests to see AI use their history.
              </div>
            ) : (
              <div className="text-[15px] leading-relaxed" style={{ color: "var(--lx-text-soft)" }}>
                Check out a guest to build your returning-guest database, or{" "}
                <Link
                  href="/checkin"
                  className="text-[15px] font-medium underline"
                  style={{ color: "var(--lx-lav)" }}
                >
                  check in a new guest
                </Link>{" "}
                to start capturing upsell revenue.
              </div>
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl" style={{ ...CARD_STYLE }}>
          <div className="px-6 py-4" style={{ borderBottom: "1px solid var(--lx-border)" }}>
            <div className={LABEL} style={{ ...LABEL_STYLE, marginBottom: 0 }}>
              Active guests — click to view
            </div>
          </div>
          {inHouse.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
              <div className="text-[15px]" style={{ color: "var(--lx-text-muted)" }}>
                No guests are currently in-house.
              </div>
              <Link
                href="/checkin"
                className="cursor-pointer rounded-lg px-5 py-2.5 text-sm font-medium text-white"
                style={{ background: "var(--lx-mint)", textDecoration: "none" }}
              >
                + Check In a Guest
              </Link>
            </div>
          ) : (
            inHouse.map((g) => (
            <Link
              key={g.id}
              href={`/guests/${g.id}`}
              className="grid cursor-pointer grid-cols-[44px_1fr_auto] items-center gap-4 px-6 py-4 transition-colors hover:opacity-80"
              style={{ borderBottom: "1px solid var(--lx-border)", textDecoration: "none", color: "var(--lx-text)" }}
            >
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl font-[family-name:var(--font-display)] text-sm font-medium"
                style={{
                  background: g.gvs >= GVS_HIGH ? "var(--lx-mint-soft)" : g.gvs >= GVS_MID ? "var(--lx-amber-soft)" : "var(--lx-surface-alt)",
                  color: g.gvs >= GVS_HIGH ? "var(--lx-mint-text)" : g.gvs >= GVS_MID ? "var(--lx-amber-text)" : "var(--lx-text-soft)",
                }}
              >
                {g.gvs}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[15px] font-medium">
                  {g.name}
                  <span
                    className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{
                      background: g.nationality === "Ethiopian" ? "var(--lx-mint-soft)" : "var(--lx-amber-soft)",
                      color: g.nationality === "Ethiopian" ? "var(--lx-mint-text)" : "var(--lx-amber-text)",
                    }}
                  >
                    {g.nationality === "Ethiopian" ? "Local" : "Foreign"}
                  </span>
                  {(g.past_visits?.length ?? 0) > 0 && (
                    <span
                      className="rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider"
                      style={{ background: "var(--lx-lav-soft)", color: "var(--lx-lav-text)" }}
                    >
                      Visit #{(g.past_visits?.length ?? 0) + 1}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-sm" style={{ color: "var(--lx-text-muted)" }}>
                  {g.room} · {g.nationality} · {g.purpose}
                </div>
              </div>
              <div className="text-right">
                <div
                  className="font-[family-name:var(--font-display)] text-lg"
                  style={{ color: "var(--lx-mint-text)" }}
                >
                  Br {g.total_spend}
                </div>
                {g.loyalty !== "none" && (
                  <span
                    className="rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider"
                    style={{
                      background: g.loyalty === "gold" ? "var(--lx-mint-soft)" : "var(--lx-surface-alt)",
                      color: g.loyalty === "gold" ? "var(--lx-mint-text)" : "var(--lx-text-soft)",
                    }}
                  >
                    {g.loyalty}
                  </span>
                )}
              </div>
            </Link>
            ))
          )}
        </div>
      </div>
    )
  },
  () => true
)

DashboardPage.displayName = "DashboardPage"

export default DashboardPage
