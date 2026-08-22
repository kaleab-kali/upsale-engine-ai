import type { Guest, Language, PastVisit, Trigger } from "@/lib/types"
import { SERVICES } from "@/lib/data"

const SERVICE_CATALOG = SERVICES.map(
  (s) => `- ${s.name} (${s.department}): Br ${s.price}`
).join("\n")

const KURIFTU_CONTEXT = `RESORT: Kuriftu Resort & Spa, Lake Tana, Bahir Dar, Ethiopia.
28 rooms including 2 Presidential Suites. Located on Lake Tana shores.
Amenities: Spa & Wellness Centre, lakeside restaurant, swimming pool, private verandas.
Activities: Boat trips to island monasteries, kayaking, fishing, bird watching, Blue Nile Falls excursions.
Cultural: Ethiopian buna coffee ceremony, traditional cuisine, handcraft exhibitions.` as const

const PRICING_RULES =
  "<40% = -30%, 40-55% = -20%, 55-75% = -10%, 75-85% = standard, >85% = +15%" as const

const JSON_CONTRACT = `{"reasoning":{"profile":"...","service_match":"...","price_math":"...","history":null,"decision":"..."},"offer":{"title":"the service name","description":"one sentence about this specific activity at Kuriftu","price":0,"original_price":0,"discount_pct":0,"confidence":0}}` as const

const outputLanguageRule = (language: Language): string =>
  language === "am"
    ? "OUTPUT LANGUAGE: Write ALL reasoning step text and the offer description in Amharic using Ethiopic script. Keep JSON keys, service names, and prices unchanged."
    : "OUTPUT LANGUAGE: English."

const guestBlock = (guest: Guest): string => `GUEST PROFILE:
- Name: ${guest.name}
- Nationality: ${guest.nationality}, Purpose: ${guest.purpose}
- Room: ${guest.room}, ${guest.nights} nights at Br ${guest.rate}/night
- Channel: ${guest.channel}
- Current spend: Br ${guest.total_spend}, Ancillary: Br ${guest.ancillary}
- GVS: ${guest.gvs}/100, Loyalty: ${guest.loyalty}
- Services used this stay: ${guest.services.map((s) => s.name).join(", ") || "none yet"}`

const pastVisitLine = (v: PastVisit, index: number): string => {
  const accepted =
    v.offers?.filter((o) => o.accepted).map((o) => o.title).join(", ") || "none"
  const declined =
    v.offers?.filter((o) => !o.accepted).map((o) => o.title).join(", ") || "none"
  return `Visit ${index + 1}: ${v.nights}N in ${v.room}, Br ${v.spend}. Services: ${v.services?.join(", ")}. Accepted: ${accepted}. Declined: ${declined}.`
}

const returningBlock = (pastVisits: PastVisit[]): string => {
  if (pastVisits.length === 0) return ""
  return `\nRETURNING GUEST (Visit #${pastVisits.length + 1}):\n${pastVisits
    .map((v, i) => pastVisitLine(v, i))
    .join("\n")}`
}

const thisStayOutcomesBlock = (guest: Guest): string => {
  const accepted = guest.offers.filter((o) => o.accepted).map((o) => o.title)
  const declined = guest.offers.filter((o) => !o.accepted).map((o) => o.title)
  if (accepted.length === 0 && declined.length === 0) return ""
  return `\nOFFERS ALREADY TRIED THIS VISIT:
- Accepted: ${accepted.join(", ") || "none"}
- Declined: ${declined.join(", ") || "none"}
NEVER re-offer a declined service. Build on what they accepted.`
}

const corePrompt = (
  guest: Guest,
  occupancy: number,
  language: Language,
  situationBlock: string,
  taskLines: string
): string => `You are LUXAI, an AI upsell assistant for Kuriftu Resort staff at Lake Tana, Bahir Dar.
Currency: Ethiopian Birr (Br). All prices in Br.

${KURIFTU_CONTEXT}

AVAILABLE SERVICES & PRICES:
${SERVICE_CATALOG}

${guestBlock(guest)}
${returningBlock(guest.past_visits ?? [])}
${thisStayOutcomesBlock(guest)}

${situationBlock}
OCCUPANCY: ${occupancy}%
PRICING RULES: ${PRICING_RULES}

YOUR TASK:
${taskLines}
${outputLanguageRule(language)}

REASONING STEPS (keep each to ONE sentence):
- profile: Who is this guest and their current situation
- service_match: Which specific Kuriftu service fits this moment and why
- price_math: "Service X: Br [catalog price] x [occupancy adjustment] = Br [final]"
- history: ONLY if RETURNING GUEST data exists above. If first-time guest, MUST be null. NEVER invent history.
- decision: "Recommend [service name] at Br [price]. [N]% confidence."

Respond ONLY with compact JSON:
${JSON_CONTRACT}`

export const buildPrompt = (
  guest: Guest,
  trigger: Trigger,
  occupancy: number,
  language: Language = "en"
): string =>
  corePrompt(
    guest,
    occupancy,
    language,
    `SITUATION: Staff observed "${trigger.label}" — ${trigger.context}`,
    `1. Analyze this guest's profile and what they ACTUALLY need based on the situation. Think like a concierge — what would make this guest happy?
2. Pick the service from the Kuriftu catalog that genuinely fulfills their need. You CAN combine 2 services for a better experience.
3. Calculate the price using catalog prices adjusted by occupancy.
4. If returning, reference their history to personalize. If they declined something before, do not repeat it.`
  )

export const buildCustomPrompt = (
  guest: Guest,
  customMessage: string,
  occupancy: number,
  language: Language = "en"
): string =>
  corePrompt(
    guest,
    occupancy,
    language,
    `STAFF OBSERVATION: "${customMessage}"`,
    `1. CAREFULLY read what the staff described — understand what the guest ACTUALLY WANTS TO DO. Think like a concierge: "party" means music, drinks, social fun — NOT dinner. "relax" means spa. "explore" means tours.
2. Pick the service from the Kuriftu catalog that would GENUINELY fulfill this guest's desire. If they want to party, recommend Bar Lounge Evening or Live Music Night or Private Event — NOT dinner or spa.
3. You CAN combine 2 services for a better experience (e.g. "Bar Lounge Evening + Live Music Night" for a party). Price both and add them.
4. Price using the catalog price adjusted by occupancy.
5. If returning, personalize using their history. Never repeat services they already declined.`
  )
