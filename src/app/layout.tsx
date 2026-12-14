import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google"
import "./globals.css"
import { Navbar } from "@/components/ui/navbar"
import { ThemeProvider } from "@/components/ui/theme-provider"
import ErrorBoundary from "@/components/ErrorBoundary"
import { AuthProvider } from "@/contexts/AuthContext"
import { SubscriptionProvider } from "@/contexts/SubscriptionContext"
import { ServiceWorkerRegistration } from "@/components/service-worker-registration"
import { PostHogProvider } from "@/components/providers/posthog-provider"
import { MobileProvider } from "@/components/mobile/mobile-provider"
import { SiteFooter } from "@/components/site-footer"

// The three voices of vivancedata.com, so Learn reads as the same company:
// Geist Sans sets prose and UI; Geist Mono sets code, figures and the
// uppercase labels on controls; Instrument Serif sets display type and the
// wordmark. Exposed as CSS variables (the serif as --font-display, the name
// the main site, the CRM and @vivancedata/ui v0.5.0's preset use).
const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
})

// Loaded with its italic: on the main site the italic, not a colour, carries
// the one turn of phrase under a headline.
const displaySerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

export const metadata: Metadata = {
  title: "Vivancedata Learning Platform",
  description: "Learn AI and Data Science with structured learning paths",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Vivancedata",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/icon-152.png", sizes: "152x152", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
  },
}

export const viewport: Viewport = {
  themeColor: [
    // Matches --background in @vivancedata/ui (0 0% 98% light, 0 0% 0% dark).
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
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
      // The design system sets scroll-behavior: smooth; this opts out of it for
      // route transitions, which is what Next.js asks for.
      data-scroll-behavior="smooth"
      // Opts into the `nightshift` token set vivancedata.com and the CRM run
      // (warm near-black, cream ink, hairline rules, the dot matrix). That
      // world ships in @vivancedata/ui v0.5.0; Learn is still pinned to
      // v0.4.0, where this attribute matches nothing and the v0.4.0 dark
      // sheet applies. Moving the pin turns it on with no other edit here.
      data-world="nightshift"
      className={`antialiased ${geistSans.variable} ${geistMono.variable} ${displaySerif.variable}`}
    >
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body className="font-sans">
        <a
          href="#main-content"
          className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-100 focus-visible:rounded-md focus-visible:bg-background focus-visible:px-4 focus-visible:py-2 focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          Skip to Main Content
        </a>
        <ErrorBoundary>
          <PostHogProvider>
            <AuthProvider>
              <SubscriptionProvider>
                <ThemeProvider
                  attribute="class"
                  // Dark first, as on vivancedata.com; the toggle still
                  // switches, and a stored choice still wins.
                  defaultTheme="dark"
                  enableSystem
                  disableTransitionOnChange
                >
                  <ServiceWorkerRegistration />
                  <MobileProvider
                    showBottomNav={true}
                    showOfflineIndicator={true}
                    showInstallPrompt={true}
                    installPromptMinVisits={2}
                  >
                    <Navbar />
                    <main id="main-content" tabIndex={-1} className="container mx-auto py-8 px-4 focus:outline-hidden">
                      {children}
                    </main>
                    <SiteFooter />
                  </MobileProvider>
                </ThemeProvider>
              </SubscriptionProvider>
            </AuthProvider>
          </PostHogProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
