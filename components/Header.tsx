"use client"

import React, { useCallback } from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { useApp } from "@/lib/app-context"
import { useAuth } from "@/lib/auth-context"

const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
)
SunIcon.displayName = "SunIcon"

const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
)
MoonIcon.displayName = "MoonIcon"

const Header = React.memo(
  () => {
    const { theme, setTheme } = useTheme()
    const { occupancy, setOccupancy } = useApp()
    const { session, signOut } = useAuth()
    const isDark = theme === "dark"

    const handleToggleTheme = useCallback(
      () => setTheme(isDark ? "light" : "dark"),
      [isDark, setTheme]
    )

    const handleOccChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) =>
        setOccupancy(+e.target.value),
      [setOccupancy]
    )

    const handleSignOut = useCallback(() => signOut(), [signOut])

    return (
      <header
        className="transition-colors duration-300"
        style={{ background: "var(--lx-header-bg)" }}
      >
        <div className="mx-auto flex max-w-[1100px] items-center justify-between px-5 py-3 sm:px-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/"
              className="font-[family-name:var(--font-display)] text-xl tracking-[1px] sm:text-2xl"
              style={{ color: "var(--lx-header-text)", textDecoration: "none" }}
            >
              Lux AI
            </Link>
            <div
              className="hidden h-5 w-px opacity-40 sm:block"
              style={{ background: "var(--lx-text-muted)" }}
            />
            <span
              className="hidden text-[10px] uppercase tracking-[3px] sm:inline"
              style={{ color: "var(--lx-text-muted)" }}
            >
              Kuriftu · Lake Tana
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div
              className="hidden items-center gap-2 text-xs sm:flex"
              style={{ color: "var(--lx-text-muted)" }}
            >
              <span>Occ</span>
              <input
                type="range"
                min={30}
                max={95}
                value={occupancy}
                onChange={handleOccChange}
                className="w-[60px]"
                style={{ accentColor: "var(--lx-amber)" }}
              />
              <span
                className="w-7 font-medium"
                style={{ color: "var(--lx-amber)" }}
              >
                {occupancy}%
              </span>
            </div>

            <button
              onClick={handleToggleTheme}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-none transition-colors"
              style={{ color: "var(--lx-header-text)", background: "transparent" }}
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
            </button>

            {session?.user?.email && (
              <div
                className="hidden items-center gap-2 text-xs lg:flex"
                style={{ color: "var(--lx-text-muted)" }}
                title={`Signed in as ${session.user.email}`}
              >
                <span
                  className="max-w-[140px] truncate"
                  style={{ color: "var(--lx-header-text)" }}
                >
                  {session.user.email}
                </span>
                <button
                  onClick={handleSignOut}
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-[11px] font-medium transition-opacity hover:opacity-80"
                  style={{
                    background: "transparent",
                    border: "1px solid var(--lx-border)",
                    color: "var(--lx-text-muted)",
                  }}
                >
                  Sign Out
                </button>
              </div>
            )}

            <Link
              href="/checkin"
              className="cursor-pointer rounded-lg px-4 py-2 text-sm font-medium text-white"
              style={{ background: "var(--lx-mint)", textDecoration: "none" }}
            >
              + Check In
            </Link>
          </div>
        </div>
      </header>
    )
  },
  () => true
)

Header.displayName = "Header"

export { Header }
