import type { Guest, PastVisit } from "@/lib/types"
import { SERVICES } from "@/lib/data"
import type { Trigger } from "@/lib/types"

const SERVICE_CATALOG = SERVICES.map(
  (s) => `- ${s.name} (${s.department}): Br ${s.price}`
).join("\n")

const KURIFTU_CONTEXT = `RESORT: Kuriftu Resort & Spa, Lake Tana, Bahir Dar, Ethiopia.
28 rooms including 2 Presidential Suites. Located on Lake Tana shores.
Amenities: Spa & Wellness Centre, lakeside restaurant, swimming pool, private verandas.
Activities: Boat trips to island monasteries, kayaking, fishing, bird watching, Blue Nile Falls excursions.
Cultural: Ethiopian buna coffee ceremony, traditional cuisine, handcraft exhibitions.` as const

export const buildPrompt = (
  guest: Guest,
  trigger: Trigger,
  occupancy: number
): string => {
  const pastVisits = guest.past_visits ?? []
  const visitNum = pastVisits.length + 1
  const isReturning = pastVisits.length > 0

  let prompt = `You are LUXAI, an AI upsell assistant for Kuriftu Resort staff at Lake Tana, Bahir Dar.
Currency: Ethiopian Birr (Br). All prices in Br.

${KURIFTU_CONTEXT}

AVAILABLE SERVICES & PRICES:
${SERVICE_CATALOG}

GUEST PROFILE:
- Name: ${guest.name}
- Nationality: ${guest.nationality}, Purpose: ${guest.purpose}
- Room: ${guest.room}, ${guest.nights} nights at Br ${guest.rate}/night
- Channel: ${guest.channel}
- Current spend: Br ${guest.total_spend}, Ancillary: Br ${guest.ancillary}
- GVS: ${guest.gvs}/100, Loyalty: ${guest.loyalty}
- Services used this stay: ${guest.services.map((s) => s.name).join(", ") || "none yet"}
`

  if (isReturning) {
    prompt += `\nRETURNING GUEST (Visit #${visitNum}):\n`
    for (const [i, v] of pastVisits.entries()) {
      const accepted = v.offers?.filter((o: PastVisit["offers"][0]) => o.accepted).map((o: PastVisit["offers"][0]) => o.title).join(", ") || "none"
      const declined = v.offers?.filter((o: PastVisit["offers"][0]) => !o.accepted).map((o: PastVisit["offers"][0]) => o.title).join(", ") || "none"
      prompt += `Visit ${i + 1}: ${v.nights}N in ${v.room}, Br ${v.spend}. Services: ${v.services?.join(", ")}. Accepted: ${accepted}. Declined: ${declined}.\n`
    }
  }

  prompt += `
SITUATION: Staff observed "${trigger.label}" — ${trigger.context}
OCCUPANCY: ${occupancy}%
PRICING RULES: <40% = -30%, 40-55% = -20%, 55-75% = -10%, 75-85% = standard, >85% = +15%

YOUR TASK:
1. Analyze this guest's profile and what they ACTUALLY need based on the situation. Think like a concierge — what would make this guest happy?
2. Pick the service from the Kuriftu catalog that genuinely fulfills their need. You CAN combine 2 services for a better experience.
3. Calculate the price using catalog prices adjusted by occupancy
4. If returning, reference their history to personalize

REASONING STEPS (keep each to ONE sentence):
- profile: Who is this guest and what's their current situation
- service_match: Which specific Kuriftu service fits this moment and why
- price_math: "Service X: Br [catalog price] x [occupancy adjustment] = Br [final]"
- history: ONLY if RETURNING GUEST data exists above. If first-time guest, MUST be null. NEVER invent history.
- decision: "Recommend [service name] at Br [price]. [N]% confidence."

Respond ONLY with compact JSON:
{"reasoning":{"profile":"...","service_match":"...","price_math":"...","history":null,"decision":"..."},"offer":{"title":"the service name","description":"one sentence about this specific activity at Kuriftu","price":0,"original_price":0,"discount_pct":0,"confidence":0}}`

  return prompt
}

export const buildCustomPrompt = (
  guest: Guest,
  customMessage: string,
  occupancy: number
): string => {
  const pastVisits = guest.past_visits ?? []
  const visitNum = pastVisits.length + 1
  const isReturning = pastVisits.length > 0

  let prompt = `You are LUXAI, an AI upsell assistant for Kuriftu Resort staff at Lake Tana, Bahir Dar.
Currency: Ethiopian Birr (Br). All prices in Br.

${KURIFTU_CONTEXT}

AVAILABLE SERVICES & PRICES:
${SERVICE_CATALOG}

GUEST PROFILE:
- Name: ${guest.name}
- Nationality: ${guest.nationality}, Purpose: ${guest.purpose}
- Room: ${guest.room}, ${guest.nights} nights at Br ${guest.rate}/night
- Current spend: Br ${guest.total_spend}, GVS: ${guest.gvs}/100
- Services used: ${guest.services.map((s) => s.name).join(", ") || "none yet"}
`

  if (isReturning) {
    prompt += `\nRETURNING GUEST (Visit #${visitNum}):\n`
    for (const [i, v] of pastVisits.entries()) {
      prompt += `Visit ${i + 1}: ${v.nights}N, Br ${v.spend}. Services: ${v.services?.join(", ")}.\n`
    }
  }

  prompt += `
STAFF OBSERVATION: "${customMessage}"
OCCUPANCY: ${occupancy}%
PRICING RULES: <40% = -30%, 40-55% = -20%, 55-75% = -10%, 75-85% = standard, >85% = +15%

YOUR TASK:
1. CAREFULLY read what the staff described — understand what the guest ACTUALLY WANTS TO DO. Think like a concierge: "party" means they want music, drinks, social fun — NOT dinner. "relax" means spa. "explore" means tours.
2. Pick the service from the Kuriftu catalog that would GENUINELY fulfill this guest's desire. If they want to party, recommend Bar Lounge Evening or Live Music Night or Private Event — NOT a dinner or spa.
3. You CAN combine 2 services for a better experience (e.g. "Bar Lounge Evening + Live Music Night" for a party). Price both and add them.
4. Price using the catalog price adjusted by occupancy
5. If returning, personalize using their history

REASONING STEPS (keep each to ONE sentence):
- profile: Who is this guest and what they seem to want
- service_match: Which specific Kuriftu service fits and why
- price_math: "Service X: Br [catalog price] x [occupancy adjustment] = Br [final]"
- history: ONLY if RETURNING GUEST data exists above. If first-time guest, MUST be null. NEVER invent history.
- decision: "Recommend [service name] at Br [price]. [N]% confidence."

Respond ONLY with compact JSON:
{"reasoning":{"profile":"...","service_match":"...","price_math":"...","history":null,"decision":"..."},"offer":{"title":"the service name","description":"one sentence about this specific activity at Kuriftu","price":0,"original_price":0,"discount_pct":0,"confidence":0}}`

  return prompt
}
