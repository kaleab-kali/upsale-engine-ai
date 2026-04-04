"use client"

import React, { useCallback } from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import { useApp } from "@/lib/app-context"

const Header = React.memo(
  () => {
    const { theme, setTheme } = useTheme()
    const { occupancy, setOccupancy } = useApp()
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
              luxai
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
              className="relative h-[18px] w-8 cursor-pointer rounded-[9px] border-none transition-colors duration-300"
              style={{
                background: isDark
                  ? "var(--lx-mint)"
                  : "var(--lx-border)",
              }}
            >
              <div
                className="absolute top-[2px] h-[14px] w-[14px] rounded-full bg-white transition-[left] duration-300"
                style={{ left: isDark ? 16 : 2 }}
              />
            </button>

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
