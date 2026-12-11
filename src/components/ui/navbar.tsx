"use client"

import { useState } from "react"
import Link from "next/link"
import { Crown, Menu as MenuIcon, X } from "lucide-react"
import { Badge } from "./badge"
import { ThemeToggle } from "./theme-toggle"
import { UserButton } from "./user-button"
import { VivanceDataMark } from "@/components/brand/vivancedata-mark"
import { displayFont, label, navLink } from "@/components/brand/nightshift"
import { useSubscription } from "@/hooks/useSubscription"
import { useAuth } from "@/hooks/useAuth"
import { accountLinks, practiceLinks, primaryLinks } from "@/lib/site-nav"
import { isProTierEnabled } from "@/lib/pro-tier"

/**
 * The header, in vivancedata.com's vocabulary: the dot-matrix mark and the
 * serif wordmark linking back to the main site, then "Learn" as this site's
 * own home link, two mono nav items and one account control. It used to carry
 * six nav links each with its own icon plus a settings gear, which read as a
 * different company from the site it is part of.
 */
export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { isPro, loading: subscriptionLoading } = useSubscription()
  const { isAuthenticated } = useAuth()
  // No upgrade prompts while Pro is not on sale (src/lib/pro-tier.ts).
  const showUpgrade = isProTierEnabled()
  const closeMenu = () => setMobileMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/85 backdrop-blur-md supports-backdrop-filter:bg-background/70">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
        <div className="flex min-w-0 items-center gap-2">
          <a
            href="https://www.vivancedata.com"
            aria-label="VivanceData, main site"
            className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-sm text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <VivanceDataMark className="h-7 w-7" />
            <span translate="no" className={`${displayFont} text-[1.375rem] leading-none`}>
              VivanceData
            </span>
          </a>
          <span aria-hidden="true" className="text-muted-foreground">
            /
          </span>
          <Link
            href="/"
            className={`inline-flex min-h-11 items-center rounded-sm px-1 ${label} text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`}
          >
            Learn
          </Link>
        </div>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {primaryLinks.map((item) => (
            <Link key={item.href} href={item.href} className={navLink}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated && !subscriptionLoading && isPro && (
            <Badge variant="default" className="bg-primary">
              <Crown className="mr-1 h-3 w-3" aria-hidden="true" />
              Pro
            </Badge>
          )}
          {isAuthenticated && !subscriptionLoading && !isPro && showUpgrade && (
            <Link href="/pricing" className={navLink}>
              Upgrade
            </Link>
          )}
          <ThemeToggle className="text-muted-foreground hover:text-foreground" />
          <UserButton />
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-muted-foreground transition-colors duration-fast hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-menu"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <MenuIcon className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Phone menu. Collapses via a 0fr/1fr grid row (no fixed max-height to
          outgrow), and is `inert` while closed so its links leave the tab
          order and the accessibility tree. */}
      <div
        id="mobile-nav-menu"
        inert={!mobileMenuOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out md:hidden ${
          mobileMenuOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden border-t border-border bg-background">
          <nav aria-label="Site menu" className="container mx-auto px-4 py-2">
            <ul className="divide-y divide-border">
              {[...primaryLinks, ...practiceLinks, ...accountLinks].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeMenu}
                    className={`flex min-h-12 items-center ${label} text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {isAuthenticated && !subscriptionLoading && !isPro && showUpgrade && (
                <li>
                  <Link
                    href="/pricing"
                    onClick={closeMenu}
                    className={`flex min-h-12 items-center ${label} text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring`}
                  >
                    Upgrade to Pro
                  </Link>
                </li>
              )}
            </ul>
            <div className="flex items-center justify-between border-t border-border py-3">
              <span className={`${label} text-muted-foreground`}>Theme</span>
              <ThemeToggle />
            </div>
            <div className="border-t border-border py-3">
              <UserButton />
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
