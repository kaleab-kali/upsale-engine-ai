"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useApp } from "@/lib/app-context"
import { ROOMS, NATIONALITIES, PURPOSES, CHANNELS } from "@/lib/data"

export function CheckInModal() {
  const router = useRouter()
  const {
    checkInOpen,
    setCheckInOpen,
    pastGuestDB,
    checkInNew,
    checkInReturning,
  } = useApp()

  const [search, setSearch] = useState("")
  const [name, setName] = useState("")
  const [nationality, setNationality] = useState("Ethiopian")
  const [roomId, setRoomId] = useState("deluxe")
  const [nights, setNights] = useState(3)
  const [purpose, setPurpose] = useState("Leisure")
  const [channel, setChannel] = useState("Direct")

  if (!checkInOpen) return null

  const filtered = pastGuestDB.filter((g) =>
    g.guest_name.toLowerCase().includes(search.toLowerCase())
  )

  const selectedRoom = ROOMS.find((r) => r.id === roomId) || ROOMS[1]

  async function handleNew() {
    const id = await checkInNew({
      name,
      nationality,
      roomId,
      nights,
      purpose,
      channel,
    })
    setCheckInOpen(false)
    setName("")
    router.push(`/guests/${id}`)
  }

  async function handleReturn(record: (typeof pastGuestDB)[0]) {
    const id = await checkInReturning(record)
    setCheckInOpen(false)
    setSearch("")
    router.push(`/guests/${id}`)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.5)" }}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl p-6"
        style={{
          background: "var(--lx-surface)",
          border: "1px solid var(--lx-border)",
        }}
      >
        {/* Returning guest search */}
        <div className="mb-6">
          <div
            className="mb-1.5 text-[10px] uppercase tracking-[3px]"
            style={{ color: "var(--lx-lav-text)" }}
          >
            Returning guest?
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search past guests..."
            className="mb-3 w-full rounded-lg px-3.5 py-2.5 text-[13px] outline-none"
            style={{
              background: "var(--lx-lav-soft)",
              border: "1px solid var(--lx-lav)",
              color: "var(--lx-text)",
            }}
          />
          {filtered.length > 0 && (
            <div className="flex flex-col gap-2">
              {filtered.map((g) => (
                <button
                  key={g.id}
                  onClick={() => handleReturn(g)}
                  className="w-full cursor-pointer rounded-lg p-3 text-left transition-colors"
                  style={{
                    background: "var(--lx-lav-soft)",
                    border: "1px solid var(--lx-border)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-sm font-medium"
                      style={{ color: "var(--lx-text)" }}
                    >
                      {g.guest_name}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-1 text-[9px] uppercase tracking-[1.5px]"
                      style={{
                        background: "var(--lx-lav-soft)",
                        color: "var(--lx-lav-text)",
                      }}
                    >
                      {g.loyalty} · GVS {g.gvs}
                    </span>
                  </div>
                  <div
                    className="mt-1 text-[11px]"
                    style={{ color: "var(--lx-text-soft)" }}
                  >
                    {g.past_visits.length} past visits ·{" "}
                    {g.nationality} · Last: {g.last_stay.room},{" "}
                    ${g.last_stay.spend}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          className="mb-6 h-px"
          style={{ background: "var(--lx-border)" }}
        />

        {/* New guest form */}
        <div
          className="mb-3 text-[10px] uppercase tracking-[3px]"
          style={{ color: "var(--lx-text-muted)" }}
        >
          New guest
        </div>

        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Guest name"
            className="w-full rounded-lg px-3.5 py-2.5 text-[13px] outline-none"
            style={{
              background: "var(--lx-bg)",
              border: "1px solid var(--lx-border)",
              color: "var(--lx-text)",
            }}
          />

          <div className="grid grid-cols-2 gap-3">
            <select
              value={nationality}
              onChange={(e) => setNationality(e.target.value)}
              className="rounded-lg px-3 py-2.5 text-[13px] outline-none"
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
              className="rounded-lg px-3 py-2.5 text-[13px] outline-none"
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

          {/* Room grid */}
          <div className="grid grid-cols-2 gap-2">
            {ROOMS.map((r) => (
              <button
                key={r.id}
                onClick={() => setRoomId(r.id)}
                className="cursor-pointer rounded-lg p-3 text-left transition-colors"
                style={{
                  background: "var(--lx-bg)",
                  border:
                    roomId === r.id
                      ? "2px solid var(--lx-mint)"
                      : "1px solid var(--lx-border)",
                }}
              >
                <div
                  className="text-xs font-medium"
                  style={{ color: "var(--lx-text)" }}
                >
                  {r.name}
                </div>
                <div
                  className="font-[family-name:var(--font-display)] text-lg"
                  style={{ color: "var(--lx-mint-text)" }}
                >
                  ${r.rate}
                  <span
                    className="text-[11px]"
                    style={{ color: "var(--lx-text-muted)" }}
                  >
                    /night
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setNights(Math.max(1, nights - 1))}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-none text-lg"
                style={{
                  background: "var(--lx-surface-alt)",
                  color: "var(--lx-text)",
                }}
              >
                -
              </button>
              <span className="w-16 text-center text-sm">
                {nights} nights
              </span>
              <button
                onClick={() => setNights(nights + 1)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border-none text-lg"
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
              className="flex-1 rounded-lg px-3 py-2 text-[13px] outline-none"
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

          <div className="flex gap-3">
            <button
              onClick={handleNew}
              className="flex-1 cursor-pointer rounded-lg py-3 text-sm font-medium text-white"
              style={{ background: "var(--lx-mint)", border: "none" }}
            >
              Check in {name || "Guest"} — $
              {selectedRoom.rate * nights}
            </button>
            <button
              onClick={() => setCheckInOpen(false)}
              className="cursor-pointer rounded-lg px-4 py-3 text-sm"
              style={{
                background: "transparent",
                border: "1px solid var(--lx-border)",
                color: "var(--lx-text-soft)",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
