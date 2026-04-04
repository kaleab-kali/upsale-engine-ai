"use client"

import React, { useState, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"
import { ROOMS, NATIONALITIES, PURPOSES, CHANNELS } from "@/lib/data"
import { calcPrice } from "@/lib/engine"
import type { PastVisitRecord } from "@/lib/types"

const CheckInPage = React.memo(
  () => {
    const router = useRouter()
    const {
      pastGuestDB,
      occupancy,
      checkInNew,
      checkInReturning,
    } = useApp()

    const [name, setName] = useState("")
    const [nationality, setNationality] = useState("Ethiopian")
    const [roomId, setRoomId] = useState("deluxe")
    const [nights, setNights] = useState(3)
    const [purpose, setPurpose] = useState("Leisure")
    const [channel, setChannel] = useState("Direct")
    const [search, setSearch] = useState("")

    const selectedRoom = useMemo(
      () => ROOMS.find((r) => r.id === roomId) ?? ROOMS[1],
      [roomId]
    )

    const roomTotal = useMemo(
      () => calcPrice(selectedRoom.rate, occupancy).final * nights,
      [selectedRoom, occupancy, nights]
    )

    const pricedRooms = useMemo(
      () =>
        ROOMS.map((r) => ({
          ...r,
          priced: calcPrice(r.rate, occupancy),
        })),
      [occupancy]
    )

    const filteredPastGuests = useMemo(
      () =>
        pastGuestDB.filter((g) =>
          g.guest_name.toLowerCase().includes(search.toLowerCase())
        ),
      [pastGuestDB, search]
    )

    const handleNew = useCallback(async () => {
      const id = await checkInNew({
        name,
        nationality,
        roomId,
        nights,
        purpose,
        channel,
      })
      setName("")
      router.push(`/guests/${id}`)
    }, [name, nationality, roomId, nights, purpose, channel, checkInNew, router])

    const handleReturn = useCallback(
      async (record: PastVisitRecord) => {
        const id = await checkInReturning(record)
        router.push(`/guests/${id}`)
      },
      [checkInReturning, router]
    )

    const handleDecrementNights = useCallback(
      () => setNights((n) => Math.max(1, n - 1)),
      []
    )

    const handleIncrementNights = useCallback(
      () => setNights((n) => n + 1),
      []
    )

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

        {/* New Guest Section */}
        <div
          className="rounded-xl p-5 sm:p-7"
          style={{
            background: "var(--lx-surface)",
            border: "1px solid var(--lx-border)",
            boxShadow: "var(--lx-shadow)",
          }}
        >
          <div
            className="mb-4 flex items-center gap-2"
          >
            <div
              className="h-2 w-2 rounded-full"
              style={{ background: "var(--lx-mint)" }}
            />
            <span
              className="text-xs font-medium uppercase tracking-widest"
              style={{ color: "var(--lx-mint-text)" }}
            >
              New Guest
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Guest name"
              className="w-full rounded-lg px-4 py-3 text-[15px] outline-none"
              style={{
                background: "var(--lx-bg)",
                border: "1px solid var(--lx-border)",
                color: "var(--lx-text)",
              }}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <select
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                className="rounded-lg px-4 py-3 text-[15px] outline-none"
                style={{
                  background: "var(--lx-bg)",
                  border: "1px solid var(--lx-border)",
                  color: "var(--lx-text)",
                }}
              >
                {NATIONALITIES.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="rounded-lg px-4 py-3 text-[15px] outline-none"
                style={{
                  background: "var(--lx-bg)",
                  border: "1px solid var(--lx-border)",
                  color: "var(--lx-text)",
                }}
              >
                {PURPOSES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {pricedRooms.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRoomId(r.id)}
                  className="cursor-pointer rounded-lg p-4 text-left transition-all"
                  style={{
                    background: "var(--lx-bg)",
                    border:
                      roomId === r.id
                        ? "2px solid var(--lx-mint)"
                        : "1px solid var(--lx-border)",
                  }}
                >
                  <div
                    className="text-sm font-medium"
                    style={{ color: "var(--lx-text)" }}
                  >
                    {r.name}
                  </div>
                  <div
                    className="mt-1 font-[family-name:var(--font-display)] text-xl"
                    style={{ color: "var(--lx-mint-text)" }}
                  >
                    Br {r.priced.final}
                    <span
                      className="text-sm font-normal"
                      style={{ color: "var(--lx-text-muted)" }}
                    >
                      /night
                    </span>
                  </div>
                  {r.priced.discount > 0 && (
                    <div
                      className="mt-0.5 text-xs"
                      style={{ color: "var(--lx-coral-text)" }}
                    >
                      -{r.priced.discount}% off Br {r.rate}
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleDecrementNights}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-none text-lg"
                  style={{
                    background: "var(--lx-surface-alt)",
                    color: "var(--lx-text)",
                  }}
                >
                  -
                </button>
                <span
                  className="w-20 text-center text-[15px] font-medium"
                  style={{ color: "var(--lx-text)" }}
                >
                  {nights} nights
                </span>
                <button
                  onClick={handleIncrementNights}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-none text-lg"
                  style={{
                    background: "var(--lx-surface-alt)",
                    color: "var(--lx-text)",
                  }}
                >
                  +
                </button>
              </div>

              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="rounded-lg px-4 py-2.5 text-[15px] outline-none sm:flex-1"
                style={{
                  background: "var(--lx-bg)",
                  border: "1px solid var(--lx-border)",
                  color: "var(--lx-text)",
                }}
              >
                {CHANNELS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

            <button
              onClick={handleNew}
              disabled={!name.trim()}
              className="w-full cursor-pointer rounded-lg py-3.5 text-[15px] font-medium text-white disabled:opacity-50 sm:w-auto sm:px-8"
              style={{ background: "var(--lx-mint)", border: "none" }}
            >
              Check in {name || "Guest"} — Br {roomTotal}
            </button>
          </div>
        </div>

        {/* Returning Guest Section */}
        <div
          className="rounded-xl p-5 sm:p-7"
          style={{
            background: "var(--lx-surface)",
            border: "1px solid var(--lx-border)",
            boxShadow: "var(--lx-shadow)",
          }}
        >
          <div className="mb-4 flex items-center gap-2">
            <div
              className="h-2 w-2 rounded-full"
              style={{ background: "var(--lx-lav)" }}
            />
            <span
              className="text-xs font-medium uppercase tracking-widest"
              style={{ color: "var(--lx-lav-text)" }}
            >
              Returning Guest
            </span>
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search past guests by name..."
            className="mb-4 w-full rounded-lg px-4 py-3 text-[15px] outline-none"
            style={{
              background: "var(--lx-lav-soft)",
              border: "1px solid var(--lx-lav)",
              color: "var(--lx-text)",
            }}
          />

          {filteredPastGuests.length === 0 ? (
            <div
              className="py-6 text-center text-[15px]"
              style={{ color: "var(--lx-text-muted)" }}
            >
              No past guests found.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredPastGuests.map((g) => (
                <button
                  key={g.id}
                  onClick={() => handleReturn(g)}
                  className="w-full cursor-pointer rounded-xl p-4 text-left transition-all hover:opacity-90 sm:p-5"
                  style={{
                    background: "var(--lx-lav-soft)",
                    border: "1px solid var(--lx-border)",
                  }}
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-[15px] font-medium"
                        style={{ color: "var(--lx-text)" }}
                      >
                        {g.guest_name}
                      </span>
                      <span
                        className="rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-wider"
                        style={{
                          background: "var(--lx-lav-soft)",
                          color: "var(--lx-lav-text)",
                        }}
                      >
                        {g.loyalty} · GVS {g.gvs}
                      </span>
                    </div>
                    <span
                      className="text-sm"
                      style={{ color: "var(--lx-text-soft)" }}
                    >
                      {g.past_visits.length} past visits
                    </span>
                  </div>
                  <div
                    className="mt-2 text-sm"
                    style={{ color: "var(--lx-text-soft)" }}
                  >
                    {g.nationality} · Last stay: {g.last_stay.room}, Br{" "}
                    {g.last_stay.spend} · Services:{" "}
                    {g.last_stay.services?.join(", ")}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  },
  () => true
)

CheckInPage.displayName = "CheckInPage"

export default CheckInPage
