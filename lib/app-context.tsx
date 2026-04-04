"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react"
import type {
  Guest,
  PastVisitRecord,
  AllOfferRecord,
  ReasoningResult,
  Trigger,
} from "@/lib/types"
import { SERVICES, ROOMS } from "@/lib/data"
import { calcGVS, buildLocalReasoning, buildCustomLocalReasoning, getLoyaltyTier } from "@/lib/engine"
import { buildPrompt, buildCustomPrompt } from "@/lib/ai-prompt"
import * as db from "@/lib/supabase-db"

const STEP_DELAY_MS = 550 as const
const LTV_MULTIPLIER = 3.3 as const
const RETURN_BONUS = 0.4 as const

interface CheckoutData extends Guest {
  finalGvs: number
  tier: string
  ltv: number
  ancPct: number
}

interface AppState {
  guests: Guest[]
  pastGuestDB: PastVisitRecord[]
  allOffers: AllOfferRecord[]
  occupancy: number
  reasoning: ReasoningResult | null
  reasoningStep: number
  currentOffer: ReasoningResult["offer"] | null
  isAnalyzing: boolean
  checkInOpen: boolean
  checkoutGuest: CheckoutData | null
  dbReady: boolean
  setOccupancy: (v: number) => void
  setCheckInOpen: (v: boolean) => void
  setCheckoutGuest: (v: CheckoutData | null) => void
  addService: (guestId: string, serviceId: string) => void
  triggerAI: (guestId: string, trigger: Trigger) => void
  triggerCustomAI: (guestId: string, message: string) => void
  acceptOffer: (guestId: string) => void
  declineOffer: (guestId: string) => void
  processCheckout: (guestId: string) => void
  checkInNew: (data: {
    name: string
    nationality: string
    roomId: string
    nights: number
    purpose: string
    channel: string
  }) => Promise<string>
  checkInReturning: (record: PastVisitRecord, stay: { roomId: string; nights: number; purpose: string; channel: string }) => Promise<string>
  enrollLoyalty: (guestId: string) => void
  clearReasoning: () => void
  refreshFromDB: () => Promise<void>
}

const AppContext = createContext<AppState | null>(null)

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}

const safeJsonParse = (raw: string): Record<string, unknown> | null => {
  const cleaned = raw
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim()

  const firstBrace = cleaned.indexOf("{")
  const lastBrace = cleaned.lastIndexOf("}")
  if (firstBrace === -1 || lastBrace === -1) return null

  const jsonStr = cleaned.slice(firstBrace, lastBrace + 1)

  let result: Record<string, unknown> | null = null
  try { result = JSON.parse(jsonStr) } catch { return null }
  return result
}

const parseAIResponse = (
  text: string,
  triggerId: string
): ReasoningResult | null => {
  const parsed = safeJsonParse(text) as {
    reasoning?: {
      profile?: string
      patterns?: string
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
  } | null

  if (!parsed?.reasoning || !parsed?.offer) return null

  return {
    steps: [
      { label: "Profile", text: parsed.reasoning.profile ?? "" },
      ...(parsed.reasoning.history
        ? [{ label: "History", text: parsed.reasoning.history }]
        : []),
      { label: "Service Match", text: (parsed.reasoning as Record<string, string>).service_match ?? parsed.reasoning.patterns ?? "" },
      { label: "Price", text: parsed.reasoning.price_math ?? "" },
      { label: "Decision", text: parsed.reasoning.decision ?? "" },
    ],
    offer: {
      title: parsed.offer.title ?? "Special Offer",
      description: parsed.offer.description ?? "",
      price: parsed.offer.price ?? 0,
      original_price: parsed.offer.original_price ?? 0,
      discount_pct: parsed.offer.discount_pct ?? 0,
      confidence: parsed.offer.confidence ?? 70,
      trigger_id: triggerId,
    },
  }
}

const callGemini = async (
  prompt: string,
  triggerId: string
): Promise<ReasoningResult | null> => {
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    })
    if (!res.ok) return null
    const data = await res.json()
    if (!data.text) return null
    return parseAIResponse(data.text, triggerId)
  } catch {
    return null
  }
}

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [guests, setGuests] = useState<Guest[]>([])
  const [pastGuestDB, setPastGuestDB] = useState<PastVisitRecord[]>([])
  const [allOffers, setAllOffers] = useState<AllOfferRecord[]>([])
  const [occupancy, setOccupancy] = useState(68)
  const [reasoning, setReasoning] = useState<ReasoningResult | null>(null)
  const [reasoningStep, setReasoningStep] = useState(-1)
  const [currentOffer, setCurrentOffer] = useState<ReasoningResult["offer"] | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [checkoutGuest, setCheckoutGuest] = useState<CheckoutData | null>(null)
  const [dbReady, setDbReady] = useState(false)

  const refreshFromDB = useCallback(async () => {
    const fetchedGuests = await db.fetchGuests()
    setGuests(fetchedGuests)

    const fetchedPastVisits = await db.fetchPastVisits()
    setPastGuestDB(fetchedPastVisits)

    const offers: AllOfferRecord[] = []
    for (const g of fetchedGuests) {
      for (const o of g.offers) {
        offers.push({
          title: o.title,
          price: o.price,
          accepted: o.accepted,
          guest_name: g.name,
          trigger_id: o.trigger_id,
        })
      }
    }
    setAllOffers(offers)
  }, [])

  useEffect(() => {
    const init = async () => {
      await refreshFromDB()
      setDbReady(true)
    }
    init()
  }, [refreshFromDB])

  const animateReasoning = useCallback((result: ReasoningResult) => {
    setReasoning(result)
    setReasoningStep(0)
    setCurrentOffer(null)
    setIsAnalyzing(true)

    let step = 0
    const advance = () => {
      step++
      setReasoningStep(step)
      if (step < result.steps.length) {
        setTimeout(advance, STEP_DELAY_MS)
      } else {
        setCurrentOffer(result.offer)
        setIsAnalyzing(false)
      }
    }
    setTimeout(advance, STEP_DELAY_MS)
  }, [])

  const addService = useCallback(
    async (guestId: string, serviceId: string) => {
      const svc = SERVICES.find((s) => s.id === serviceId)
      if (!svc) return

      await db.insertService(guestId, svc.name, svc.department, svc.price)

      setGuests((prev) =>
        prev.map((g) => {
          if (g.id !== guestId) return g
          const updated = {
            ...g,
            services: [
              ...g.services,
              {
                name: svc.name,
                price: svc.price,
                time: new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
            ],
            total_spend: g.total_spend + svc.price,
            ancillary: g.ancillary + svc.price,
          } as Guest
          updated.gvs = calcGVS(updated)

          db.updateGuest(guestId, {
            total_spend: updated.total_spend,
            ancillary: updated.ancillary,
            gvs: updated.gvs,
          })

          return updated
        })
      )
    },
    []
  )

  const triggerAI = useCallback(
    async (guestId: string, trigger: Trigger) => {
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return

      setIsAnalyzing(true)
      setReasoning(null)
      setCurrentOffer(null)

      const newOffersMade = guest.offers_made + 1
      setGuests((prev) =>
        prev.map((g) =>
          g.id === guestId ? { ...g, offers_made: newOffersMade } : g
        )
      )
      db.updateGuest(guestId, { offers_made: newOffersMade })

      const prompt = buildPrompt(guest, trigger, occupancy)
      const aiResult = await callGemini(prompt, trigger.id)
      animateReasoning(aiResult ?? buildLocalReasoning(guest, trigger, occupancy))
    },
    [guests, occupancy, animateReasoning]
  )

  const triggerCustomAI = useCallback(
    async (guestId: string, message: string) => {
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return

      setIsAnalyzing(true)
      setReasoning(null)
      setCurrentOffer(null)

      const newOffersMade = guest.offers_made + 1
      setGuests((prev) =>
        prev.map((g) =>
          g.id === guestId ? { ...g, offers_made: newOffersMade } : g
        )
      )
      db.updateGuest(guestId, { offers_made: newOffersMade })

      const prompt = buildCustomPrompt(guest, message, occupancy)
      const aiResult = await callGemini(prompt, "custom")
      animateReasoning(aiResult ?? buildCustomLocalReasoning(guest, message, occupancy))
    },
    [guests, occupancy, animateReasoning]
  )

  const acceptOffer = useCallback(
    async (guestId: string) => {
      if (!currentOffer) return
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return

      const offerPrice = currentOffer.price ?? 0

      await db.insertOffer(guestId, {
        title: currentOffer.title,
        description: currentOffer.description,
        price: currentOffer.price,
        original_price: currentOffer.original_price,
        discount_pct: currentOffer.discount_pct,
        confidence: currentOffer.confidence,
        trigger_type: currentOffer.trigger_id,
        accepted: true,
        reasoning: {},
      })

      const newSpend = guest.total_spend + offerPrice
      const newAnc = guest.ancillary + offerPrice
      const newAccepted = guest.offers_accepted + 1

      setGuests((prev) =>
        prev.map((g) => {
          if (g.id !== guestId) return g
          const updated = {
            ...g,
            total_spend: newSpend,
            ancillary: newAnc,
            offers_accepted: newAccepted,
            offers: [
              ...g.offers,
              {
                title: currentOffer.title,
                price: currentOffer.price,
                accepted: true,
                trigger_id: currentOffer.trigger_id,
              },
            ],
          } as Guest
          updated.gvs = calcGVS(updated)

          db.updateGuest(guestId, {
            total_spend: newSpend,
            ancillary: newAnc,
            offers_accepted: newAccepted,
            gvs: updated.gvs,
          })

          return updated
        })
      )

      setAllOffers((prev) => [
        ...prev,
        {
          title: currentOffer.title,
          price: currentOffer.price,
          accepted: true,
          guest_name: guest.name,
          trigger_id: currentOffer.trigger_id,
        },
      ])

      setCurrentOffer(null)
      setReasoning(null)
      setReasoningStep(-1)
    },
    [currentOffer, guests]
  )

  const declineOffer = useCallback(
    async (guestId: string) => {
      if (!currentOffer) return
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return

      await db.insertOffer(guestId, {
        title: currentOffer.title,
        description: currentOffer.description,
        price: currentOffer.price,
        original_price: currentOffer.original_price,
        discount_pct: currentOffer.discount_pct,
        confidence: currentOffer.confidence,
        trigger_type: currentOffer.trigger_id,
        accepted: false,
        reasoning: {},
      })

      setGuests((prev) =>
        prev.map((g) =>
          g.id === guestId
            ? {
                ...g,
                offers: [
                  ...g.offers,
                  {
                    title: currentOffer.title,
                    price: currentOffer.price,
                    accepted: false,
                    trigger_id: currentOffer.trigger_id,
                  },
                ],
              }
            : g
        )
      )

      setAllOffers((prev) => [
        ...prev,
        {
          title: currentOffer.title,
          price: currentOffer.price,
          accepted: false,
          guest_name: guest.name,
          trigger_id: currentOffer.trigger_id,
        },
      ])

      setCurrentOffer(null)
      setReasoning(null)
      setReasoningStep(-1)
    },
    [currentOffer, guests]
  )

  const processCheckout = useCallback(
    async (guestId: string) => {
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return

      const finalGvs = calcGVS(guest)
      const tier = getLoyaltyTier(finalGvs)
      const ltv = Math.round(
        guest.total_spend * LTV_MULTIPLIER * (1 + (guest.past_visits?.length ?? 0) * RETURN_BONUS)
      )
      const ancPct =
        guest.total_spend > 0
          ? Math.round((guest.ancillary / guest.total_spend) * 100)
          : 0

      setCheckoutGuest({ ...guest, finalGvs, tier, ltv, ancPct })

      const visitSnapshot = {
        nights: guest.nights,
        room: guest.room,
        spend: guest.total_spend,
        services: guest.services.map((s) => s.name),
        offers: guest.offers.map((o) => ({
          title: o.title,
          accepted: o.accepted,
        })),
      }

      await db.updateGuest(guestId, {
        status: "checked-out",
        gvs: finalGvs,
        loyalty: tier,
      })

      await db.insertPastVisit(
        guest.name,
        guest.nationality,
        guest.purpose,
        tier,
        finalGvs,
        visitSnapshot
      )

      setGuests((prev) =>
        prev.map((g) =>
          g.id === guestId
            ? { ...g, status: "checked-out" as const, gvs: finalGvs, loyalty: tier }
            : g
        )
      )

      const fetchedPastVisits = await db.fetchPastVisits()
      setPastGuestDB(fetchedPastVisits)
    },
    [guests]
  )

  const checkInNew = useCallback(
    async (data: {
      name: string
      nationality: string
      roomId: string
      nights: number
      purpose: string
      channel: string
    }) => {
      const room = ROOMS.find((r) => r.id === data.roomId) ?? ROOMS[1]

      const guestBase = {
        id: "",
        name: data.name || "New Guest",
        nationality: data.nationality,
        room: room.name,
        rate: room.rate,
        nights: data.nights,
        purpose: data.purpose,
        channel: data.channel,
        total_spend: room.rate * data.nights,
        room_revenue: room.rate * data.nights,
        ancillary: 0,
        gvs: 0,
        loyalty: "none" as const,
        status: "in-house" as const,
        offers_made: 0,
        offers_accepted: 0,
      }
      guestBase.gvs = calcGVS({
        ...guestBase,
        services: [],
        offers: [],
        past_visits: [],
      })

      const dbId = await db.insertGuest(guestBase)
      if (!dbId) throw new Error("Failed to create guest in database")

      const fetchedGuests = await db.fetchGuests()
      setGuests(fetchedGuests)

      return dbId
    },
    []
  )

  const checkInReturning = useCallback(
    async (record: PastVisitRecord, stay: { roomId: string; nights: number; purpose: string; channel: string }) => {
      const room = ROOMS.find((r) => r.id === stay.roomId) ?? ROOMS[1]

      const guestBase = {
        id: "",
        name: record.guest_name,
        nationality: record.nationality,
        room: room.name,
        rate: room.rate,
        nights: stay.nights,
        purpose: stay.purpose,
        channel: stay.channel,
        total_spend: room.rate * stay.nights,
        room_revenue: room.rate * stay.nights,
        ancillary: 0,
        gvs: 0,
        loyalty: record.loyalty as Guest["loyalty"],
        status: "in-house" as const,
        offers_made: 0,
        offers_accepted: 0,
      }
      guestBase.gvs = calcGVS({
        ...guestBase,
        services: [],
        offers: [],
        past_visits: record.past_visits ?? [],
      })

      const dbId = await db.insertGuest(guestBase)
      if (!dbId) throw new Error("Failed to create returning guest in database")

      const fetchedGuests = await db.fetchGuests()
      setGuests(fetchedGuests)

      return dbId
    },
    []
  )

  const enrollLoyalty = useCallback(
    async (guestId: string) => {
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return
      const tier = getLoyaltyTier(guest.gvs)

      await db.updateGuest(guestId, { loyalty: tier })

      setGuests((prev) =>
        prev.map((g) => (g.id === guestId ? { ...g, loyalty: tier } : g))
      )
    },
    [guests]
  )

  const clearReasoning = useCallback(() => {
    setReasoning(null)
    setReasoningStep(-1)
    setCurrentOffer(null)
    setIsAnalyzing(false)
  }, [])

  return (
    <AppContext.Provider
      value={{
        guests,
        pastGuestDB,
        allOffers,
        occupancy,
        reasoning,
        reasoningStep,
        currentOffer,
        isAnalyzing,
        checkInOpen,
        checkoutGuest,
        dbReady,
        setOccupancy,
        setCheckInOpen,
        setCheckoutGuest,
        addService,
        triggerAI,
        triggerCustomAI,
        acceptOffer,
        declineOffer,
        processCheckout,
        checkInNew,
        checkInReturning,
        enrollLoyalty,
        clearReasoning,
        refreshFromDB,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

AppProvider.displayName = "AppProvider"
