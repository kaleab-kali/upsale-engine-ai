"use client"

import React, { useMemo } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const NAV_TABS = [
  { href: "/", label: "Dashboard" },
  { href: "/upsell", label: "AI Upsell Engine" },
  { href: "/guests", label: "Guest Profiles" },
  { href: "/revenue", label: "Revenue" },
  { href: "/checkin", label: "Check In" },
  { href: "/guide", label: "Guide" },
  { href: "/roadmap", label: "Roadmap" },
] as const

const Navigation = React.memo(
  () => {
    const pathname = usePathname()

    const activeHref = useMemo(
      () =>
        NAV_TABS.find((tab) =>
          tab.href === "/"
            ? pathname === "/"
            : pathname.startsWith(tab.href)
        )?.href ?? "/",
      [pathname]
    )

    return (
      <nav
        className="sticky top-0 z-40 overflow-x-auto transition-colors duration-300 [&::-webkit-scrollbar]:hidden"
        style={{
          background: "var(--lx-surface)",
          borderBottom: "1px solid var(--lx-border)",
          scrollbarWidth: "none",
        }}
      >
        <div className="mx-auto flex max-w-[1100px] gap-0 px-4 sm:px-5">
          {NAV_TABS.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className="shrink-0 whitespace-nowrap px-3 py-3.5 text-xs font-medium transition-all duration-150 sm:px-5 sm:text-sm"
              style={{
                color:
                  activeHref === tab.href
                    ? "var(--lx-mint)"
                    : "var(--lx-text-soft)",
                borderBottom:
                  activeHref === tab.href
                    ? "2px solid var(--lx-mint)"
                    : "2px solid transparent",
                textDecoration: "none",
              }}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </nav>
    )
  },
  () => true
)

Navigation.displayName = "Navigation"

export { Navigation }
