"use client"

import React, { useState, useMemo, useCallback } from "react"
import Link from "next/link"
import { useApp } from "@/lib/app-context"
import { TRIGGERS } from "@/lib/data"
import type { Trigger } from "@/lib/types"

const LANGUAGES = [
  { id: "en", label: "EN" },
  { id: "am", label: "አማ" },
] as const

const UpsellPage = React.memo(
  () => {
    const {
      guests,
      reasoning,
      reasoningStep,
      streamedSteps,
      currentOffer,
      isAnalyzing,
      dbReady,
      language,
      setLanguage,
      triggerAI,
      triggerCustomAI,
      acceptOffer,
      declineOffer,
      clearReasoning,
    } = useApp()

    const [selectedGuestId, setSelectedGuestId] = useState("")
    const [chatMsg, setChatMsg] = useState("")
    const [activeTrigger, setActiveTrigger] = useState<string | null>(null)

    const inHouse = useMemo(
      () => guests.filter((g) => g.status === "in-house"),
      [guests]
    )

    const guest = useMemo(
      () => inHouse.find((g) => g.id === selectedGuestId),
      [inHouse, selectedGuestId]
    )

    const handleSelectGuest = useCallback(
      (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedGuestId(e.target.value)
        clearReasoning()
      },
      [clearReasoning]
    )

    const handleTrigger = useCallback(
      (trigger: Trigger) => {
        if (!guest || isAnalyzing) return
        setActiveTrigger(trigger.id)
        triggerAI(guest.id, trigger)
      },
      [guest, isAnalyzing, triggerAI]
    )

    const handleChat = useCallback(() => {
      if (!guest || !chatMsg.trim() || isAnalyzing) return
      setActiveTrigger(null)
      triggerCustomAI(guest.id, chatMsg)
      setChatMsg("")
    }, [guest, chatMsg, isAnalyzing, triggerCustomAI])

    const handleChatKey = useCallback(
      (e: React.KeyboardEvent) => {
        if (e.key === "Enter") handleChat()
      },
      [handleChat]
    )

    const handleAccept = useCallback(() => {
      if (guest) acceptOffer(guest.id)
    }, [guest, acceptOffer])

    const handleDecline = useCallback(() => {
      if (guest) declineOffer(guest.id)
    }, [guest, declineOffer])

    if (!dbReady) {
      return (
        <div className="flex flex-col gap-5">
          <div
            className="mb-1 h-7 w-56 animate-pulse rounded-lg"
            style={{ background: "var(--lx-surface-alt)" }}
          />
          <div
            className="h-40 animate-pulse rounded-xl"
            style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)" }}
          />
        </div>
      )
    }

    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div
              className="mb-1 font-[family-name:var(--font-display)] text-xl sm:text-2xl"
              style={{ color: "var(--lx-text)" }}
            >
              AI Upsell Engine
            </div>
            <div className="text-[15px]" style={{ color: "var(--lx-text-soft)" }}>
              Select a guest, describe the moment, watch the AI reason and generate an offer.
            </div>
          </div>
          <div
            className="flex overflow-hidden rounded-lg"
            style={{ border: "1px solid var(--lx-border)" }}
            role="group"
            aria-label="AI output language"
          >
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                onClick={() => setLanguage(lang.id)}
                className="cursor-pointer px-3.5 py-2 text-xs font-medium transition-colors"
                style={{
                  background: language === lang.id ? "var(--lx-mint-soft)" : "transparent",
                  color: language === lang.id ? "var(--lx-mint-text)" : "var(--lx-text-muted)",
                  border: "none",
                }}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {inHouse.length === 0 ? (
          <div
            className="flex flex-col items-center gap-3 rounded-xl px-6 py-12 text-center"
            style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)" }}
          >
            <div className="text-[15px]" style={{ color: "var(--lx-text-muted)" }}>
              No guests are currently in-house. Check in a guest to start generating offers.
            </div>
            <Link
              href="/checkin"
              className="cursor-pointer rounded-lg px-5 py-2.5 text-sm font-medium text-white"
              style={{ background: "var(--lx-mint)", textDecoration: "none" }}
            >
              + Check In a Guest
            </Link>
          </div>
        ) : (
          <>
        {isAnalyzing && (
          <div className="overflow-hidden rounded-full" style={{ height: 3, background: "var(--lx-surface-alt)" }}>
            <div className="h-full animate-pulse rounded-full" style={{ width: "60%", background: "var(--lx-amber)", animationDuration: "1.5s" }} />
          </div>
        )}
        <div
          className="rounded-xl p-5 sm:p-7"
          style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
        >
          <div
            className="mb-2 text-xs font-medium uppercase tracking-widest"
            style={{ color: "var(--lx-text-muted)" }}
          >
            Step 1 — select guest
          </div>
          <select
            value={selectedGuestId}
            onChange={handleSelectGuest}
            className="w-full rounded-lg px-3.5 py-3 text-[13px] outline-none"
            style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}
          >
            <option value="">Choose a guest...</option>
            {inHouse.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} — {g.room} · GVS {g.gvs}
                {(g.past_visits?.length ?? 0) > 0 ? ` · Visit #${(g.past_visits?.length ?? 0) + 1}` : ""}
              </option>
            ))}
          </select>
          {guest && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs" style={{ color: "var(--lx-text-soft)" }}>
              {guest.nationality} · {guest.purpose} · Br {guest.total_spend} total
              {(guest.past_visits?.length ?? 0) > 0 && (
                <span
                  className="rounded-full px-2.5 py-1 text-[9px] uppercase tracking-[1.5px]"
                  style={{ background: "var(--lx-lav-soft)", color: "var(--lx-lav-text)" }}
                >
                  Returning · {guest.past_visits?.length ?? 0} past visits
                </span>
              )}
            </div>
          )}
        </div>

        {guest && (
          <div
            className="rounded-xl p-5 sm:p-7"
            style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-amber)" }}
          >
            <div className="mb-1 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full" style={{ background: "var(--lx-amber)" }} />
              <span
                className="text-xs font-medium uppercase tracking-widest"
                style={{ color: "var(--lx-amber-text)" }}
              >
                Step 2 — what is the guest doing?
              </span>
            </div>
            <div className="mb-4 text-sm" style={{ color: "var(--lx-text-soft)" }}>
              Click a situation or type your own below.
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {TRIGGERS.map((tr) => (
                <button
                  key={tr.id}
                  onClick={() => handleTrigger(tr)}
                  disabled={isAnalyzing}
                  className="cursor-pointer rounded-lg p-2.5 text-left transition-all disabled:opacity-50 sm:p-3"
                  style={{
                    background: activeTrigger === tr.id ? "var(--lx-amber-soft)" : "var(--lx-bg)",
                    border: activeTrigger === tr.id ? "2px solid var(--lx-amber)" : "1px solid var(--lx-border)",
                  }}
                >
                  <div className="text-xs font-medium" style={{ color: "var(--lx-text)" }}>
                    {tr.label}
                  </div>
                  <div className="mt-0.5 text-[11px]" style={{ color: "var(--lx-text-muted)" }}>
                    {tr.context}
                  </div>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={chatMsg}
                onChange={(e) => setChatMsg(e.target.value)}
                onKeyDown={handleChatKey}
                placeholder='Or describe: "Guest wants romantic dinner for anniversary..."'
                className="flex-1 rounded-lg px-3.5 py-2.5 text-[13px] outline-none"
                style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}
              />
              <button
                onClick={handleChat}
                disabled={isAnalyzing || !chatMsg.trim()}
                className="cursor-pointer rounded-lg px-4 py-2.5 text-xs font-medium text-white disabled:opacity-50"
                style={{ background: "var(--lx-amber)", border: "none" }}
              >
                {isAnalyzing ? "Analyzing..." : "Ask AI"}
              </button>
            </div>
          </div>
        )}

        {(reasoning || streamedSteps.length > 0) && (
          <div className="rounded-xl p-5 sm:p-7" style={{ background: "var(--lx-header-bg)" }}>
            <div className="mb-4 flex items-center gap-2">
              <div
                className={`h-2 w-2 rounded-full ${isAnalyzing ? "animate-pulse-amber" : ""}`}
                style={{ background: "var(--lx-amber)" }}
              />
              <span
                className="text-xs font-medium uppercase tracking-widest"
                style={{ color: "var(--lx-header-text)" }}
              >
                {isAnalyzing ? "Analyzing..." : "AI Reasoning"}
              </span>
              {isAnalyzing && streamedSteps.length > 0 && !reasoning && (
                <span
                  className="ml-auto rounded-full px-2.5 py-1 text-[9px] uppercase tracking-[1.5px]"
                  style={{ background: "rgba(232,173,122,0.12)", color: "var(--lx-amber)" }}
                >
                  live
                </span>
              )}
            </div>
            <div className="flex flex-col gap-3">
              {(reasoning ? reasoning.steps : streamedSteps).map(
                (step, i) =>
                  (reasoning ? i <= reasoningStep : true) && (
                    <div key={`${step.label}-${i}`} className="animate-fade-in-up" style={{ animationDelay: `${Math.min(i, 5) * 0.05}s` }}>
                      <div
                        className="mb-0.5 text-[10px] uppercase tracking-[2px]"
                        style={{ color: "var(--lx-amber)" }}
                      >
                        {step.label}
                      </div>
                      <div className="text-[15px]" style={{ color: "var(--lx-header-text)" }}>
                        {step.text}
                      </div>
                    </div>
                  )
              )}
            </div>
          </div>
        )}

        {currentOffer && guest && (
          <div
            className="rounded-xl p-5 sm:p-7"
            style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
          >
            <div className="mb-3 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full" style={{ background: "var(--lx-amber)" }} />
              <span
                className="text-xs font-medium uppercase tracking-widest"
                style={{ color: "var(--lx-amber-text)" }}
              >
                AI Offer
              </span>
              {reasoning?.source === "local" && (
                <span
                  className="ml-auto rounded-full px-2.5 py-1 text-[9px] uppercase tracking-[1.5px]"
                  style={{ background: "var(--lx-surface-alt)", color: "var(--lx-text-muted)" }}
                >
                  offline engine
                </span>
              )}
            </div>
            <div
              className="mb-1 font-[family-name:var(--font-display)] text-xl sm:text-2xl"
              style={{ color: "var(--lx-text)" }}
            >
              {currentOffer.title}
            </div>
            <div className="mb-4 text-[13px]" style={{ color: "var(--lx-text-soft)" }}>
              {currentOffer.description}
            </div>
            <div className="mb-4 flex items-center gap-4">
              <div
                className="font-[family-name:var(--font-display)] text-3xl tracking-tight sm:text-[40px]"
                style={{ color: "var(--lx-text)" }}
              >
                Br {currentOffer.price}
              </div>
              <div className="h-10 w-px" style={{ background: "var(--lx-border)" }} />
              <div
                className="font-[family-name:var(--font-display)] text-3xl tracking-tight sm:text-[40px]"
                style={{ color: "var(--lx-mint)" }}
              >
                {currentOffer.confidence}%
              </div>
            </div>
            {currentOffer.discount_pct > 0 && (
              <div
                className="mb-4 rounded-lg p-3 text-[12px]"
                style={{ background: "var(--lx-surface-alt)", color: "var(--lx-text-soft)" }}
              >
                Original Br {currentOffer.original_price} → {currentOffer.discount_pct}% off → Br {currentOffer.price}
              </div>
            )}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={handleAccept}
                className="cursor-pointer rounded-lg px-6 py-3 text-sm font-medium text-white"
                style={{ background: "var(--lx-mint)", border: "none" }}
              >
                Accept +Br {currentOffer.price}
              </button>
              <button
                onClick={handleDecline}
                className="cursor-pointer rounded-lg px-6 py-3 text-sm"
                style={{ background: "transparent", border: "1px solid var(--lx-border)", color: "var(--lx-text-soft)" }}
              >
                Decline
              </button>
            </div>
          </div>
        )}
          </>
        )}
      </div>
    )
  },
  () => true
)

UpsellPage.displayName = "UpsellPage"

export default UpsellPage
