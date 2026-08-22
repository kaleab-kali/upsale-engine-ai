"use client"

import React, { useState, useCallback, type ReactNode } from "react"
import { useAuth } from "@/lib/auth-context"

const SignInForm = React.memo(() => {
  const { signIn, isSubmitting, signInError } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      if (!email.trim() || !password || isSubmitting) return
      signIn(email.trim(), password)
    },
    [email, password, isSubmitting, signIn]
  )

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-10">
      <div
        className="w-full max-w-sm rounded-xl p-7"
        style={{
          background: "var(--lx-surface)",
          border: "1px solid var(--lx-border)",
          boxShadow: "var(--lx-shadow)",
        }}
      >
        <div className="mb-1 text-center font-[family-name:var(--font-display)] text-2xl" style={{ color: "var(--lx-text)" }}>
          LuxAI
        </div>
        <div className="mb-6 text-center text-[13px]" style={{ color: "var(--lx-text-muted)" }}>
          Staff sign in — Kuriftu Lake Tana
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Staff email"
            className="rounded-lg px-4 py-3 text-[15px] outline-none"
            style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}
          />
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="rounded-lg px-4 py-3 text-[15px] outline-none"
            style={{ background: "var(--lx-bg)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}
          />

          {signInError && (
            <div role="alert" className="rounded-lg px-4 py-2.5 text-sm" style={{ background: "var(--lx-coral-soft)", color: "var(--lx-coral-text)" }}>
              {signInError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !email.trim() || !password}
            className="mt-1 cursor-pointer rounded-lg py-3 text-[15px] font-medium text-white disabled:opacity-50"
            style={{ background: "var(--lx-mint)", border: "none" }}
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-5 text-center text-xs leading-relaxed" style={{ color: "var(--lx-text-muted)" }}>
          Accounts are managed by the resort administrator.
        </div>
      </div>
    </div>
  )
})

SignInForm.displayName = "SignInForm"

const AuthGate = React.memo(({ children }: { children: ReactNode }) => {
  const { session, authReady } = useAuth()

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-pulse rounded-full" style={{ background: "var(--lx-mint)" }} />
      </div>
    )
  }

  if (!session) return <SignInForm />

  return <>{children}</>
})

AuthGate.displayName = "AuthGate"

export { AuthGate }
