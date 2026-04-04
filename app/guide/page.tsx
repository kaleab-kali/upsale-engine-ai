"use client"

import React from "react"

const STEPS = [
  {
    number: "1",
    title: "Dashboard",
    description: "See total revenue, active guests, upsell performance, and loyalty stats at a glance. Click any guest row to view their full profile.",
    color: "var(--lx-mint)",
  },
  {
    number: "2",
    title: "AI Upsell Engine",
    description: "Select an active guest, then click a situation button (e.g. \"Asking about spa\") or type a custom message. The AI analyzes the guest profile, past history, and occupancy to recommend a specific Kuriftu service at the right price. Accept or decline the offer.",
    color: "var(--lx-amber)",
  },
  {
    number: "3",
    title: "Guest Profiles",
    description: "View each guest's GVS score, revenue breakdown, services used, and live folio. Add services directly from the catalog. Process checkout when the guest leaves.",
    color: "var(--lx-mint)",
  },
  {
    number: "4",
    title: "Check In",
    description: "Two tabs: New Guest (fill name, nationality, room, nights) and Returning Guest (search past guests, see their full history, then fill stay details). Returning guests are detected automatically and the AI uses their history for smarter offers.",
    color: "var(--lx-lav)",
  },
  {
    number: "5",
    title: "Revenue Intelligence",
    description: "See room rates adjusted by occupancy in real-time. Move the occupancy slider in the header to see prices change. View the weekly forecast chart and all offer history.",
    color: "var(--lx-mint)",
  },
] as const

const DEMO_FLOW = [
  "Open the Dashboard — you'll see 4 guests with real data from Kuriftu Lake Tana",
  "Go to AI Upsell Engine — select a guest and click \"Asking about spa\"",
  "Watch the AI reason step-by-step: Profile, Service Match, Pricing, Decision",
  "Accept the offer — revenue updates instantly on the dashboard",
  "Move the Occupancy slider (top right) to 40% — trigger the same offer and see the price drop with a discount",
  "Go to Check In > Returning Guest tab — select \"Tigist Bekele\" (3 past visits)",
  "Fill in room and nights, check her in — notice \"Visit #4\" badge on her profile",
  "Go to AI Upsell Engine, select Tigist — the AI now references her past visits and preferences",
  "Type a custom message like \"Guest wants anniversary dinner\" — AI generates a personalized offer",
  "Process checkout on any guest — see final GVS, loyalty tier, and projected LTV",
] as const

const GuidePage = React.memo(
  () => (
    <div className="flex flex-col gap-7">
      <div>
        <div
          className="mb-1 font-[family-name:var(--font-display)] text-xl sm:text-2xl"
          style={{ color: "var(--lx-text)" }}
        >
          How to Use LUXAI
        </div>
        <div className="text-[15px]" style={{ color: "var(--lx-text-soft)" }}>
          AI-powered upsell and loyalty engine for Kuriftu Resort staff.
        </div>
      </div>

      {/* Key Features */}
      <div
        className="rounded-xl p-5 sm:p-7"
        style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
      >
        <div className="mb-4 text-xs font-medium uppercase tracking-widest" style={{ color: "var(--lx-text-muted)" }}>
          System Overview
        </div>
        <div className="flex flex-col gap-5">
          {STEPS.map((step) => (
            <div key={step.number} className="flex gap-4">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-[family-name:var(--font-display)] text-sm font-medium text-white"
                style={{ background: step.color }}
              >
                {step.number}
              </div>
              <div>
                <div className="text-[15px] font-medium" style={{ color: "var(--lx-text)" }}>
                  {step.title}
                </div>
                <div className="mt-0.5 text-sm leading-relaxed" style={{ color: "var(--lx-text-soft)" }}>
                  {step.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Demo Flow */}
      <div
        className="rounded-xl p-5 sm:p-7"
        style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-amber)", boxShadow: "var(--lx-shadow)" }}
      >
        <div className="mb-1 flex items-center gap-2">
          <div className="h-2 w-2 rounded-full" style={{ background: "var(--lx-amber)" }} />
          <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--lx-amber-text)" }}>
            Suggested Demo Flow (10 min)
          </span>
        </div>
        <div className="mb-4 text-sm" style={{ color: "var(--lx-text-soft)" }}>
          Follow these steps to see every feature in action.
        </div>
        <div className="flex flex-col gap-3">
          {DEMO_FLOW.map((step, i) => (
            <div key={`demo-${i}`} className="flex gap-3">
              <span
                className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-medium"
                style={{ background: "var(--lx-amber-soft)", color: "var(--lx-amber-text)" }}
              >
                {i + 1}
              </span>
              <div className="text-[15px] leading-relaxed" style={{ color: "var(--lx-text)" }}>
                {step}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Key Concepts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div
          className="rounded-xl p-5"
          style={{ background: "var(--lx-mint-soft)", border: "1px solid var(--lx-border)" }}
        >
          <div className="mb-2 text-xs font-medium uppercase tracking-widest" style={{ color: "var(--lx-mint-text)" }}>
            Dynamic Pricing
          </div>
          <div className="text-sm leading-relaxed" style={{ color: "var(--lx-text-soft)" }}>
            All prices adjust based on occupancy. Below 75% = discounts. Above 85% = premium. Move the slider to see it live.
          </div>
        </div>
        <div
          className="rounded-xl p-5"
          style={{ background: "var(--lx-amber-soft)", border: "1px solid var(--lx-border)" }}
        >
          <div className="mb-2 text-xs font-medium uppercase tracking-widest" style={{ color: "var(--lx-amber-text)" }}>
            Guest Value Score
          </div>
          <div className="text-sm leading-relaxed" style={{ color: "var(--lx-text-soft)" }}>
            0-100 score based on spend per night, ancillary ratio, upsell acceptance, booking channel, and stay length. Updates after every action.
          </div>
        </div>
        <div
          className="rounded-xl p-5"
          style={{ background: "var(--lx-lav-soft)", border: "1px solid var(--lx-border)" }}
        >
          <div className="mb-2 text-xs font-medium uppercase tracking-widest" style={{ color: "var(--lx-lav-text)" }}>
            Returning Guests
          </div>
          <div className="text-sm leading-relaxed" style={{ color: "var(--lx-text-soft)" }}>
            When a past guest returns, the AI remembers everything — services they loved, offers they accepted or declined — and personalizes recommendations.
          </div>
        </div>
      </div>
    </div>
  ),
  () => true
)

GuidePage.displayName = "GuidePage"

export default GuidePage
