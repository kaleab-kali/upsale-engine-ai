import { Geist, Geist_Mono, Nunito_Sans, Playfair_Display } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { QueryProvider } from "@/components/QueryProvider"
import { AuthProvider } from "@/lib/auth-context"
import { AuthGate } from "@/components/AuthGate"
import { ToastProvider } from "@/lib/toast-context"
import { AppProvider } from "@/lib/app-context"
import { Header } from "@/components/Header"
import { Navigation } from "@/components/Navigation"
import { ErrorBanner } from "@/components/ErrorBanner"
import { CheckoutModal } from "@/components/CheckoutModal"
import { cn } from "@/lib/utils"

const nunitoSansHeading = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
})

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-display",
})

export const metadata = {
  title: "LUXAI — Revenue Intelligence",
  description: "AI-powered upsell and loyalty engine for hospitality",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable,
        nunitoSansHeading.variable,
        playfair.variable
      )}
    >
      <body>
        <ThemeProvider>
          <QueryProvider>
          <AuthProvider>
            <AuthGate>
              <ToastProvider>
                <AppProvider>
                  <Header />
                  <Navigation />
                  <ErrorBanner />
                  <main className="mx-auto max-w-[1100px] px-5 py-6">
                    {children}
                  </main>
                  <CheckoutModal />
                </AppProvider>
              </ToastProvider>
            </AuthGate>
          </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
