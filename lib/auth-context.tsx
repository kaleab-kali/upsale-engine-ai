"use client"

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react"
import type { Session } from "@supabase/supabase-js"
import { supabase } from "@/lib/supabase"

interface AuthState {
  session: Session | null
  authReady: boolean
  isSubmitting: boolean
  signInError: string | null
  signIn: (email: string, password: string) => Promise<boolean>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export const useAuth = (): AuthState => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [signInError, setSignInError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const init = async () => {
      const { data } = await supabase.auth.getSession()
      if (!active) return
      setSession(data.session)
      setAuthReady(true)
    }
    init()

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!active) return
      setSession(newSession)
      setAuthReady(true)
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async (email: string, password: string): Promise<boolean> => {
    setIsSubmitting(true)
    setSignInError(null)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    setIsSubmitting(false)
    if (error) {
      setSignInError(
        error.message === "Invalid login credentials"
          ? "Wrong email or password."
          : error.message
      )
      return false
    }
    return Boolean(data.session)
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    globalThis.location.assign("/")
  }, [])

  return (
    <AuthContext.Provider
      value={{
        session,
        authReady,
        isSubmitting,
        signInError,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

AuthProvider.displayName = "AuthProvider"
