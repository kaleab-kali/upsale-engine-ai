import type {
  Service,
  Trigger,
  OfferTemplate,
  RoomType,
} from "./types"

export const CURRENCY = "Br" as const

export const KURIFTU_BRANCHES = [
  "Bahir Dar (Lake Tana)",
  "Bishoftu",
  "Adama",
  "African Village (Addis Ababa)",
  "Entoto",
  "Langano",
  "Afar (Semera)",
] as const

export const SERVICES: Service[] = [
  { id: "swedish-massage", name: "Swedish Massage", price: 2800, department: "Spa & Wellness" },
  { id: "aromatherapy", name: "Aromatherapy Treatment", price: 3200, department: "Spa & Wellness" },
  { id: "foot-massage", name: "Foot Massage", price: 1500, department: "Spa & Wellness" },
  { id: "herbal-facial", name: "Herbal Facial", price: 2200, department: "Spa & Wellness" },
  { id: "manicure-pedicure", name: "Manicure & Pedicure", price: 1800, department: "Spa & Wellness" },
  { id: "steam-sauna", name: "Steam Room & Sauna", price: 1200, department: "Spa & Wellness" },
  { id: "lakeside-dinner", name: "Lakeside Dinner (2 pax)", price: 4500, department: "Restaurant" },
  { id: "fresh-fish", name: "Fresh Lake Fish & Wine", price: 2800, department: "Restaurant" },
  { id: "ethiopian-platter", name: "Ethiopian Platter", price: 1800, department: "Restaurant" },
  { id: "breakfast-buffet", name: "Breakfast Buffet", price: 900, department: "Restaurant" },
  { id: "coffee-ceremony", name: "Buna Coffee Ceremony", price: 800, department: "Cultural" },
  { id: "monastery-tour", name: "Island Monastery Boat Tour", price: 5500, department: "Activities" },
  { id: "blue-nile-falls", name: "Blue Nile Falls Excursion", price: 4800, department: "Activities" },
  { id: "kayaking", name: "Lake Kayaking", price: 1500, department: "Activities" },
  { id: "fishing", name: "Lake Fishing Trip", price: 2000, department: "Activities" },
  { id: "bird-watching", name: "Bird Watching Tour", price: 1800, department: "Activities" },
  { id: "poolside-cabana", name: "Poolside Cabana & Cocktails", price: 3500, department: "Bar & Lounge" },
  { id: "bar-lounge", name: "Bar Lounge Evening (drinks + snacks)", price: 2500, department: "Bar & Lounge" },
  { id: "live-music", name: "Live Traditional Music Night", price: 4000, department: "Entertainment" },
  { id: "private-event", name: "Private Lakeside Event Setup", price: 8000, department: "Entertainment" },
  { id: "late-checkout", name: "Late Checkout", price: 2500, department: "Front Desk" },
  { id: "airport-shuttle", name: "Airport Shuttle (round trip)", price: 3500, department: "Transport" },
]

export const TRIGGERS: Trigger[] = [
  { id: "spa", label: "Asking about spa", context: "wellness interest", basePrice: 2800 },
  { id: "tours", label: "Asking about tours", context: "cultural exploration", basePrice: 5500 },
  { id: "coffee", label: "Interested in coffee", context: "Ethiopian culture", basePrice: 800 },
  { id: "dining", label: "Wants dining", context: "dining experience", basePrice: 4500 },
  { id: "pool", label: "Relaxing at pool", context: "leisure upgrade", basePrice: 1200 },
  { id: "kids", label: "Traveling with kids", context: "family entertainment", basePrice: 1500 },
  { id: "checkout", label: "Checking out tomorrow", context: "loyalty moment", basePrice: 0 },
  { id: "tired", label: "Arrived tired", context: "recovery offer", basePrice: 2800 },
  { id: "celebrate", label: "Celebrating", context: "special occasion", basePrice: 7500 },
  { id: "business", label: "Working late", context: "executive wind-down", basePrice: 3200 },
]

export const OFFER_BANK: Record<string, OfferTemplate> = {
  spa: {
    title: "Swedish Massage & Steam",
    description:
      "90-minute Swedish massage followed by eucalyptus steam room session overlooking Lake Tana.",
  },
  tours: {
    title: "Island Monastery Boat Tour",
    description:
      "Private boat to Zege Peninsula monasteries with local guide and packed gourmet lunch.",
  },
  coffee: {
    title: "Buna Coffee Ceremony",
    description:
      "Traditional Ethiopian coffee roasting ceremony with injera tasting on the lakeside terrace.",
  },
  dining: {
    title: "Lakeside Dinner for Two",
    description:
      "Fresh Lake Tana fish with local white wine, candlelit on the private restaurant terrace.",
  },
  pool: {
    title: "Steam Room & Sauna",
    description:
      "Rejuvenating steam and sauna session with fresh juice by the poolside.",
  },
  kids: {
    title: "Lake Kayaking Adventure",
    description:
      "Guided family kayaking on Lake Tana with bird watching and lakeside picnic.",
  },
  checkout: {
    title: "Welcome Back Discount",
    description:
      "20% off next direct booking at any Kuriftu branch plus complimentary room upgrade.",
  },
  tired: {
    title: "Foot Massage & Steam",
    description:
      "Relaxing foot massage and steam room to recover from travel fatigue.",
  },
  celebrate: {
    title: "Private Lakeside Event Setup",
    description:
      "Private lakeside party setup with drinks, live traditional music, and Ethiopian platter.",
  },
  business: {
    title: "Aromatherapy Wind-Down",
    description:
      "Evening aromatherapy session with herbal tea in the spa pavilion.",
  },
}

export const ROOMS: RoomType[] = [
  { id: "standard", name: "Standard Room", rate: 8000 },
  { id: "lakeview", name: "Lake View Room", rate: 12000 },
  { id: "suite", name: "Suite", rate: 18000 },
  { id: "presidential", name: "Presidential Suite", rate: 25000 },
]

export const NATIONALITIES = [
  "Ethiopian",
  "German",
  "American",
  "Japanese",
  "French",
  "British",
  "Chinese",
  "Brazilian",
  "Kenyan",
  "Indian",
]

export const PURPOSES = [
  "Leisure",
  "Business",
  "Conference",
  "Transit",
  "Honeymoon",
]

export const CHANNELS = ["Direct", "Booking.com", "Expedia", "Walk-in"]
