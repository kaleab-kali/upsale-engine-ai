"use client"

import React, { useMemo } from "react"
import Link from "next/link"
import { useApp } from "@/lib/app-context"

const GVS_HIGH = 65 as const
const GVS_MID = 40 as const

const GuestsListPage = React.memo(
  () => {
    const { guests } = useApp()

    const inHouse = useMemo(
      () => guests.filter((g) => g.status === "in-house"),
      [guests]
    )

    return (
      <div className="flex flex-col gap-5">
        <div>
          <div
            className="mb-1 font-[family-name:var(--font-display)] text-xl sm:text-2xl"
            style={{ color: "var(--lx-text)" }}
          >
            Guest Profiles
          </div>
          <div className="text-[13px]" style={{ color: "var(--lx-text-soft)" }}>
            {inHouse.length} guests currently in-house
          </div>
        </div>

        <div
          className="overflow-hidden rounded-xl"
          style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
        >
          {inHouse.map((g) => (
            <Link
              key={g.id}
              href={`/guests/${g.id}`}
              className="grid cursor-pointer grid-cols-[40px_1fr_auto] items-center gap-3.5 px-4 py-3.5 transition-colors hover:opacity-80 sm:px-5"
              style={{
                borderBottom: "1px solid var(--lx-border)",
                textDecoration: "none",
                color: "var(--lx-text)",
              }}
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-[10px] font-[family-name:var(--font-display)] text-[13px] font-medium"
                style={{
                  background:
                    g.gvs >= GVS_HIGH
                      ? "var(--lx-mint-soft)"
                      : g.gvs >= GVS_MID
                        ? "var(--lx-amber-soft)"
                        : "var(--lx-surface-alt)",
                  color:
                    g.gvs >= GVS_HIGH
                      ? "var(--lx-mint-text)"
                      : g.gvs >= GVS_MID
                        ? "var(--lx-amber-text)"
                        : "var(--lx-text-soft)",
                }}
              >
                {g.gvs}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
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
                      className="rounded-full px-2.5 py-1 text-[9px] uppercase tracking-[1.5px]"
                      style={{ background: "var(--lx-lav-soft)", color: "var(--lx-lav-text)" }}
                    >
                      Visit #{(g.past_visits?.length ?? 0) + 1}
                    </span>
                  )}
                  {g.loyalty !== "none" && (
                    <span
                      className="rounded-full px-2.5 py-1 text-[9px] uppercase tracking-[1.5px]"
                      style={{
                        background: g.loyalty === "gold" ? "var(--lx-mint-soft)" : "var(--lx-surface-alt)",
                        color: g.loyalty === "gold" ? "var(--lx-mint-text)" : "var(--lx-text-soft)",
                      }}
                    >
                      {g.loyalty}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-sm" style={{ color: "var(--lx-text-muted)" }}>
                  {g.room} · {g.nationality} · {g.purpose} · {g.nights}N · {g.channel}
                </div>
              </div>
              <div className="text-right">
                <div
                  className="font-[family-name:var(--font-display)] text-[16px]"
                  style={{ color: "var(--lx-mint-text)" }}
                >
                  Br {g.total_spend}
                </div>
                <div className="text-sm" style={{ color: "var(--lx-text-muted)" }}>
                  {g.services.length} services
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    )
  },
  () => true
)

GuestsListPage.displayName = "GuestsListPage"

export default GuestsListPage
