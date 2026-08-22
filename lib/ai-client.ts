import type { ReasoningResult } from "@/lib/types"

const MAX_OFFER_PRICE = 20000 as const
const MAX_DISCOUNT_PCT = 50 as const
const MAX_CONFIDENCE = 100 as const

export interface AiCallResult {
  result: ReasoningResult | null
  error: string | null
}

interface RawAiPayload {
  reasoning?: {
    profile?: string
    patterns?: string
    service_match?: string
    capacity?: string
    price_math?: string
    history?: string | null
    decision?: string
  }
  offer?: {
    title?: string
    description?: string
    price?: number
    original_price?: number
    discount_pct?: number
    confidence?: number
  }
}

const safeJsonParse = (raw: string): RawAiPayload | null => {
  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
  const firstBrace = cleaned.indexOf("{")
  const lastBrace = cleaned.lastIndexOf("}")
  if (firstBrace === -1 || lastBrace === -1) return null

  let parsed: unknown = null
  try {
    parsed = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1))
  } catch {
    return null
  }
  return parsed as RawAiPayload
}

const clampNumber = (value: number | undefined, min: number, max: number): number =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.round(Math.min(max, Math.max(min, value)))
    : min

export const parseAiResponse = (
  text: string,
  triggerId: string
): ReasoningResult | null => {
  const parsed = safeJsonParse(text)
  if (!parsed?.reasoning || !parsed?.offer) return null

  const reasoning = parsed.reasoning
  const offer = parsed.offer
  const price = clampNumber(offer.price, 0, MAX_OFFER_PRICE)
  const originalPriceRaw = clampNumber(offer.original_price, 0, MAX_OFFER_PRICE)
  const originalPrice = originalPriceRaw >= price ? originalPriceRaw : price
  const serviceMatch = reasoning.service_match ?? reasoning.patterns ?? ""

  if (!offer.title || !serviceMatch || !reasoning.decision) return null

  const steps: ReasoningResult["steps"] = [
    { label: "Profile", text: reasoning.profile ?? "" },
    ...(reasoning.history ? [{ label: "History", text: reasoning.history }] : []),
    { label: "Service Match", text: serviceMatch },
    { label: "Price", text: reasoning.price_math ?? "" },
    { label: "Decision", text: reasoning.decision },
  ].filter((step) => step.text.trim().length > 0)

  return {
    steps,
    source: "ai",
    offer: {
      title: offer.title,
      description: offer.description ?? "",
      price,
      original_price: originalPrice,
      discount_pct:
        originalPrice > price
          ? clampNumber(offer.discount_pct, 0, MAX_DISCOUNT_PCT)
          : 0,
      confidence: clampNumber(offer.confidence, 0, MAX_CONFIDENCE),
      trigger_id: triggerId,
    },
  }
}

export const callGemini = async (
  prompt: string,
  triggerId: string
): Promise<AiCallResult> => {
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    })
    if (!res.ok) {
      return { result: null, error: `AI request failed (${res.status})` }
    }
    const data: { text?: string } = await res.json()
    if (!data.text) {
      return { result: null, error: "AI returned an empty response" }
    }
    return { result: parseAiResponse(data.text, triggerId), error: null }
  } catch {
    return { result: null, error: "Could not reach the AI service" }
  }
}
