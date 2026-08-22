"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react"
import type {
  Guest,
  Language,
  PastVisitRecord,
  AllOfferRecord,
  ReasoningResult,
  ReasoningStep,
  Trigger,
} from "@/lib/types"
import { SERVICES } from "@/lib/data"
import { calcGVS, buildLocalReasoning, buildCustomLocalReasoning, getLoyaltyTier } from "@/lib/engine"
import { buildPrompt, buildCustomPrompt } from "@/lib/ai-prompt"
import { callGemini } from "@/lib/ai-client"
import { buildNewGuest, buildReturningGuest } from "@/lib/guest-factory"
import { useToast } from "@/lib/toast-context"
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
  streamedSteps: ReasoningStep[]
  currentOffer: ReasoningResult["offer"] | null
  isAnalyzing: boolean
  checkInOpen: boolean
  checkoutGuest: CheckoutData | null
  dbReady: boolean
  dbError: string | null
  language: Language
  setOccupancy: (v: number) => void
  setCheckInOpen: (v: boolean) => void
  setCheckoutGuest: (v: CheckoutData | null) => void
  setLanguage: (v: Language) => void
  clearDbError: () => void
  addService: (guestId: string, serviceId: string) => Promise<void>
  triggerAI: (guestId: string, trigger: Trigger) => Promise<void>
  triggerCustomAI: (guestId: string, message: string) => Promise<void>
  acceptOffer: (guestId: string) => Promise<void>
  declineOffer: (guestId: string) => Promise<void>
  processCheckout: (guestId: string) => Promise<void>
  checkInNew: (data: {
    name: string
    nationality: string
    roomId: string
    nights: number
    purpose: string
    channel: string
  }) => Promise<string | null>
  checkInReturning: (
    record: PastVisitRecord,
    stay: { roomId: string; nights: number; purpose: string; channel: string }
  ) => Promise<string | null>
  enrollLoyalty: (guestId: string) => Promise<void>
  clearReasoning: () => void
  refreshFromDB: () => Promise<void>
}

const AppContext = createContext<AppState | null>(null)

export const useApp = (): AppState => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast()
  const [guests, setGuests] = useState<Guest[]>([])
  const [pastGuestDB, setPastGuestDB] = useState<PastVisitRecord[]>([])
  const [allOffers, setAllOffers] = useState<AllOfferRecord[]>([])
  const [occupancy, setOccupancy] = useState(68)
  const [reasoning, setReasoning] = useState<ReasoningResult | null>(null)
  const [reasoningStep, setReasoningStep] = useState(-1)
  const [streamedSteps, setStreamedSteps] = useState<ReasoningStep[]>([])
  const [currentOffer, setCurrentOffer] = useState<ReasoningResult["offer"] | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [checkInOpen, setCheckInOpen] = useState(false)
  const [checkoutGuest, setCheckoutGuest] = useState<CheckoutData | null>(null)
  const [dbReady, setDbReady] = useState(false)
  const [dbError, setDbError] = useState<string | null>(null)
  const [language, setLanguage] = useState<Language>("en")

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  const registerTimer = useCallback((fn: () => void, delay: number) => {
    const id = setTimeout(fn, delay)
    timersRef.current.push(id)
  }, [])

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) clearTimeout(id)
    timersRef.current = []
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  const refreshFromDB = useCallback(async () => {
    const guestsResult = await db.fetchGuests()
    if (guestsResult.error) {
      setDbError(`Could not load guests: ${guestsResult.error}`)
      setDbReady(true)
      return
    }

    const visitsResult = await db.fetchPastVisits()
    if (visitsResult.error) {
      setDbError(`Could not load past visits: ${visitsResult.error}`)
      setDbReady(true)
      return
    }

    const fetchedGuests = guestsResult.data ?? []
    setGuests(fetchedGuests)
    setPastGuestDB(visitsResult.data ?? [])
    setDbError(null)
    setDbReady(true)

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
    refreshFromDB()
  }, [refreshFromDB])

  const animateReasoning = useCallback(
    (result: ReasoningResult) => {
      clearTimers()
      setReasoning(result)
      setReasoningStep(0)
      setCurrentOffer(null)
      setIsAnalyzing(true)

      let step = 0
      const advance = () => {
        step++
        setReasoningStep(step)
        if (step < result.steps.length) {
          registerTimer(advance, STEP_DELAY_MS)
        } else {
          setCurrentOffer(result.offer)
          setIsAnalyzing(false)
        }
      }
      registerTimer(advance, STEP_DELAY_MS)
    },
    [clearTimers, registerTimer]
  )

  const addService = useCallback(
    async (guestId: string, serviceId: string) => {
      const svc = SERVICES.find((s) => s.id === serviceId)
      if (!svc) return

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
          } satisfies Guest
          updated.gvs = calcGVS(updated)
          return updated
        })
      )

      const insertResult = await db.insertService(guestId, svc.name, svc.department, svc.price)
      if (insertResult.error) {
        setDbError(`Could not save service: ${insertResult.error}`)
        await refreshFromDB()
        return
      }

      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return
      const updated = {
        ...guest,
        total_spend: guest.total_spend + svc.price,
        ancillary: guest.ancillary + svc.price,
      }
      const updateResult = await db.updateGuest(guestId, {
        total_spend: updated.total_spend,
        ancillary: updated.ancillary,
        gvs: calcGVS({ ...updated, services: [], offers: [], past_visits: [] }),
      })
      if (updateResult.error) setDbError(`Could not update guest: ${updateResult.error}`)
    },
    [guests, refreshFromDB]
  )

  const runAiRequest = useCallback(
    async (
      prompt: string,
      triggerId: string,
      localFallback: ReasoningResult
    ) => {
      const aiCall = await callGemini(prompt, triggerId, setStreamedSteps)
      if (aiCall.result) {
        setStreamedSteps([])
        setReasoning(aiCall.result)
        setReasoningStep(aiCall.result.steps.length - 1)
        registerTimer(() => {
          setCurrentOffer(aiCall.result!.offer)
          setIsAnalyzing(false)
        }, STEP_DELAY_MS)
        return
      }
      if (aiCall.error && !aiCall.error.includes("No API key")) {
        setDbError(`${aiCall.error}. Showing a locally computed offer instead.`)
      }
      animateReasoning(localFallback)
    },
    [animateReasoning, registerTimer]
  )

  const bumpOffersMade = useCallback(
    (guestId: string) => {
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return
      const newOffersMade = guest.offers_made + 1
      setGuests((prev) =>
        prev.map((g) =>
          g.id === guestId ? { ...g, offers_made: newOffersMade } : g
        )
      )
      db.updateGuest(guestId, { offers_made: newOffersMade })
    },
    [guests]
  )

  const triggerAI = useCallback(
    async (guestId: string, trigger: Trigger) => {
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return

      clearTimers()
      setIsAnalyzing(true)
      setReasoning(null)
      setReasoningStep(-1)
      setStreamedSteps([])
      setCurrentOffer(null)
      bumpOffersMade(guestId)

      const prompt = buildPrompt(guest, trigger, occupancy, language)
      await runAiRequest(
        prompt,
        trigger.id,
        { ...buildLocalReasoning(guest, trigger, occupancy), source: "local" }
      )
    },
    [guests, occupancy, language, bumpOffersMade, runAiRequest, clearTimers]
  )

  const triggerCustomAI = useCallback(
    async (guestId: string, message: string) => {
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return

      clearTimers()
      setIsAnalyzing(true)
      setReasoning(null)
      setReasoningStep(-1)
      setStreamedSteps([])
      setCurrentOffer(null)
      bumpOffersMade(guestId)

      const prompt = buildCustomPrompt(guest, message, occupancy, language)
      await runAiRequest(
        prompt,
        "custom",
        { ...buildCustomLocalReasoning(guest, message, occupancy), source: "local" }
      )
    },
    [guests, occupancy, language, bumpOffersMade, runAiRequest, clearTimers]
  )

  const acceptOffer = useCallback(
    async (guestId: string) => {
      if (!currentOffer) return
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return

      const offerPrice = currentOffer.price ?? 0

      const insertResult = await db.insertOffer(guestId, {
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
      if (insertResult.error) {
        setDbError(`Could not save offer: ${insertResult.error}`)
        return
      }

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
          } satisfies Guest
          updated.gvs = calcGVS(updated)
          return updated
        })
      )

      const gvsForDb = calcGVS({
        ...guest,
        total_spend: newSpend,
        ancillary: newAnc,
        offers_accepted: newAccepted,
      })
      const updateResult = await db.updateGuest(guestId, {
        total_spend: newSpend,
        ancillary: newAnc,
        offers_accepted: newAccepted,
        gvs: gvsForDb,
      })
      if (updateResult.error) setDbError(`Could not update guest: ${updateResult.error}`)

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

      toast(`Offer accepted — Br ${offerPrice} captured for ${guest.name}`)

      setCurrentOffer(null)
      setReasoning(null)
      setReasoningStep(-1)
    },
    [currentOffer, guests, toast]
  )

  const declineOffer = useCallback(
    async (guestId: string) => {
      if (!currentOffer) return
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return

      const insertResult = await db.insertOffer(guestId, {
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
      if (insertResult.error) {
        setDbError(`Could not save offer: ${insertResult.error}`)
        return
      }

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

      toast(`Offer declined — AI will avoid re-offering ${currentOffer.title}`, "info")

      setCurrentOffer(null)
      setReasoning(null)
      setReasoningStep(-1)
    },
    [currentOffer, guests, toast]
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
      toast(`${guest.name} checked out — ${tier} tier, GVS ${finalGvs}`)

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

      const updateResult = await db.updateGuest(guestId, {
        status: "checked-out",
        gvs: finalGvs,
        loyalty: tier,
      })
      if (updateResult.error) {
        setDbError(`Could not check out guest: ${updateResult.error}`)
        return
      }

      const visitResult = await db.insertPastVisit(
        guest.name,
        guest.nationality,
        guest.purpose,
        tier,
        finalGvs,
        visitSnapshot
      )
      if (visitResult.error) {
        setDbError(`Could not archive the visit: ${visitResult.error}`)
      }

      setGuests((prev) =>
        prev.map((g) =>
          g.id === guestId
            ? { ...g, status: "checked-out" as const, gvs: finalGvs, loyalty: tier }
            : g
        )
      )

      const visitsResult = await db.fetchPastVisits()
      if (visitsResult.data) setPastGuestDB(visitsResult.data)
    },
    [guests, toast]
  )

  const createGuestRecord = useCallback(
    async (guestBase: Omit<Guest, "services" | "offers" | "past_visits">) => {
      const insertResult = await db.insertGuest(guestBase)
      if (insertResult.error || !insertResult.data) {
        setDbError(insertResult.error ?? "Failed to create guest in database")
        return null
      }
      const fetched = await db.fetchGuests()
      if (fetched.data) setGuests(fetched.data)
      return insertResult.data
    },
    []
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
      const id = await createGuestRecord(buildNewGuest(data))
      if (id) toast(`${data.name || "New guest"} checked in`)
      return id
    },
    [createGuestRecord, toast]
  )

  const checkInReturning = useCallback(
    async (
      record: PastVisitRecord,
      stay: { roomId: string; nights: number; purpose: string; channel: string }
    ) => {
      const id = await createGuestRecord(buildReturningGuest(record, stay))
      if (id) {
        toast(`Welcome back ${record.guest_name} — visit #${(record.past_visits?.length ?? 0) + 1}`)
      }
      return id
    },
    [createGuestRecord, toast]
  )

  const enrollLoyalty = useCallback(
    async (guestId: string) => {
      const guest = guests.find((g) => g.id === guestId)
      if (!guest) return
      const tier = getLoyaltyTier(guest.gvs)

      const updateResult = await db.updateGuest(guestId, { loyalty: tier })
      if (updateResult.error) {
        setDbError(`Could not enroll loyalty: ${updateResult.error}`)
        return
      }

      setGuests((prev) =>
        prev.map((g) => (g.id === guestId ? { ...g, loyalty: tier } : g))
      )
      toast(`${guest.name} enrolled in loyalty (${tier} tier)`)
    },
    [guests, toast]
  )

  const clearReasoning = useCallback(() => {
    clearTimers()
    setReasoning(null)
    setReasoningStep(-1)
    setStreamedSteps([])
    setCurrentOffer(null)
    setIsAnalyzing(false)
  }, [clearTimers])

  const clearDbError = useCallback(() => setDbError(null), [])

  return (
    <AppContext.Provider
      value={{
        guests,
        pastGuestDB,
        allOffers,
        occupancy,
        reasoning,
        reasoningStep,
        streamedSteps,
        currentOffer,
        isAnalyzing,
        checkInOpen,
        checkoutGuest,
        dbReady,
        dbError,
        language,
        setOccupancy,
        setCheckInOpen,
        setCheckoutGuest,
        setLanguage,
        clearDbError,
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
