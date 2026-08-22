import { NextRequest, NextResponse } from "next/server"

const GEMINI_MODEL = "gemini-3-flash-preview" as const
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models" as const
const MAX_OUTPUT_TOKENS = 2000 as const
const TEMPERATURE = 0.7 as const
const MAX_ATTEMPTS = 3 as const
const RETRY_BASE_DELAY_MS = 700 as const
const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504])

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    reasoning: {
      type: "OBJECT",
      properties: {
        profile: { type: "STRING" },
        service_match: { type: "STRING" },
        price_math: { type: "STRING" },
        history: { type: "STRING", nullable: true },
        decision: { type: "STRING" },
      },
      required: ["profile", "service_match", "price_math", "history", "decision"],
    },
    offer: {
      type: "OBJECT",
      properties: {
        title: { type: "STRING" },
        description: { type: "STRING" },
        price: { type: "NUMBER" },
        original_price: { type: "NUMBER" },
        discount_pct: { type: "NUMBER" },
        confidence: { type: "NUMBER" },
      },
      required: [
        "title",
        "description",
        "price",
        "original_price",
        "discount_pct",
        "confidence",
      ],
    },
  },
  required: ["reasoning", "offer"],
} as const

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

const callGeminiApi = async (
  key: string,
  prompt: string
): Promise<{ text: string | null; status: number }> => {
  const res = await fetch(
    `${GEMINI_BASE_URL}/${GEMINI_MODEL}:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: TEMPERATURE,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
    }
  )

  if (!res.ok) return { text: null, status: res.status }

  const data = await res.json()
  const text: string | undefined = data.candidates?.[0]?.content?.parts?.[0]?.text
  return { text: text ?? null, status: res.status }
}

export const POST = async (req: NextRequest) => {
  const { prompt } = await req.json()
  const key = process.env.GEMINI_API_KEY

  if (!key) {
    return NextResponse.json({ error: "No API key configured" }, { status: 400 })
  }

  let lastStatus = 500

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const { text, status } = await callGeminiApi(key, prompt)

      if (text) return NextResponse.json({ text })

      lastStatus = status
      if (!RETRYABLE_STATUSES.has(status) || attempt === MAX_ATTEMPTS) break

      await sleep(RETRY_BASE_DELAY_MS * attempt)
    } catch {
      lastStatus = 503
      if (attempt === MAX_ATTEMPTS) break
      await sleep(RETRY_BASE_DELAY_MS * attempt)
    }
  }

  return NextResponse.json(
    { error: `Gemini API error ${lastStatus}` },
    { status: lastStatus === 429 ? 429 : 502 }
  )
}
