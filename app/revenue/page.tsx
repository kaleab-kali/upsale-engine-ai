"use client"

import React, { useMemo } from "react"
import { useApp } from "@/lib/app-context"
import { ROOMS, TRIGGERS } from "@/lib/data"
import { calcPrice } from "@/lib/engine"
import { PageSkeleton } from "@/components/Skeletons"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts"

const PERCENT = 100 as const
const OCC_HIGH = 85 as const
const OCC_MID = 70 as const
const OCC_THRESHOLD_HIGH = 80 as const
const OCC_THRESHOLD_MID = 60 as const
const FORECAST_MAX = 95 as const
const FORECAST_MIN = 30 as const

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const
const WEEKDAY_VARIANCE = [-4, -2, 3, 7, 12, 18, -5] as const

const RevenuePage = React.memo(
  () => {
    const { allOffers, occupancy, guests, dbReady } = useApp()

    const inHouse = useMemo(
      () => guests.filter((g) => g.status === "in-house"),
      [guests]
    )

    const totalRevenue = useMemo(
      () => inHouse.reduce((s, g) => s + g.total_spend, 0),
      [inHouse]
    )

    const avgRate = useMemo(
      () =>
        inHouse.length > 0
          ? Math.round(inHouse.reduce((s, g) => s + g.rate, 0) / inHouse.length)
          : 0,
      [inHouse]
    )

    const totalOffers = useMemo(() => allOffers.length, [allOffers])

    const acceptedOffers = useMemo(
      () => allOffers.filter((o) => o.accepted).length,
      [allOffers]
    )

    const acceptRate = useMemo(
      () => (totalOffers ? Math.round((acceptedOffers / totalOffers) * PERCENT) : 0),
      [totalOffers, acceptedOffers]
    )

    const upsellRevenue = useMemo(
      () => allOffers.filter((o) => o.accepted).reduce((s, o) => s + (o.price ?? 0), 0),
      [allOffers]
    )

    const forecast = useMemo(
      () =>
        DAY_NAMES.map((day, i) => ({
          day,
          occ: Math.min(FORECAST_MAX, Math.max(FORECAST_MIN, occupancy + WEEKDAY_VARIANCE[i])),
        })),
      [occupancy]
    )

    const pricedRooms = useMemo(
      () => ROOMS.map((room) => ({ ...room, priced: calcPrice(room.rate, occupancy) })),
      [occupancy]
    )

    const triggerStats = useMemo(() => {
      const byTrigger = new Map<string, { made: number; accepted: number }>()
      for (const offer of allOffers) {
        if (offer.trigger_id === "custom") continue
        const entry = byTrigger.get(offer.trigger_id) ?? { made: 0, accepted: 0 }
        entry.made++
        if (offer.accepted) entry.accepted++
        byTrigger.set(offer.trigger_id, entry)
      }
      return TRIGGERS.filter((t) => byTrigger.has(t.id)).map((t) => {
        const stats = byTrigger.get(t.id)!
        return {
          id: t.id,
          label: t.label,
          made: stats.made,
          accepted: stats.accepted,
          rate: Math.round((stats.accepted / stats.made) * PERCENT),
        }
      })
    }, [allOffers])

    const stats = useMemo(
      () => [
        { label: "Offers made", value: totalOffers.toString() },
        { label: "Accept rate", value: `${acceptRate}%` },
        { label: "Upsell revenue", value: `Br ${upsellRevenue}` },
      ],
      [totalOffers, acceptRate, upsellRevenue]
    )

    const forecastText = useMemo(() => {
      if (occupancy >= OCC_THRESHOLD_HIGH) {
        return `High demand (${occupancy}%). Apply premium pricing — current avg rate Br ${avgRate}/night across ${inHouse.length} guests. Total revenue Br ${totalRevenue}.`
      }
      if (occupancy >= OCC_THRESHOLD_MID) {
        return `Moderate occupancy (${occupancy}%). Standard pricing active. ${inHouse.length} guests, avg rate Br ${avgRate}. Push upsells to boost ancillary.`
      }
      return `Low occupancy (${occupancy}%). Activate discount pricing to fill rooms. Consider promotional offers for walk-ins.`
    }, [occupancy, avgRate, inHouse.length, totalRevenue])

    if (!dbReady) return <PageSkeleton />

    return (
      <div className="flex flex-col gap-5">
        <div>
          <div
            className="mb-1 font-[family-name:var(--font-display)] text-xl sm:text-2xl"
            style={{ color: "var(--lx-text)" }}
          >
            Revenue Intelligence
          </div>
          <div className="text-[15px]" style={{ color: "var(--lx-text-soft)" }}>
            Dynamic pricing, forecasting, and offer analytics.
          </div>
        </div>

        <div
          className="grid grid-cols-1 overflow-hidden rounded-[10px] sm:grid-cols-3"
          style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", gap: "1px" }}
        >
          {stats.map((cell) => (
            <div key={cell.label} className="p-4 text-center sm:p-5" style={{ background: "var(--lx-surface)" }}>
              <div
                className="mb-1 text-[10px] uppercase tracking-[3px]"
                style={{ color: "var(--lx-text-muted)" }}
              >
                {cell.label}
              </div>
              <div
                className="font-[family-name:var(--font-display)] text-2xl tracking-tight sm:text-3xl"
                style={{ color: "var(--lx-text)" }}
              >
                {cell.value}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div
            className="rounded-xl p-5 sm:p-7"
            style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
          >
            <div
              className="mb-3 text-[10px] uppercase tracking-[3px]"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Room rates at {occupancy}% occupancy
            </div>
            <div className="flex flex-col gap-2">
              {pricedRooms.map((room) => (
                <div
                  key={room.id}
                  className="flex items-center justify-between rounded-lg p-3"
                  style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)" }}
                >
                  <div>
                    <div className="text-xs font-medium" style={{ color: "var(--lx-text)" }}>
                      {room.name}
                    </div>
                    <div className="text-sm" style={{ color: "var(--lx-text-muted)" }}>
                      Base Br {room.rate}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="font-[family-name:var(--font-display)] text-lg"
                      style={{ color: "var(--lx-mint-text)" }}
                    >
                      Br {room.priced.final}
                    </div>
                    {room.priced.discount > 0 && (
                      <div className="text-[10px]" style={{ color: "var(--lx-coral-text)" }}>
                        -{room.priced.discount}%
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-xl p-5 sm:p-7"
            style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
          >
            <div
              className="mb-3 text-[10px] uppercase tracking-[3px]"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Next week forecast
            </div>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={forecast}>
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 11, fill: "var(--lx-text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "var(--lx-text-muted)" }}
                    axisLine={false}
                    tickLine={false}
                    domain={[0, PERCENT]}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "var(--lx-surface)",
                      border: "1px solid var(--lx-border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="occ" radius={[4, 4, 0, 0]}>
                    {forecast.map((entry) => (
                      <Cell
                        key={entry.day}
                        fill={
                          entry.occ >= OCC_HIGH
                            ? "var(--lx-coral)"
                            : entry.occ >= OCC_MID
                              ? "var(--lx-amber)"
                              : "var(--lx-mint)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 text-sm" style={{ color: "var(--lx-text-soft)" }}>
              {forecastText}
            </div>
          </div>
        </div>

        {triggerStats.length > 0 && (
          <div
            className="rounded-xl p-5 sm:p-7"
            style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
          >
            <div
              className="mb-4 text-[10px] uppercase tracking-[3px]"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Offer acceptance by trigger
            </div>
            <div className="flex flex-col gap-3">
              {triggerStats.map((t) => (
                <div key={t.id} className="flex items-center gap-3">
                  <div className="w-40 shrink-0 truncate text-xs" style={{ color: "var(--lx-text)" }} title={t.label}>
                    {t.label}
                  </div>
                  <div
                    className="h-2.5 flex-1 overflow-hidden rounded-full"
                    style={{ background: "var(--lx-surface-alt)" }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(t.rate, 4)}%`,
                        background:
                          t.rate >= 60 ? "var(--lx-mint)" : t.rate >= 35 ? "var(--lx-amber)" : "var(--lx-coral)",
                        transition: "width 0.6s ease",
                      }}
                    />
                  </div>
                  <div className="w-20 shrink-0 text-right text-[11px]" style={{ color: "var(--lx-text-muted)" }}>
                    {t.accepted}/{t.made} · {t.rate}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div
          className="overflow-hidden rounded-xl"
          style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
        >
          <div className="px-5 py-3.5" style={{ borderBottom: "1px solid var(--lx-border)" }}>
            <div
              className="text-[10px] uppercase tracking-[3px]"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Offer history
            </div>
          </div>
          {allOffers.length === 0 ? (
            <div
              className="px-5 py-8 text-center text-[15px]"
              style={{ color: "var(--lx-text-muted)" }}
            >
              No offers generated yet. Go to the AI Upsell Engine to start.
            </div>
          ) : (
            allOffers.map((o, i) => (
              <div
                key={`offer-${i}`}
                className="grid grid-cols-[1fr_auto] items-center gap-2 px-4 py-3 sm:grid-cols-[1fr_auto_auto_auto] sm:gap-4 sm:px-5"
                style={{ borderBottom: "1px solid var(--lx-border)" }}
              >
                <div className="text-[15px]" style={{ color: "var(--lx-text)" }}>
                  {o.title}
                </div>
                <div className="hidden text-sm sm:block" style={{ color: "var(--lx-text-soft)" }}>
                  {o.guest_name}
                </div>
                <div
                  className="hidden font-[family-name:var(--font-display)] text-sm sm:block"
                  style={{ color: "var(--lx-text)" }}
                >
                  Br {o.price}
                </div>
                <span
                  className="rounded-full px-2.5 py-1 text-[9px] uppercase tracking-[1.5px]"
                  style={{
                    background: o.accepted ? "var(--lx-mint-soft)" : "var(--lx-coral-soft)",
                    color: o.accepted ? "var(--lx-mint-text)" : "var(--lx-coral-text)",
                  }}
                >
                  {o.accepted ? "accepted" : "declined"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    )
  },
  () => true
)

RevenuePage.displayName = "RevenuePage"

export default RevenuePage
