import type {
  Guest,
  PriceResult,
  ReasoningResult,
  Trigger,
} from "./types"
import { OFFER_BANK, TRIGGERS, SERVICES } from "./data"

const KEYWORD_MAP: Record<string, string> = {
  spa: "spa",
  massage: "spa",
  wellness: "spa",
  relax: "spa",
  tour: "tours",
  monastery: "tours",
  sightseeing: "tours",
  nile: "tours",
  falls: "tours",
  coffee: "coffee",
  buna: "coffee",
  ceremony: "coffee",
  culture: "coffee",
  traditional: "coffee",
  dinner: "dining",
  food: "dining",
  restaurant: "dining",
  eat: "dining",
  fish: "dining",
  wine: "dining",
  romantic: "celebrate",
  anniversary: "celebrate",
  birthday: "celebrate",
  celebrate: "celebrate",
  wedding: "celebrate",
  party: "celebrate",
  event: "celebrate",
  music: "celebrate",
  dance: "celebrate",
  gathering: "celebrate",
  fun: "celebrate",
  pool: "pool",
  swim: "pool",
  steam: "pool",
  sauna: "pool",
  kids: "kids",
  children: "kids",
  family: "kids",
  kayak: "kids",
  checkout: "checkout",
  leaving: "checkout",
  depart: "checkout",
  tired: "tired",
  jet: "tired",
  sleep: "tired",
  exhausted: "tired",
  travel: "tired",
  work: "business",
  meeting: "business",
  laptop: "business",
  executive: "business",
  late: "business",
} as const

const GVS_SPEND_DIVISOR = 5 as const
const GVS_MAX_SPEND = 35 as const
const GVS_MAX_ANCILLARY = 30 as const
const GVS_MAX_UPSELL = 15 as const
const GVS_DIRECT_CHANNEL = 12 as const
const GVS_WALKIN_CHANNEL = 8 as const
const GVS_OTHER_CHANNEL = 4 as const
const GVS_MAX_STAY = 8 as const
const GVS_STAY_MULT = 2 as const
const GVS_MAX = 100 as const

export const calcGVS = (guest: Guest): number => {
  let score = 0
  score += Math.min(GVS_MAX_SPEND, Math.round(guest.total_spend / Math.max(guest.nights, 1) / GVS_SPEND_DIVISOR))
  score += Math.round((guest.ancillary / Math.max(guest.total_spend, 1)) * GVS_MAX_ANCILLARY)
  if (guest.offers_made > 0) {
    score += Math.round((guest.offers_accepted / guest.offers_made) * GVS_MAX_UPSELL)
  }
  score += guest.channel === "Direct" ? GVS_DIRECT_CHANNEL : guest.channel === "Walk-in" ? GVS_WALKIN_CHANNEL : GVS_OTHER_CHANNEL
  score += Math.min(GVS_MAX_STAY, guest.nights * GVS_STAY_MULT)
  return Math.min(GVS_MAX, Math.max(0, score))
}

export const calcPrice = (basePrice: number, occupancy: number): PriceResult => {
  if (basePrice === 0) {
    return { final: 0, original: 0, discount: 0, reason: "Complimentary" }
  }
  const multiplier = occupancy < 40 ? 0.7 : occupancy < 55 ? 0.8 : occupancy < 75 ? 0.9 : occupancy < 86 ? 1.0 : 1.15
  return {
    final: Math.round(basePrice * multiplier),
    original: basePrice,
    discount: Math.max(0, Math.round((1 - multiplier) * 100)),
    reason: occupancy < 40 ? `Low (${occupancy}%) -30%` : occupancy < 55 ? `Below avg (${occupancy}%) -20%` : occupancy < 75 ? `Normal (${occupancy}%) -10%` : occupancy < 86 ? `Good (${occupancy}%) standard` : `High (${occupancy}%) +15%`,
  }
}

export const getLoyaltyTier = (gvs: number): "gold" | "silver" | "bronze" => {
  if (gvs >= 75) return "gold"
  if (gvs >= 55) return "silver"
  return "bronze"
}

export const buildLocalReasoning = (guest: Guest, trigger: Trigger, occupancy: number): ReasoningResult => {
  const template = OFFER_BANK[trigger.id]
  const price = calcPrice(trigger.basePrice, occupancy)
  const visitNum = (guest.past_visits?.length ?? 0) + 1
  const isReturning = visitNum > 1
  const favServices = [...new Set(guest.past_visits?.flatMap((v) => v.services ?? []) ?? [])]
  const loved = [...new Set(guest.past_visits?.flatMap((v) => v.offers ?? []).filter((o) => o.accepted).map((o) => o.title) ?? [])]

  const matchedService = SERVICES.find((s) => s.name.toLowerCase().includes(template.title.split(" ")[0].toLowerCase())) ?? SERVICES[0]

  const steps: { label: string; text: string }[] = []

  steps.push({
    label: "Profile",
    text: `${guest.name}, ${guest.nationality} ${guest.purpose.toLowerCase()}. ${guest.room}, ${guest.nights}N. Spend Br ${guest.total_spend}. GVS ${guest.gvs}.`,
  })

  if (isReturning) {
    const lifetimeSpend = (guest.past_visits?.reduce((s, v) => s + v.spend, 0) ?? 0) + guest.total_spend
    steps.push({
      label: "History",
      text: `Visit #${visitNum}. Lifetime Br ${lifetimeSpend}. ${guest.loyalty} tier. ${favServices.length ? `Loves: ${favServices.slice(0, 3).join(", ")}.` : ""} ${loved.length ? `Previously accepted: ${loved.slice(0, 2).join(", ")}.` : ""}`,
    })
  }

  steps.push({
    label: "Service Match",
    text: `${trigger.label} signals ${trigger.context}. Best fit: ${matchedService.name} (${matchedService.department}, catalog Br ${matchedService.price}).`,
  })

  steps.push({
    label: "Price",
    text: `${template.title}: Br ${price.original} catalog x ${occupancy}% occupancy adjustment = Br ${price.final}${price.discount ? ` (-${price.discount}%)` : ""}.`,
  })

  const confidence = Math.min(95, 45 + (guest.gvs > 60 ? 15 : 0) + (isReturning ? 12 : 0) + (occupancy < 60 ? 8 : 0) + Math.floor(Math.random() * 15))

  steps.push({
    label: "Decision",
    text: `Recommend ${template.title} at Br ${price.final}. ${confidence}% confidence.${isReturning && favServices.length ? ` Personalized for returning guest who loves ${favServices[0]}.` : ""}`,
  })

  return {
    steps,
    offer: {
      title: template.title,
      description: template.description,
      price: price.final,
      original_price: price.original,
      discount_pct: price.discount,
      confidence,
      trigger_id: trigger.id,
    },
  }
}

export const matchTriggerFromMessage = (message: string): Trigger => {
  const lower = message.toLowerCase()
  for (const [keyword, triggerId] of Object.entries(KEYWORD_MAP)) {
    if (lower.includes(keyword)) {
      const matched = TRIGGERS.find((t) => t.id === triggerId)
      if (matched) return matched
    }
  }
  return TRIGGERS[Math.floor(Math.random() * TRIGGERS.length)]
}

export const buildCustomLocalReasoning = (guest: Guest, message: string, occupancy: number): ReasoningResult => {
  const trigger = matchTriggerFromMessage(message)
  const result = buildLocalReasoning(guest, trigger, occupancy)
  result.steps.unshift({
    label: "Context",
    text: `Staff reported: "${message}". Matched to ${trigger.label.toLowerCase()}.`,
  })
  return result
}
