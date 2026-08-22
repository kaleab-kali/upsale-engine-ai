import type { ReasoningResult, ReasoningStep } from "@/lib/types"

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
  triggerId: string,
  onSteps?: (steps: ReasoningStep[]) => void
): Promise<AiCallResult> => {
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    })

    if (!res.ok) {
      let message = `AI request failed (${res.status})`
      try {
        const body = (await res.json()) as { error?: string }
        if (body?.error) message = body.error
      } catch {
        return { result: null, error: message }
      }
      return { result: null, error: message }
    }

    const contentType = res.headers.get("content-type") ?? ""

    if (!contentType.includes("text/event-stream") || !res.body) {
      const data = (await res.json()) as { text?: string }
      if (!data.text) return { result: null, error: "AI returned an empty response" }
      return { result: parseAiResponse(data.text, triggerId), error: null }
    }

    return readSseStream(res.body, triggerId, onSteps)
  } catch {
    return { result: null, error: "Could not reach the AI service" }
  }
}

const STEP_FIELD_PATTERN =
  /"(profile|service_match|price_math|history|patterns)"\s*:\s*"((?:[^"\\]|\\.)*)"/g

const FIELD_LABELS: Record<string, string> = {
  profile: "Profile",
  history: "History",
  service_match: "Service Match",
  patterns: "Service Match",
  price_math: "Price",
}

const CANONICAL_ORDER = ["Profile", "History", "Service Match", "Price", "Decision"]

const decodeJsonString = (raw: string): string =>
  raw.replace(/\\(u[0-9a-fA-F]{4}|["\\/bfnrt])/g, (_, esc: string) => {
    switch (esc[0]) {
      case "u":
        return String.fromCharCode(parseInt(esc.slice(1), 16))
      case "n":
        return "\n"
      case "t":
        return "\t"
      case "r":
        return "\r"
      case "b":
        return "\b"
      case "f":
        return "\f"
      default:
        return esc
    }
  })

export const extractSteps = (buffer: string): ReasoningStep[] => {
  const pattern = new RegExp(STEP_FIELD_PATTERN.source, "g")
  const values: Record<string, string> = {}

  for (const match of buffer.matchAll(pattern)) {
    values[match[1]] = decodeJsonString(match[2])
  }

  const usedLabels = new Set<string>()
  const steps: ReasoningStep[] = []

  for (const label of CANONICAL_ORDER.slice(0, -1)) {
    const key = Object.keys(FIELD_LABELS).find((k) => FIELD_LABELS[k] === label)
    if (!key || !(key in values) || usedLabels.has(label)) continue
    if (key === "patterns" && "service_match" in values) continue
    const text = values[key]
    if (text.trim().length === 0) continue
    usedLabels.add(label)
    steps.push({ label, text })
  }

  return steps
}

const readSseStream = async (
  body: ReadableStream<Uint8Array>,
  triggerId: string,
  onSteps?: (steps: ReasoningStep[]) => void
): Promise<AiCallResult> => {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let sseBuffer = ""
  let fullText = ""
  let lastStepCount = -1

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break

      sseBuffer += decoder.decode(value, { stream: true })
      const normalized = sseBuffer.replace(/\r\n/g, "\n")
      const events = normalized.split("\n\n")
      sseBuffer = events.pop() ?? ""

      for (const event of events) {
        const dataLine = event.split("\n").find((line) => line.startsWith("data:"))
        if (!dataLine) continue
        const payload = dataLine.slice(5).trim()
        if (!payload || payload === "[DONE]") continue

        try {
          const parsed = JSON.parse(payload) as { text?: string }
          if (!parsed.text) continue
          fullText += parsed.text
        } catch {
          continue
        }
      }

      if (onSteps && fullText) {
        const steps = extractSteps(fullText)
        if (steps.length > lastStepCount) {
          lastStepCount = steps.length
          onSteps(steps)
        }
      }
    }
  } catch {
    return { result: null, error: "AI stream interrupted" }
  } finally {
    reader.releaseLock()
  }

  if (!fullText.trim()) {
    return { result: null, error: "AI returned an empty response" }
  }

  return { result: parseAiResponse(fullText, triggerId), error: null }
}
