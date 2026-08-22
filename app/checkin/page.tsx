"use client"

import React, { useState, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"
import { ROOMS, NATIONALITIES, PURPOSES, CHANNELS } from "@/lib/data"
import { calcPrice } from "@/lib/engine"
import type { PastVisitRecord } from "@/lib/types"

const TAB_NEW = "new" as const
const TAB_RETURNING = "returning" as const

const CheckInPage = React.memo(
  () => {
    const router = useRouter()
    const { pastGuestDB, guests, occupancy, checkInNew, checkInReturning, dbReady } = useApp()

    const [activeTab, setActiveTab] = useState<typeof TAB_NEW | typeof TAB_RETURNING>(TAB_NEW)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const [name, setName] = useState("")
    const [nationality, setNationality] = useState("Ethiopian")
    const [roomId, setRoomId] = useState("lakeview")
    const [nights, setNights] = useState(3)
    const [purpose, setPurpose] = useState("Leisure")
    const [channel, setChannel] = useState("Direct")

    const [search, setSearch] = useState("")
    const [selectedRecord, setSelectedRecord] = useState<PastVisitRecord | null>(null)
    const [retRoomId, setRetRoomId] = useState("lakeview")
    const [retNights, setRetNights] = useState(3)
    const [retPurpose, setRetPurpose] = useState("Leisure")
    const [retChannel, setRetChannel] = useState("Direct")

    const activeGuestNames = useMemo(
      () => new Set(guests.filter((g) => g.status === "in-house").map((g) => g.name.toLowerCase())),
      [guests]
    )

    const filteredPastGuests = useMemo(
      () =>
        pastGuestDB.filter(
          (g) =>
            g.guest_name.toLowerCase().includes(search.toLowerCase()) &&
            !activeGuestNames.has(g.guest_name.toLowerCase())
        ),
      [pastGuestDB, search, activeGuestNames]
    )

    const pricedRooms = useMemo(
      () => ROOMS.map((r) => ({ ...r, priced: calcPrice(r.rate, occupancy) })),
      [occupancy]
    )

    const selectedRoom = useMemo(
      () => ROOMS.find((r) => r.id === roomId) ?? ROOMS[1],
      [roomId]
    )

    const roomTotal = useMemo(
      () => calcPrice(selectedRoom.rate, occupancy).final * nights,
      [selectedRoom, occupancy, nights]
    )

    const retSelectedRoom = useMemo(
      () => ROOMS.find((r) => r.id === retRoomId) ?? ROOMS[1],
      [retRoomId]
    )

    const retRoomTotal = useMemo(
      () => calcPrice(retSelectedRoom.rate, occupancy).final * retNights,
      [retSelectedRoom, occupancy, retNights]
    )

    const handleNew = useCallback(async () => {
      if (isSubmitting || !dbReady || !name.trim()) return
      setIsSubmitting(true)
      const id = await checkInNew({ name, nationality, roomId, nights, purpose, channel })
      setIsSubmitting(false)
      if (!id) return
      setName("")
      router.push(`/guests/${id}`)
    }, [isSubmitting, dbReady, name, nationality, roomId, nights, purpose, channel, checkInNew, router])

    const handleSelectReturning = useCallback((record: PastVisitRecord) => {
      setSelectedRecord(record)
      setRetPurpose(record.purpose || "Leisure")
    }, [])

    const handleReturnCheckIn = useCallback(async () => {
      if (isSubmitting || !dbReady || !selectedRecord) return
      setIsSubmitting(true)
      const id = await checkInReturning(selectedRecord, {
        roomId: retRoomId,
        nights: retNights,
        purpose: retPurpose,
        channel: retChannel,
      })
      setIsSubmitting(false)
      if (!id) return
      router.push(`/guests/${id}`)
    }, [isSubmitting, dbReady, selectedRecord, retRoomId, retNights, retPurpose, retChannel, checkInReturning, router])

    return (
      <div className="flex flex-col gap-7">
        <div>
          <div
            className="mb-1 font-[family-name:var(--font-display)] text-xl sm:text-2xl"
            style={{ color: "var(--lx-text)" }}
          >
            Check In
          </div>
          <div className="text-[15px]" style={{ color: "var(--lx-text-soft)" }}>
            Register a new guest or welcome back a returning one.
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0" style={{ borderBottom: "1px solid var(--lx-border)" }}>
          <button
            onClick={() => setActiveTab(TAB_NEW)}
            className="px-5 py-3 text-sm font-medium transition-all"
            style={{
              color: activeTab === TAB_NEW ? "var(--lx-mint)" : "var(--lx-text-soft)",
              borderBottom: activeTab === TAB_NEW ? "2px solid var(--lx-mint)" : "2px solid transparent",
              background: "transparent",
              border: "none",
              borderBottomWidth: 2,
              borderBottomStyle: "solid",
              borderBottomColor: activeTab === TAB_NEW ? "var(--lx-mint)" : "transparent",
              cursor: "pointer",
            }}
          >
            New Guest
          </button>
          <button
            onClick={() => setActiveTab(TAB_RETURNING)}
            className="px-5 py-3 text-sm font-medium transition-all"
            style={{
              color: activeTab === TAB_RETURNING ? "var(--lx-lav)" : "var(--lx-text-soft)",
              background: "transparent",
              border: "none",
              borderBottomWidth: 2,
              borderBottomStyle: "solid",
              borderBottomColor: activeTab === TAB_RETURNING ? "var(--lx-lav)" : "transparent",
              cursor: "pointer",
            }}
          >
            Returning Guest
          </button>
        </div>

        {/* NEW GUEST TAB */}
        {activeTab === TAB_NEW && (
          <div
            className="rounded-xl p-5 sm:p-7"
            style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
          >
            <div className="flex flex-col gap-4">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Guest name"
                className="w-full rounded-lg px-4 py-3 text-[15px] outline-none"
                style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <select value={nationality} onChange={(e) => setNationality(e.target.value)} className="rounded-lg px-4 py-3 text-[15px] outline-none" style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}>
                  {NATIONALITIES.map((n) => (<option key={n}>{n}</option>))}
                </select>
                <select value={purpose} onChange={(e) => setPurpose(e.target.value)} className="rounded-lg px-4 py-3 text-[15px] outline-none" style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}>
                  {PURPOSES.map((p) => (<option key={p}>{p}</option>))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {pricedRooms.map((r) => (
                  <button key={r.id} onClick={() => setRoomId(r.id)} className="cursor-pointer rounded-lg p-4 text-left transition-all" style={{ background: "var(--lx-bg)", border: roomId === r.id ? "2px solid var(--lx-mint)" : "1px solid var(--lx-border)" }}>
                    <div className="text-sm font-medium" style={{ color: "var(--lx-text)" }}>{r.name}</div>
                    <div className="mt-1 font-[family-name:var(--font-display)] text-xl" style={{ color: "var(--lx-mint-text)" }}>Br {r.priced.final}<span className="text-sm font-normal" style={{ color: "var(--lx-text-muted)" }}>/night</span></div>
                    {r.priced.discount > 0 && (<div className="mt-0.5 text-xs" style={{ color: "var(--lx-coral-text)" }}>-{r.priced.discount}% off Br {r.rate}</div>)}
                  </button>
                ))}
              </div>

              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <button onClick={() => setNights((n) => Math.max(1, n - 1))} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-none text-lg" style={{ background: "var(--lx-surface-alt)", color: "var(--lx-text)" }}>-</button>
                  <span className="w-20 text-center text-[15px] font-medium" style={{ color: "var(--lx-text)" }}>{nights} nights</span>
                  <button onClick={() => setNights((n) => n + 1)} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-none text-lg" style={{ background: "var(--lx-surface-alt)", color: "var(--lx-text)" }}>+</button>
                </div>
                <select value={channel} onChange={(e) => setChannel(e.target.value)} className="rounded-lg px-4 py-2.5 text-[15px] outline-none sm:flex-1" style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}>
                  {CHANNELS.map((c) => (<option key={c}>{c}</option>))}
                </select>
              </div>

              <button onClick={handleNew} disabled={!name.trim() || isSubmitting} className="w-full cursor-pointer rounded-lg py-3.5 text-[15px] font-medium text-white disabled:opacity-50 sm:w-auto sm:px-8" style={{ background: "var(--lx-mint)", border: "none" }}>
                Check in {name || "Guest"} — Br {roomTotal}
              </button>
            </div>
          </div>
        )}

        {/* RETURNING GUEST TAB */}
        {activeTab === TAB_RETURNING && (
          <div className="flex flex-col gap-5">
            {/* Search */}
            <div
              className="rounded-xl p-5 sm:p-7"
              style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
            >
              <div className="mb-4 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full" style={{ background: "var(--lx-lav)" }} />
                <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--lx-lav-text)" }}>Search past guests</span>
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name..."
                className="mb-4 w-full rounded-lg px-4 py-3 text-[15px] outline-none"
                style={{ background: "var(--lx-lav-soft)", border: "1px solid var(--lx-lav)", color: "var(--lx-text)" }}
              />

              {filteredPastGuests.length === 0 ? (
                <div className="py-4 text-center text-[15px]" style={{ color: "var(--lx-text-muted)" }}>
                  {search ? "No matching past guests found." : "All past guests are currently checked in."}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {filteredPastGuests.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => handleSelectReturning(g)}
                      className="w-full cursor-pointer rounded-xl p-4 text-left transition-all hover:opacity-90"
                      style={{
                        background: selectedRecord?.id === g.id ? "var(--lx-lav-soft)" : "var(--lx-bg)",
                        border: selectedRecord?.id === g.id ? "2px solid var(--lx-lav)" : "1px solid var(--lx-border)",
                      }}
                    >
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[15px] font-medium" style={{ color: "var(--lx-text)" }}>{g.guest_name}</span>
                          <span className="rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider" style={{ background: "var(--lx-lav-soft)", color: "var(--lx-lav-text)" }}>{g.loyalty} · GVS {g.gvs}</span>
                        </div>
                        <span className="text-sm" style={{ color: "var(--lx-text-soft)" }}>{g.past_visits.length} past visits</span>
                      </div>
                      <div className="mt-2 text-sm" style={{ color: "var(--lx-text-soft)" }}>
                        {g.nationality} · Last: {g.last_stay.room}, Br {g.last_stay.spend}
                      </div>
                      <div className="mt-1 text-xs" style={{ color: "var(--lx-text-muted)" }}>
                        Services loved: {[...new Set(g.past_visits.flatMap((v) => v.services ?? []))].slice(0, 4).join(", ")}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stay details form — only shows after selecting a returning guest */}
            {selectedRecord && (
              <div
                className="rounded-xl p-5 sm:p-7"
                style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-lav)", boxShadow: "var(--lx-shadow)" }}
              >
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ background: "var(--lx-lav)" }} />
                  <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--lx-lav-text)" }}>
                    New stay for {selectedRecord.guest_name} (Visit #{selectedRecord.past_visits.length + 1})
                  </span>
                </div>

                {/* Past visit history summary */}
                <div className="mb-4 rounded-lg p-3" style={{ background: "var(--lx-lav-soft)" }}>
                  <div className="mb-1 text-xs font-medium uppercase tracking-wider" style={{ color: "var(--lx-lav-text)" }}>History</div>
                  {selectedRecord.past_visits.map((v, i) => (
                    <div key={`pv-${i}`} className="text-sm" style={{ color: "var(--lx-lav-text)" }}>
                      Visit {i + 1}: {v.nights}N in {v.room}, Br {v.spend} — {v.services?.join(", ")}
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <select value={retPurpose} onChange={(e) => setRetPurpose(e.target.value)} className="rounded-lg px-4 py-3 text-[15px] outline-none" style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}>
                      {PURPOSES.map((p) => (<option key={p}>{p}</option>))}
                    </select>
                    <select value={retChannel} onChange={(e) => setRetChannel(e.target.value)} className="rounded-lg px-4 py-3 text-[15px] outline-none" style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}>
                      {CHANNELS.map((c) => (<option key={c}>{c}</option>))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {pricedRooms.map((r) => (
                      <button key={r.id} onClick={() => setRetRoomId(r.id)} className="cursor-pointer rounded-lg p-4 text-left transition-all" style={{ background: "var(--lx-bg)", border: retRoomId === r.id ? "2px solid var(--lx-lav)" : "1px solid var(--lx-border)" }}>
                        <div className="text-sm font-medium" style={{ color: "var(--lx-text)" }}>{r.name}</div>
                        <div className="mt-1 font-[family-name:var(--font-display)] text-xl" style={{ color: "var(--lx-mint-text)" }}>Br {r.priced.final}<span className="text-sm font-normal" style={{ color: "var(--lx-text-muted)" }}>/night</span></div>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    <button onClick={() => setRetNights((n) => Math.max(1, n - 1))} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-none text-lg" style={{ background: "var(--lx-surface-alt)", color: "var(--lx-text)" }}>-</button>
                    <span className="w-20 text-center text-[15px] font-medium" style={{ color: "var(--lx-text)" }}>{retNights} nights</span>
                    <button onClick={() => setRetNights((n) => n + 1)} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-none text-lg" style={{ background: "var(--lx-surface-alt)", color: "var(--lx-text)" }}>+</button>
                  </div>

                  <button
                    onClick={handleReturnCheckIn}
                    disabled={isSubmitting}
                    className="w-full cursor-pointer rounded-lg py-3.5 text-[15px] font-medium text-white disabled:opacity-50 sm:w-auto sm:px-8"
                    style={{ background: "var(--lx-lav)", border: "none" }}
                  >
                    Check in {selectedRecord.guest_name} — Br {retRoomTotal}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    )
  },
  () => true
)

CheckInPage.displayName = "CheckInPage"

export default CheckInPage
