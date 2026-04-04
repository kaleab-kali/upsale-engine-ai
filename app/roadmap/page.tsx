"use client"

import React from "react"

const BUSINESS_FEATURES = [
  {
    title: "Revenue Target Tracker",
    description: "Set daily/weekly revenue targets with progress bars. Staff see 'Br 42,000 / Br 100,000 today' and push harder to upsell.",
    impact: "High",
  },
  {
    title: "Missed Opportunity Alerts",
    description: "Flag guests with 2+ days and zero ancillary spend. Tells staff exactly who to approach and what to suggest.",
    impact: "High",
  },
  {
    title: "Post-Checkout Follow-up",
    description: "Auto-generate personalized thank-you messages with return offers after checkout. 'Dear Tigist, here is 15% off your next stay at any Kuriftu branch.'",
    impact: "High",
  },
  {
    title: "Guest Preferences Summary",
    description: "AI-generated one-liner per guest: 'Loves spa + coffee, declines tours, prefers Suite. Anniversary in March.' Staff reads this before approaching.",
    impact: "Medium",
  },
  {
    title: "Top Performer Leaderboard",
    description: "Track which staff member generated the most upsell revenue. Gamification drives upsell behavior across shifts.",
    impact: "Medium",
  },
  {
    title: "Shift Handover Report",
    description: "One-click summary: '3 guests checked in, 2 offers pending, Br 12,000 captured, 1 checkout tomorrow.' Night shift knows what happened.",
    impact: "Medium",
  },
  {
    title: "Multi-Branch Analytics",
    description: "Compare revenue, GVS, and upsell performance across Kuriftu Bahir Dar, Bishoftu, Adama, and other branches.",
    impact: "Low",
  },
] as const

const SYSTEM_FEATURES = [
  {
    title: "Real-time Notifications",
    description: "Toast alerts when offers are accepted, guests check in, or revenue targets are hit. Keeps staff informed without refreshing.",
    impact: "High",
  },
  {
    title: "Occupancy Auto-Sync",
    description: "Connect to Kuriftu PMS to pull real occupancy data instead of manual slider. Prices adjust automatically.",
    impact: "High",
  },
  {
    title: "Guest Satisfaction Rating",
    description: "Quick 1-5 star rating at checkout that feeds into GVS calculation. Builds a quality metric alongside revenue.",
    impact: "Medium",
  },
  {
    title: "Export & Print Folio",
    description: "Generate PDF folio summary from guest profile. Staff can print or email it to the guest at checkout.",
    impact: "Medium",
  },
  {
    title: "Branch Selector",
    description: "Dropdown in header to switch between Kuriftu branches. Each branch has its own guests, services, and analytics.",
    impact: "Medium",
  },
  {
    title: "Role-Based Access",
    description: "Admin, front desk, spa, and restaurant roles with appropriate permissions. Managers see analytics, staff sees guest tools.",
    impact: "Low",
  },
  {
    title: "Offline Mode",
    description: "Cache guest data locally so the system works during internet outages. Sync when connection restores.",
    impact: "Low",
  },
] as const

const IMPACT_STYLES = {
  High: { background: "var(--lx-mint-soft)", color: "var(--lx-mint-text)" },
  Medium: { background: "var(--lx-amber-soft)", color: "var(--lx-amber-text)" },
  Low: { background: "var(--lx-surface-alt)", color: "var(--lx-text-soft)" },
} as const

const RoadmapPage = React.memo(
  () => (
    <div className="flex flex-col gap-7">
      <div>
        <div
          className="mb-1 font-[family-name:var(--font-display)] text-xl sm:text-2xl"
          style={{ color: "var(--lx-text)" }}
        >
          Upcoming Features
        </div>
        <div className="text-[15px]" style={{ color: "var(--lx-text-soft)" }}>
          Planned improvements to maximize revenue and operational efficiency for Kuriftu.
        </div>
      </div>

      {/* Business Features */}
      <div
        className="rounded-xl p-5 sm:p-7"
        style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
      >
        <div className="mb-5 flex items-center gap-2">
          <div className="h-2 w-2 rounded-full" style={{ background: "var(--lx-mint)" }} />
          <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--lx-mint-text)" }}>
            Business Features
          </span>
          <span className="ml-auto text-xs" style={{ color: "var(--lx-text-muted)" }}>
            Revenue & guest retention
          </span>
        </div>
        <div className="flex flex-col gap-4">
          {BUSINESS_FEATURES.map((f) => (
            <div
              key={f.title}
              className="flex flex-col gap-2 rounded-lg p-4 sm:flex-row sm:items-start sm:justify-between"
              style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)" }}
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-medium" style={{ color: "var(--lx-text)" }}>
                    {f.title}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider"
                    style={IMPACT_STYLES[f.impact]}
                  >
                    {f.impact} impact
                  </span>
                </div>
                <div className="mt-1 text-sm leading-relaxed" style={{ color: "var(--lx-text-soft)" }}>
                  {f.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* System Features */}
      <div
        className="rounded-xl p-5 sm:p-7"
        style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)", boxShadow: "var(--lx-shadow)" }}
      >
        <div className="mb-5 flex items-center gap-2">
          <div className="h-2 w-2 rounded-full" style={{ background: "var(--lx-amber)" }} />
          <span className="text-xs font-medium uppercase tracking-widest" style={{ color: "var(--lx-amber-text)" }}>
            System Features
          </span>
          <span className="ml-auto text-xs" style={{ color: "var(--lx-text-muted)" }}>
            Technical & operational
          </span>
        </div>
        <div className="flex flex-col gap-4">
          {SYSTEM_FEATURES.map((f) => (
            <div
              key={f.title}
              className="flex flex-col gap-2 rounded-lg p-4 sm:flex-row sm:items-start sm:justify-between"
              style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)" }}
            >
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-medium" style={{ color: "var(--lx-text)" }}>
                    {f.title}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider"
                    style={IMPACT_STYLES[f.impact]}
                  >
                    {f.impact} impact
                  </span>
                </div>
                <div className="mt-1 text-sm leading-relaxed" style={{ color: "var(--lx-text-soft)" }}>
                  {f.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  ),
  () => true
)

RoadmapPage.displayName = "RoadmapPage"

export default RoadmapPage
