import { supabase } from "@/lib/supabase"
import type { Guest, PastVisitRecord } from "@/lib/types"

export interface DbResult<T> {
  data: T | null
  error: string | null
}

const toError = (message: string | null | undefined): string | null => message ?? null

interface GuestRow {
  id: string
  name: string
  nationality: string
  room: string
  rate: number
  nights: number
  purpose: string
  channel: string
  total_spend: number
  room_revenue: number
  ancillary: number
  gvs: number
  loyalty: string
  status: string
  offers_made: number
  offers_accepted: number
}

interface ServiceRow {
  guest_id: string
  service_name: string
  price: number
  created_at: string
}

interface OfferRow {
  guest_id: string
  title: string
  price: number
  accepted: boolean
  trigger_type: string
}

interface VisitRow {
  guest_name: string
  visit_data: Guest["past_visits"][0]
}

export const fetchGuests = async (): Promise<DbResult<Guest[]>> => {
  const [guestsRes, servicesRes, offersRes, visitsRes] = await Promise.all([
    supabase.from("guests").select("*").order("created_at", { ascending: false }),
    supabase.from("guest_services")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase.from("offers").select("*").order("created_at", { ascending: true }),
    supabase.from("past_visits")
      .select("guest_name, visit_data")
      .order("created_at", { ascending: true }),
  ])

  const error =
    toError(guestsRes.error?.message) ??
    toError(servicesRes.error?.message) ??
    toError(offersRes.error?.message) ??
    toError(visitsRes.error?.message)
  if (error || !guestsRes.data) return { data: null, error }

  const servicesByGuest = new Map<string, ServiceRow[]>()
  for (const row of (servicesRes.data ?? []) as ServiceRow[]) {
    const list = servicesByGuest.get(row.guest_id) ?? []
    list.push(row)
    servicesByGuest.set(row.guest_id, list)
  }

  const offersByGuest = new Map<string, OfferRow[]>()
  for (const row of (offersRes.data ?? []) as OfferRow[]) {
    const list = offersByGuest.get(row.guest_id) ?? []
    list.push(row)
    offersByGuest.set(row.guest_id, list)
  }

  const visitsByName = new Map<string, VisitRow["visit_data"][]>()
  for (const row of (visitsRes.data ?? []) as VisitRow[]) {
    const list = visitsByName.get(row.guest_name) ?? []
    list.push(row.visit_data)
    visitsByName.set(row.guest_name, list)
  }

  const guests: Guest[] = (guestsRes.data as GuestRow[]).map((row) => ({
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
    loyalty: row.loyalty as Guest["loyalty"],
    status: row.status === "in-house" ? "in-house" : "checked-out",
    offers_made: row.offers_made,
    offers_accepted: row.offers_accepted,
    services: (servicesByGuest.get(row.id) ?? []).map((s) => ({
      name: s.service_name,
      price: s.price,
      time: new Date(s.created_at).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    })),
    offers: (offersByGuest.get(row.id) ?? []).map((o) => ({
      title: o.title,
      price: o.price,
      accepted: o.accepted,
      trigger_id: o.trigger_type,
    })),
    past_visits: visitsByName.get(row.name) ?? [],
  }))

  return { data: guests, error: null }
}

export const insertGuest = async (
  guest: Omit<Guest, "services" | "offers" | "past_visits">
): Promise<DbResult<string>> => {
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

  if (error || !data) {
    return { data: null, error: error?.message ?? "Failed to create guest" }
  }
  return { data: data.id as string, error: null }
}

export const updateGuest = async (
  id: string,
  updates: Record<string, unknown>
): Promise<DbResult<null>> => {
  const { error } = await supabase.from("guests").update(updates).eq("id", id)
  return { data: null, error: toError(error?.message) }
}

export const insertService = async (
  guestId: string,
  serviceName: string,
  department: string,
  price: number
): Promise<DbResult<null>> => {
  const { error } = await supabase.from("guest_services").insert({
    guest_id: guestId,
    service_name: serviceName,
    department,
    price,
  })
  return { data: null, error: toError(error?.message) }
}

export interface OfferInsert {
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

export const insertOffer = async (
  guestId: string,
  offer: OfferInsert
): Promise<DbResult<null>> => {
  const { error } = await supabase.from("offers").insert({
    guest_id: guestId,
    ...offer,
  })
  return { data: null, error: toError(error?.message) }
}

export const fetchPastVisits = async (): Promise<DbResult<PastVisitRecord[]>> => {
  const { data, error } = await supabase
    .from("past_visits")
    .select("*")
    .order("created_at", { ascending: true })

  if (error) return { data: null, error: error.message }
  if (!data) return { data: [], error: null }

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

  return { data: Object.values(grouped), error: null }
}

export interface PastVisitInsert {
  nights: number
  room: string
  spend: number
  services: string[]
  offers: { title: string; accepted: boolean }[]
}

export const insertPastVisit = async (
  guestName: string,
  nationality: string,
  purpose: string,
  loyalty: string,
  gvs: number,
  visitData: PastVisitInsert
): Promise<DbResult<null>> => {
  const { error } = await supabase.from("past_visits").insert({
    guest_name: guestName,
    nationality,
    purpose,
    loyalty,
    gvs,
    visit_data: visitData,
  })
  return { data: null, error: toError(error?.message) }
}
