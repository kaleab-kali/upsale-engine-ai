export interface Guest {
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
  loyalty: "none" | "bronze" | "silver" | "gold"
  status: "in-house" | "checked-out"
  offers_made: number
  offers_accepted: number
  services: ServiceEntry[]
  offers: OfferEntry[]
  past_visits: PastVisit[]
}

export interface ServiceEntry {
  name: string
  price: number
  time: string
}

export interface OfferEntry {
  title: string
  price: number
  accepted: boolean
  trigger_id: string
}

export interface PastVisit {
  nights: number
  room: string
  spend: number
  services: string[]
  offers: { title: string; accepted: boolean }[]
}

export interface PastVisitRecord {
  id: string
  guest_name: string
  nationality: string
  purpose: string
  loyalty: string
  gvs: number
  past_visits: PastVisit[]
  last_stay: PastVisit
}

export interface Service {
  id: string
  name: string
  price: number
  department: string
}

export interface Trigger {
  id: string
  label: string
  context: string
  basePrice: number
}

export interface OfferTemplate {
  title: string
  description: string
}

export interface RoomType {
  id: string
  name: string
  rate: number
}

export interface PriceResult {
  final: number
  original: number
  discount: number
  reason: string
}

export interface ReasoningStep {
  label: string
  text: string
}

export interface ReasoningResult {
  steps: ReasoningStep[]
  source?: "ai" | "local"
  offer: {
    title: string
    description: string
    price: number
    original_price: number
    discount_pct: number
    confidence: number
    trigger_id: string
  }
}

export type Language = "en" | "am"

export interface ReasoningChain {
  profile: string
  patterns: string
  capacity: string
  price_math: string
  history: string | null
  decision: string
}

export interface AllOfferRecord {
  title: string
  price: number
  accepted: boolean
  guest_name: string
  trigger_id: string
}
