"use client"

import { useState, useSyncExternalStore } from "react"
import { redirect, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useAuth } from "@/hooks/useAuth"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Loader2 } from "lucide-react"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// The query string never changes while this page is mounted, so there is
// nothing to subscribe to. Reading it through useSyncExternalStore gives the
// server snapshot ('') during hydration, then the real value -- a plain
// `window.location` read in render made the server and client HTML disagree.
function subscribeToNothing() {
  return () => {}
}

function getLocationSearch() {
  return window.location.search
}

function getServerLocationSearch() {
  return ''
}

function getSafeRedirectPath(rawPath: string | null): string {
  if (!rawPath) return '/dashboard'
  if (!rawPath.startsWith('/')) return '/dashboard'
  if (rawPath.startsWith('//')) return '/dashboard'
  return rawPath
}

export default function SignInPage() {
  const router = useRouter()
  const { login, user } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const locationSearch = useSyncExternalStore(
    subscribeToNothing,
    getLocationSearch,
    getServerLocationSearch
  )
  const redirectPath = getSafeRedirectPath(
    new URLSearchParams(locationSearch).get('redirect')
  )

  if (user) {
    redirect(redirectPath)
  }

  const validateEmail = (email: string): boolean => EMAIL_REGEX.test(email)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Client-side validation
    if (!email.trim() || !password) {
      setError("Please fill in all fields")
      return
    }

    if (!validateEmail(email.trim())) {
      setError("Please enter a valid email address")
      return
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    setIsSubmitting(true)

    try {
      await login(email.trim(), password)
      router.push(redirectPath)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign In</CardTitle>
          <CardDescription>
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive" id="error-message" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">
                Email
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="your@email.com…"
                className="placeholder:text-muted-foreground"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                autoComplete="email"
                spellCheck={false}
                aria-describedby={error ? "error-message" : undefined}
                required
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">
                  Password
                </Label>
                <Link
                  href="/forgot-password"
                  className="text-sm text-brand hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                className="placeholder:text-muted-foreground"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                autoComplete="current-password"
                required
              />
            </div>
          </CardContent>

          <CardFooter className="flex flex-col space-y-2">
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                "Sign In"
              )}
            </Button>

            <div className="text-sm text-center">
              Don&apos;t have an account?{" "}
              <Link
                href={redirectPath === '/dashboard'
                  ? '/sign-up'
                  : `/sign-up?redirect=${encodeURIComponent(redirectPath)}`}
                className="text-brand underline underline-offset-4"
              >
                Sign Up
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
