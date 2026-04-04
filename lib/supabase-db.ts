import { supabase } from "@/lib/supabase"
import type { Guest, PastVisitRecord } from "@/lib/types"

export const fetchGuests = async (): Promise<Guest[]> => {
  const { data: rows } = await supabase
    .from("guests")
    .select("*")
    .order("created_at", { ascending: false })

  if (!rows) return []

  const guests: Guest[] = []

  for (const row of rows) {
    const { data: services } = await supabase
      .from("guest_services")
      .select("*")
      .eq("guest_id", row.id)
      .order("created_at", { ascending: true })

    const { data: offers } = await supabase
      .from("offers")
      .select("*")
      .eq("guest_id", row.id)
      .order("created_at", { ascending: true })

    const { data: pastVisits } = await supabase
      .from("past_visits")
      .select("*")
      .eq("guest_name", row.name)
      .order("created_at", { ascending: true })

    guests.push({
      id: row.id,
      name: row.name,
      nationality: row.nationality,
      room: row.room,
      rate: row.rate,
      nights: row.nights,
      purpose: row.purpose,
      channel: row.channel,
      total_spend: row.total_spend,
      room_revenue: row.room_revenue,
      ancillary: row.ancillary,
      gvs: row.gvs,
      loyalty: row.loyalty,
      status: row.status === "in-house" ? "in-house" : "checked-out",
      offers_made: row.offers_made,
      offers_accepted: row.offers_accepted,
      services: (services ?? []).map((s) => ({
        name: s.service_name,
        price: s.price,
        time: new Date(s.created_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      })),
      offers: (offers ?? []).map((o) => ({
        title: o.title,
        price: o.price,
        accepted: o.accepted,
        trigger_id: o.trigger_type,
      })),
      past_visits: (pastVisits ?? []).map((pv) => pv.visit_data),
    })
  }

  return guests
}

export const insertGuest = async (
  guest: Omit<Guest, "services" | "offers" | "past_visits">
): Promise<string | null> => {
  const { data, error } = await supabase
    .from("guests")
    .insert({
      name: guest.name,
      nationality: guest.nationality,
      room: guest.room,
      rate: guest.rate,
      nights: guest.nights,
      purpose: guest.purpose,
      channel: guest.channel,
      total_spend: guest.total_spend,
      room_revenue: guest.room_revenue,
      ancillary: guest.ancillary,
      gvs: guest.gvs,
      loyalty: guest.loyalty,
      status: guest.status,
      offers_made: guest.offers_made,
      offers_accepted: guest.offers_accepted,
    })
    .select("id")
    .single()

  if (error || !data) return null
  return data.id
}

export const updateGuest = async (
  id: string,
  updates: Record<string, unknown>
): Promise<void> => {
  await supabase.from("guests").update(updates).eq("id", id)
}

export const insertService = async (
  guestId: string,
  serviceName: string,
  department: string,
  price: number
): Promise<void> => {
  await supabase.from("guest_services").insert({
    guest_id: guestId,
    service_name: serviceName,
    department,
    price,
  })
}

export const insertOffer = async (
  guestId: string,
  offer: {
    title: string
    description: string
    price: number
    original_price: number
    discount_pct: number
    confidence: number
    trigger_type: string
    accepted: boolean
    reasoning: Record<string, string | null>
  }
): Promise<void> => {
  await supabase.from("offers").insert({
    guest_id: guestId,
    ...offer,
  })
}

export const fetchPastVisits = async (): Promise<PastVisitRecord[]> => {
  const { data } = await supabase
    .from("past_visits")
    .select("*")
    .order("created_at", { ascending: true })

  if (!data) return []

  const grouped: Record<string, PastVisitRecord> = {}

  for (const row of data) {
    if (!grouped[row.guest_name]) {
      grouped[row.guest_name] = {
        id: row.id,
        guest_name: row.guest_name,
        nationality: row.nationality,
        purpose: row.purpose ?? "",
        loyalty: row.loyalty ?? "none",
        gvs: row.gvs ?? 0,
        past_visits: [],
        last_stay: row.visit_data,
      }
    }
    grouped[row.guest_name].past_visits.push(row.visit_data)
    grouped[row.guest_name].last_stay = row.visit_data
    grouped[row.guest_name].loyalty = row.loyalty ?? "none"
    grouped[row.guest_name].gvs = row.gvs ?? 0
  }

  return Object.values(grouped)
}

export const insertPastVisit = async (
  guestName: string,
  nationality: string,
  purpose: string,
  loyalty: string,
  gvs: number,
  visitData: {
    nights: number
    room: string
    spend: number
    services: string[]
    offers: { title: string; accepted: boolean }[]
  }
): Promise<void> => {
  await supabase.from("past_visits").insert({
    guest_name: guestName,
    nationality,
    purpose,
    loyalty,
    gvs,
    visit_data: visitData,
  })
}
