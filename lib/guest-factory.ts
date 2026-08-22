import { ROOMS } from "@/lib/data"
import type { Guest, PastVisitRecord } from "@/lib/types"
import { calcGVS } from "@/lib/engine"

export interface NewStayInput {
  name: string
  nationality: string
  roomId: string
  nights: number
  purpose: string
  channel: string
}

export interface ReturningStayInput {
  roomId: string
  nights: number
  purpose: string
  channel: string
}

const guestBase = (
  name: string,
  nationality: string,
  roomName: string,
  rate: number,
  nights: number,
  purpose: string,
  channel: string,
  loyalty: Guest["loyalty"]
): Omit<Guest, "services" | "offers" | "past_visits"> => ({
  id: "",
  name,
  nationality,
  room: roomName,
  rate,
  nights,
  purpose,
  channel,
  total_spend: rate * nights,
  room_revenue: rate * nights,
  ancillary: 0,
  gvs: 0,
  loyalty,
  status: "in-house",
  offers_made: 0,
  offers_accepted: 0,
})

export const buildNewGuest = (
  data: NewStayInput
): Omit<Guest, "services" | "offers" | "past_visits"> => {
  const room = ROOMS.find((r) => r.id === data.roomId) ?? ROOMS[1]
  const base = guestBase(
    data.name || "New Guest",
    data.nationality,
    room.name,
    room.rate,
    data.nights,
    data.purpose,
    data.channel,
    "none"
  )
  return { ...base, gvs: calcGVS({ ...base, services: [], offers: [], past_visits: [] }) }
}

export const buildReturningGuest = (
  record: PastVisitRecord,
  stay: ReturningStayInput
): Omit<Guest, "services" | "offers" | "past_visits"> => {
  const room = ROOMS.find((r) => r.id === stay.roomId) ?? ROOMS[1]
  const base = guestBase(
    record.guest_name,
    record.nationality,
    room.name,
    room.rate,
    stay.nights,
    stay.purpose,
    stay.channel,
    record.loyalty as Guest["loyalty"]
  )
  return {
    ...base,
    gvs: calcGVS({
      ...base,
      services: [],
      offers: [],
      past_visits: record.past_visits ?? [],
    }),
  }
}
