"use client"

import React, { use, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"
import { SERVICES } from "@/lib/data"
import { calcPrice } from "@/lib/engine"

const GVS_GOLD = 75 as const
const GVS_SILVER = 55 as const
const GVS_HIGH = 65 as const
const GVS_MID = 40 as const
const PERCENT = 100 as const

const GuestProfilePage = React.memo(
  ({ params }: { params: Promise<{ id: string }> }) => {
    const { id } = use(params)
    const router = useRouter()
    const { guests, occupancy, addService, enrollLoyalty, processCheckout } = useApp()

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

    const revenueStats = useMemo(
      () =>
        guest
          ? [
              { label: "Total", value: `Br ${guest.total_spend}` },
              { label: "Room", value: `Br ${guest.room_revenue}` },
              { label: "Ancillary", value: `Br ${guest.ancillary}` },
              { label: "Ratio", value: `${ancillaryRatio}%` },
            ]
          : [],
      [guest, ancillaryRatio]
    )

    const pricedServices = useMemo(
      () =>
        SERVICES.map((svc) => ({
          ...svc,
          priced: calcPrice(svc.price, occupancy),
        })),
      [occupancy]
    )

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

    if (!guest) {
      return (
        <div className="py-20 text-center text-sm" style={{ color: "var(--lx-text-soft)" }}>
          Guest not found.
        </div>
      )
    }

    const acceptedOffers = guest.offers.filter((o) => o.accepted)

    return (
      <div className="flex flex-col gap-5">
        <div
          className="rounded-xl p-5 sm:p-7"
          style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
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
            <div className="text-right">
              <div
                className="font-[family-name:var(--font-display)] text-4xl tracking-tight sm:text-5xl"
                style={{
                  color:
                    guest.gvs >= GVS_HIGH
                      ? "var(--lx-mint)"
                      : guest.gvs >= GVS_MID
                        ? "var(--lx-amber)"
                        : "var(--lx-coral)",
                }}
              >
                {guest.gvs}
              </div>
              <div
                className="text-xs font-medium uppercase tracking-wider"
                style={{ color: "var(--lx-text-muted)" }}
              >
                {tierLabel} tier
              </div>
            </div>
          </div>

          {(guest.past_visits?.length ?? 0) > 0 && (
            <div
              className="mt-4 rounded-lg p-3 sm:p-4"
              style={{ background: "var(--lx-lav-soft)", color: "var(--lx-lav-text)" }}
            >
              <div className="mb-2 text-xs font-medium uppercase tracking-wider">Past visits</div>
              {guest.past_visits?.map((v, i) => (
                <div key={`visit-${i}`} className="mb-1 text-sm">
                  Visit {i + 1}: {v.nights}N in {v.room}, Br {v.spend}. Services: {v.services?.join(", ")}
                  {(v.offers?.length ?? 0) > 0 && (
                    <>
                      {" "}· Offers:{" "}
                      {v.offers.map((o) => `${o.title} (${o.accepted ? "accepted" : "declined"})`).join(", ")}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className="grid grid-cols-2 overflow-hidden rounded-[10px] sm:grid-cols-4"
          style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", gap: "1px" }}
        >
          {revenueStats.map((cell) => (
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
            <div className="grid grid-cols-2 gap-2">
              {pricedServices.map((svc) => (
                <button
                  key={svc.id}
                  onClick={() => handleAddService(svc.id)}
                  className="cursor-pointer rounded-lg p-2.5 text-left transition-colors hover:opacity-80"
                  style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)" }}
                >
                  <div className="text-xs font-medium" style={{ color: "var(--lx-text)" }}>
                    {svc.name}
                  </div>
                  <div className="text-sm" style={{ color: "var(--lx-mint-text)" }}>
                    Br {svc.priced.final}
                  </div>
                </button>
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
                  Room ({guest.nights}N × Br {guest.rate})
                </span>
                <span style={{ color: "var(--lx-text)" }}>Br {guest.room_revenue}</span>
              </div>
              {guest.services.map((svc, i) => (
                <div
                  key={`svc-${i}`}
                  className="flex justify-between py-1 text-sm"
                  style={{ borderBottom: "1px solid var(--lx-border)" }}
                >
                  <span style={{ color: "var(--lx-text-soft)" }}>
                    {svc.name}{" "}
                    <span className="text-[10px]" style={{ color: "var(--lx-text-muted)" }}>
                      {svc.time}
                    </span>
                  </span>
                  <span style={{ color: "var(--lx-text)" }}>Br {svc.price}</span>
                </div>
              ))}
              {acceptedOffers.map((o, i) => (
                <div
                  key={`offer-${i}`}
                  className="flex justify-between py-1 text-sm"
                  style={{ borderBottom: "1px solid var(--lx-border)" }}
                >
                  <span style={{ color: "var(--lx-amber-text)" }}>{o.title} (AI offer)</span>
                  <span style={{ color: "var(--lx-text)" }}>Br {o.price}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between pt-2 text-sm font-medium">
                <span style={{ color: "var(--lx-text)" }}>Total</span>
                <span
                  className="font-[family-name:var(--font-display)] text-lg"
                  style={{ color: "var(--lx-mint-text)" }}
                >
                  Br {guest.total_spend}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          {guest.loyalty === "none" && (
            <button
              onClick={handleEnrollLoyalty}
              className="cursor-pointer rounded-lg px-5 py-3 text-sm font-medium"
              style={{ background: "var(--lx-lav-soft)", color: "var(--lx-lav-text)", border: "none" }}
            >
              Enroll loyalty
            </button>
          )}
          <button
            onClick={handleCheckout}
            className="cursor-pointer rounded-lg px-5 py-3 text-sm font-medium text-white"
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
