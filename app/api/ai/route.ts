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

const openUpstream = async (
  key: string,
  prompt: string
): Promise<{ body: ReadableStream<Uint8Array> | null; status: number }> => {
  let lastStatus = 500

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(
        `${GEMINI_BASE_URL}/${GEMINI_MODEL}:streamGenerateContent?alt=sse&key=${key}`,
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

      if (res.ok && res.body) return { body: res.body, status: res.status }

      lastStatus = res.status
      if (!RETRYABLE_STATUSES.has(res.status) || attempt === MAX_ATTEMPTS) break
    } catch {
      lastStatus = 503
      if (attempt === MAX_ATTEMPTS) break
    }
    await sleep(RETRY_BASE_DELAY_MS * attempt)
  }

  return { body: null, status: lastStatus }
}

export const POST = async (req: NextRequest) => {
  const { prompt } = await req.json()
  const key = process.env.GEMINI_API_KEY

  if (!key) {
    return NextResponse.json({ error: "No API key configured" }, { status: 400 })
  }

  const upstream = await openUpstream(key, prompt)
  if (!upstream.body) {
    return NextResponse.json(
      { error: `Gemini API error ${upstream.status}` },
      { status: upstream.status === 429 ? 429 : 502 }
    )
  }

  const encoder = new TextEncoder()

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstream.body!.getReader()
      const decoder = new TextDecoder()
      let sseBuffer = ""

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
            if (!payload) continue

            try {
              const parsed = JSON.parse(payload)
              const text: string =
                parsed.candidates?.[0]?.content?.parts
                  ?.map((part: { text?: string }) => part.text ?? "")
                  .join("") ?? ""
              if (text) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`))
              }
            } catch {
              continue
            }
          }
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"))
      } finally {
        controller.close()
        reader.releaseLock()
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  })
}
