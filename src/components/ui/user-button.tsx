"use client"

import Link from "next/link"
import { useAuth } from "@/hooks/useAuth"
import { ctaSecondary, navLink } from "@/components/brand/nightshift"

/**
 * The header's one account control, in the main site's control vocabulary.
 * Signed out it is a single "Sign in" hairline pill (the sign-in page links to
 * sign-up); signed in it is the learner's name, linking to their dashboard,
 * and a "Sign out" button. Uses the custom JWT authentication system.
 */
export function UserButton() {
  const { user, logout, loading } = useAuth()

  if (loading) {
    return <div className="h-11 w-24 animate-pulse rounded-pill bg-muted" aria-hidden="true" />
  }

  if (user) {
    return (
      <div className="flex min-w-0 items-center gap-2">
        <Link href="/dashboard" className={`${navLink} min-w-0`}>
          <span className="truncate normal-case tracking-normal font-sans text-body-sm">
            {user.name || user.email}
          </span>
        </Link>
        <button type="button" onClick={logout} className={ctaSecondary}>
          Sign out
        </button>
      </div>
    )
  }

  return (
    <Link href="/sign-in" className={ctaSecondary}>
      Sign in
    </Link>
  )
}
