"use client"

import React from "react"

const PULSE_STYLE = { background: "var(--lx-surface-alt)" } as const

const Bar = ({ className, style }: { className: string; style?: React.CSSProperties }) => (
  <div className={`animate-pulse rounded-lg ${className}`} style={{ ...PULSE_STYLE, ...style }} />
)

export const CardSkeleton = React.memo(function CardSkeleton() {
  return (
    <div
      className="rounded-xl p-6 sm:p-7"
      style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)" }}
    >
      <Bar className="mb-4 h-3 w-24" />
      <Bar className="mb-3 h-9 w-2/5" />
      <Bar className="h-3 w-28" />
    </div>
  )
})

export const ListSkeleton = React.memo(function ListSkeleton({
  rows = 4,
}: {
  readonly rows?: number
}) {
  return (
    <div
      className="overflow-hidden rounded-xl"
      style={{ background: "var(--lx-surface)", border: "1px solid var(--lx-border)" }}
    >
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={`skeleton-row-${i}`}
          className="flex items-center gap-4 px-6 py-4"
          style={{ borderBottom: i < rows - 1 ? "1px solid var(--lx-border)" : "none" }}
        >
          <Bar className="h-11 w-11 shrink-0 !rounded-xl" />
          <div className="flex flex-1 flex-col gap-2">
            <Bar className="h-3.5 w-40" />
            <Bar className="h-3 w-64 max-w-full" />
          </div>
          <Bar className="h-4 w-16" />
        </div>
      ))}
    </div>
  )
})

export const PageSkeleton = React.memo(function PageSkeleton() {
  return (
    <div className="flex flex-col gap-7">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <ListSkeleton />
    </div>
  )
})
