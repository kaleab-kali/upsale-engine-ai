"use client"

import React from "react"
import { useApp } from "@/lib/app-context"

const ErrorBanner = React.memo(() => {
  const { dbError, clearDbError, refreshFromDB } = useApp()

  const handleRetry = React.useCallback(() => {
    clearDbError()
    refreshFromDB()
  }, [clearDbError, refreshFromDB])

  if (!dbError) return null

  return (
    <div
      role="alert"
      className="mx-auto mb-4 flex max-w-[1100px] flex-col items-start justify-between gap-3 rounded-xl px-5 py-3.5 sm:flex-row sm:items-center"
      style={{
        background: "var(--lx-coral-soft)",
        border: "1px solid var(--lx-coral)",
        color: "var(--lx-coral-text)",
      }}
    >
      <span className="text-sm">{dbError}</span>
      <span className="flex shrink-0 gap-2">
        <button
          onClick={handleRetry}
          className="cursor-pointer rounded-lg px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
          style={{ background: "var(--lx-coral)", border: "none" }}
        >
          Retry
        </button>
        <button
          onClick={clearDbError}
          className="cursor-pointer rounded-lg px-4 py-2 text-xs font-medium transition-opacity hover:opacity-70"
          style={{
            background: "transparent",
            border: "1px solid var(--lx-coral)",
            color: "var(--lx-coral-text)",
          }}
        >
          Dismiss
        </button>
      </span>
    </div>
  )
})

ErrorBanner.displayName = "ErrorBanner"

export { ErrorBanner }
