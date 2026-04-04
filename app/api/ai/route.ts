import { NextRequest, NextResponse } from "next/server"

const GEMINI_MODEL = "gemini-3-flash-preview" as const
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models" as const
const MAX_OUTPUT_TOKENS = 2000 as const
const TEMPERATURE = 0.7 as const

export const POST = async (req: NextRequest) => {
  const { prompt } = await req.json()
  const key = process.env.GEMINI_API_KEY

  if (!key) {
    return NextResponse.json({ error: "No API key configured" }, { status: 400 })
  }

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
        },
      }),
    }
  )

  if (!res.ok) {
    return NextResponse.json(
      { error: `Gemini API error ${res.status}` },
      { status: res.status }
    )
  }

  const data = await res.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text) {
    return NextResponse.json(
      { error: "No response from Gemini" },
      { status: 502 }
    )
  }

  return NextResponse.json({ text })
}
