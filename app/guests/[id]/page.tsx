"use client"

import React, { use, useMemo, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"
import { SERVICES } from "@/lib/data"
import { calcPrice } from "@/lib/engine"
import { ListSkeleton } from "@/components/Skeletons"

const GVS_GOLD = 75 as const
const GVS_SILVER = 55 as const
const PERCENT = 100 as const
const RING_RADIUS = 30 as const
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

interface ServiceGroup {
  department: string
  items: typeof SERVICES
}

const GuestProfilePage = React.memo(
  ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = use(params)
    const router = useRouter()
    const { guests, occupancy, addService, enrollLoyalty, processCheckout, dbReady } = useApp()

    const guest = useMemo(() => guests.find((g) => g.id === id), [guests, id])

    const ancillaryRatio = useMemo(
      () =>
        guest && guest.total_spend > 0
          ? Math.round((guest.ancillary / guest.total_spend) * PERCENT)
          : 0,
      [guest]
    )

    const tierLabel = useMemo(
      () =>
        guest
          ? guest.gvs >= GVS_GOLD
            ? "Gold"
            : guest.gvs >= GVS_SILVER
              ? "Silver"
              : "Bronze"
          : "Bronze",
      [guest]
    )

    const gvsColor = useMemo(
      () => (guest?.gvs ?? 0) >= GVS_GOLD ? "var(--lx-mint)" : (guest?.gvs ?? 0) >= GVS_SILVER ? "var(--lx-amber)" : "var(--lx-coral)",
      [guest]
    )

    const serviceGroups = useMemo<ServiceGroup[]>(() => {
      const groups: ServiceGroup[] = []
      for (const svc of SERVICES) {
        const existing = groups.find((g) => g.department === svc.department)
        if (existing) {
          existing.items.push(svc)
        } else {
          groups.push({ department: svc.department, items: [svc] })
        }
      }
      return groups
    }, [])

    const handleAddService = useCallback(
      (serviceId: string) => {
        if (guest) addService(guest.id, serviceId)
      },
      [guest, addService]
    )

    const handleEnrollLoyalty = useCallback(() => {
      if (guest) enrollLoyalty(guest.id)
    }, [guest, enrollLoyalty])

    const handleCheckout = useCallback(() => {
      if (guest) {
        processCheckout(guest.id)
        router.push("/")
      }
    }, [guest, processCheckout, router])

    if (!dbReady) return <ListSkeleton rows={3} />

    if (!guest) {
      return (
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <div className="text-[15px]" style={{ color: "var(--lx-text-muted)" }}>
            Guest not found.
          </div>
          <Link
            href="/guests"
            className="cursor-pointer rounded-lg px-5 py-2.5 text-sm font-medium text-white pressable"
            style={{ background: "var(--lx-mint)", textDecoration: "none" }}
          >
            Back to guests
          </Link>
        </div>
      )
    }

    const acceptedOffers = guest.offers.filter((o) => o.accepted)

    return (
      <div className="flex flex-col gap-5">
        <div
          className="rounded-xl p-5 sm:p-7 card-hover"
          style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="font-[family-name:var(--font-display)] text-xl sm:text-[22px]"
                  style={{ color: "var(--lx-text)" }}
                >
                  {guest.name}
                </span>
                {guest.loyalty !== "none" && (
                  <span
                    className="rounded-full px-2.5 py-1 text-[9px] uppercase tracking-[1.5px]"
                    style={{
                      background: guest.loyalty === "gold" ? "var(--lx-mint-soft)" : "var(--lx-surface-alt)",
                      color: guest.loyalty === "gold" ? "var(--lx-mint-text)" : "var(--lx-text-soft)",
                    }}
                  >
                    {guest.loyalty}
                  </span>
                )}
                {(guest.past_visits?.length ?? 0) > 0 && (
                  <span
                    className="rounded-full px-2.5 py-1 text-[9px] uppercase tracking-[1.5px]"
                    style={{ background: "var(--lx-lav-soft)", color: "var(--lx-lav-text)" }}
                  >
                    Visit #{(guest.past_visits?.length ?? 0) + 1}
                  </span>
                )}
              </div>
              <div className="mt-1 text-[15px]" style={{ color: "var(--lx-text-soft)" }}>
                {guest.nationality} · {guest.purpose} · {guest.room} · {guest.nights}N · {guest.channel}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 self-start">
              <svg width="84" height="84" viewBox="0 0 84 84" role="img" aria-label={`Guest Value Score ${guest.gvs} of 100`}>
                <circle cx="42" cy="42" r={RING_RADIUS} fill="none" stroke="var(--lx-surface-alt)" strokeWidth="7" />
                <circle
                  cx="42"
                  cy="42"
                  r={RING_RADIUS}
                  fill="none"
                  stroke={gvsColor}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={RING_CIRCUMFERENCE * (1 - guest.gvs / PERCENT)}
                  transform="rotate(-90 42 42)"
                  style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.3s" }}
                />
                <text
                  x="42"
                  y="48"
                  textAnchor="middle"
                  fontSize="24"
                  fill="var(--lx-text)"
                  fontFamily="var(--font-display)"
                >
                  {guest.gvs}
                </text>
              </svg>
              <div className="hidden w-14 sm:block">
                <div className="text-[10px] uppercase tracking-[2px]" style={{ color: "var(--lx-text-muted)" }}>GVS</div>
                <div className="text-xs font-medium capitalize" style={{ color: gvsColor }}>{tierLabel}</div>
              </div>
            </div>
          </div>

          {(guest.past_visits?.length ?? 0) > 0 && (
            <div className="mt-5 rounded-lg p-4" style={{ background: "var(--lx-lav-soft)" }}>
              <div className="mb-3 text-xs font-medium uppercase tracking-wider" style={{ color: "var(--lx-lav-text)" }}>
                Stay history
              </div>
              <div className="relative flex flex-col gap-4 pl-6">
                <span
                  className="absolute bottom-2 left-[7px] top-2 w-px"
                  style={{ background: "var(--lx-lav)", opacity: 0.4 }}
                  aria-hidden
                />
                {guest.past_visits?.map((v, i) => (
                  <div key={`visit-${i}`} className="relative">
                    <span
                      className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full border-2"
                      style={{ borderColor: "var(--lx-lav)", background: "var(--lx-bg)" }}
                    />
                    <div className="text-sm font-medium" style={{ color: "var(--lx-lav-text)" }}>
                      Visit {i + 1} — {v.nights}N in {v.room}, Br {v.spend.toLocaleString()}
                    </div>
                    <div className="mt-0.5 text-[13px]" style={{ color: "var(--lx-text-soft)" }}>
                      {v.services?.join(" · ")}
                    </div>
                    {(v.offers?.length ?? 0) > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {v.offers.map((o, j) => (
                          <span
                            key={`offer-${i}-${j}`}
                            className="rounded-full px-2 py-0.5 text-[10px]"
                            style={{
                              background: o.accepted ? "var(--lx-mint-soft)" : "var(--lx-coral-soft)",
                              color: o.accepted ? "var(--lx-mint-text)" : "var(--lx-coral-text)",
                            }}
                          >
                            {o.accepted ? "+" : "-"} {o.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div
          className="grid grid-cols-2 overflow-hidden rounded-[10px] sm:grid-cols-4"
          style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", gap: "1px" }}
        >
          {[
            { label: "Total", value: `Br ${guest.total_spend.toLocaleString()}` },
            { label: "Room", value: `Br ${guest.room_revenue.toLocaleString()}` },
            { label: "Ancillary", value: `Br ${guest.ancillary.toLocaleString()}` },
            { label: "Ancillary ratio", value: `${ancillaryRatio}%` },
          ].map((cell) => (
            <div key={cell.label} className="p-3 text-center sm:p-4" style={{ background: "var(--lx-surface)" }}>
              <div
                className="mb-1 text-xs font-medium uppercase tracking-wider"
                style={{ color: "var(--lx-text-muted)" }}
              >
                {cell.label}
              </div>
              <div
                className="font-[family-name:var(--font-display)] text-base sm:text-lg"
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
              className="mb-3 text-xs font-medium uppercase tracking-widest"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Add service
            </div>
            <div className="flex max-h-[420px] flex-col gap-4 overflow-y-auto pr-1">
              {serviceGroups.map((group) => (
                <div key={group.department}>
                  <div className="mb-1.5 text-[10px] uppercase tracking-[2px]" style={{ color: "var(--lx-text-muted)" }}>
                    {group.department}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {group.items.map((svc) => {
                      const priced = calcPrice(svc.price, occupancy)
                      return (
                        <button
                          key={svc.id}
                          onClick={() => handleAddService(svc.id)}
                          className="pressable cursor-pointer rounded-lg p-2.5 text-left"
                          style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)" }}
                        >
                          <div className="text-xs font-medium leading-snug" style={{ color: "var(--lx-text)" }}>
                            {svc.name}
                          </div>
                          <div className="mt-0.5 text-sm" style={{ color: "var(--lx-mint-text)" }}>
                            Br {priced.final}
                            {priced.discount > 0 && (
                              <span className="ml-1 text-[10px]" style={{ color: "var(--lx-coral-text)" }}>
                                -{priced.discount}%
                              </span>
                            )}
                          </div>
                        </button>
                      )
                    })}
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
              className="mb-3 text-xs font-medium uppercase tracking-widest"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Live folio
            </div>
            <div className="flex flex-col gap-2">
              <div
                className="flex justify-between py-1.5 text-[15px]"
                style={{ borderBottom: "1px solid var(--lx-border)" }}
              >
                <span style={{ color: "var(--lx-text-soft)" }}>
                  Room ({guest.nights}N × Br {guest.rate.toLocaleString()})
                </span>
                <span style={{ color: "var(--lx-text)" }}>Br {guest.room_revenue.toLocaleString()}</span>
              </div>
              {guest.services.length === 0 && acceptedOffers.length === 0 ? (
                <div className="py-6 text-center text-sm" style={{ color: "var(--lx-text-muted)" }}>
                  No services or offers yet — add one from the catalog.
                </div>
              ) : (
                <>
                  {guest.services.map((svc, i) => (
                    <div
                      key={`svc-${i}`}
                      className="animate-fade-in-up flex justify-between py-1 text-sm"
                      style={{ borderBottom: "1px solid var(--lx-border)" }}
                    >
                      <span style={{ color: "var(--lx-text-soft)" }}>
                        {svc.name}{" "}
                        <span className="text-[10px]" style={{ color: "var(--lx-text-muted)" }}>
                          {svc.time}
                        </span>
                      </span>
                      <span style={{ color: "var(--lx-text)" }}>Br {svc.price.toLocaleString()}</span>
                    </div>
                  ))}
                  {acceptedOffers.map((o, i) => (
                    <div
                      key={`offer-${i}`}
                      className="flex justify-between py-1 text-sm"
                      style={{ borderBottom: "1px solid var(--lx-border)" }}
                    >
                      <span style={{ color: "var(--lx-amber-text)" }}>{o.title} (AI offer)</span>
                      <span style={{ color: "var(--lx-text)" }}>Br {o.price.toLocaleString()}</span>
                    </div>
                  ))}
                </>
              )}
              <div className="mt-2 flex justify-between pt-2 text-sm font-medium">
                <span style={{ color: "var(--lx-text)" }}>Total</span>
                <span
                  className="font-[family-name:var(--font-display)] text-lg"
                  style={{ color: "var(--lx-mint-text)" }}
                >
                  Br {guest.total_spend.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-4 z-30 flex flex-col gap-3 rounded-xl p-3 sm:flex-row" style={{ background: "color-mix(in srgb, var(--lx-bg) 82%, transparent)", backdropFilter: "blur(8px)", border: "1px solid var(--lx-border)" }}>
          {guest.loyalty === "none" && (
            <button
              onClick={handleEnrollLoyalty}
              className="pressable cursor-pointer rounded-lg px-5 py-3 text-sm font-medium"
              style={{ background: "var(--lx-lav-soft)", color: "var(--lx-lav-text)", border: "none" }}
            >
              Enroll loyalty
            </button>
          )}
          <button
            onClick={handleCheckout}
            className="pressable cursor-pointer rounded-lg px-5 py-3 text-sm font-medium text-white"
            style={{ background: "var(--lx-header-bg)", border: "none" }}
          >
            Process checkout
          </button>
        </div>
      </div>
    )
  },
  () => true
)

GuestProfilePage.displayName = "GuestProfilePage"

export default GuestProfilePage
