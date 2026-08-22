"use client"

import React, { createContext, useContext, useState, useCallback, useRef, type ReactNode } from "react"

type Tone = "success" | "info"

interface ToastItem {
  id: number
  message: string
  tone: Tone
}

interface ToastState {
  toast: (message: string, tone?: Tone) => void
}

const ToastContext = createContext<ToastState | null>(null)

export const useToast = (): ToastState => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be used within ToastProvider")
  return ctx
}

const TOAST_DURATION_MS = 3500 as const
const MAX_VISIBLE_TOASTS = 3 as const

const TONE_ACCENT: Record<Tone, string> = {
  success: "var(--lx-mint)",
  info: "var(--lx-amber)",
}

const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const idRef = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toast = useCallback(
    (message: string, tone: Tone = "success") => {
      idRef.current += 1
      const id = idRef.current
      setToasts((prev) => [...prev.slice(-(MAX_VISIBLE_TOASTS - 1)), { id, message, tone }])
      setTimeout(() => dismiss(id), TOAST_DURATION_MS)
    },
    [dismiss]
  )

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[70] flex flex-col gap-2"
      >
        {toasts.map((t) => (
          <button
            key={t.id}
            onClick={() => dismiss(t.id)}
            className="animate-toast-in pointer-events-auto flex cursor-pointer items-center gap-3 rounded-xl py-3 pl-4 pr-5 text-left text-[13px] shadow-lg"
            style={{
              background: "var(--lx-surface)",
              border: "1px solid var(--lx-border)",
              color: "var(--lx-text)",
              borderLeft: `3px solid ${TONE_ACCENT[t.tone]}`,
              minWidth: 260,
              maxWidth: 360,
            }}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: TONE_ACCENT[t.tone] }}
            />
            {t.message}
          </button>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

ToastProvider.displayName = "ToastProvider"

export { ToastProvider }
