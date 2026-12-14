import Link from 'next/link'
import { VivanceDataMark } from '@/components/brand/vivancedata-mark'
import { displayFont, wallLabel } from '@/components/brand/nightshift'
import { ReportIssueButton } from '@/components/report-issue-button'
import { accountLinks, practiceLinks, primaryLinks, type SiteLink } from '@/lib/site-nav'

const columns: { title: string; links: readonly SiteLink[] }[] = [
  { title: 'Learn', links: [...primaryLinks, ...practiceLinks] },
  { title: 'Account', links: accountLinks },
]

const linkClass =
  'flex min-h-11 items-center text-body-sm text-muted-foreground transition-colors duration-fast hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

/**
 * The footer, as vivancedata.com draws its own: the last ruled band on the
 * sheet, with the wordmark, mono column heads and links in the muted tier.
 * It holds what the header no longer does (assessments, exercises, the
 * leaderboard, settings) and the "Report an issue" control, which used to
 * float over the page. Rendered once in the root layout; the bottom padding
 * on phones clears the mobile bottom nav.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="container mx-auto px-4 pb-24 pt-2xl md:pb-2xl md:pt-3xl">
        <div className="grid grid-cols-2 gap-x-lg gap-y-xl md:grid-cols-4 lg:grid-cols-12">
          <div className="col-span-2 lg:col-span-6 lg:pr-2xl">
            <a
              href="https://www.vivancedata.com"
              aria-label="VivanceData, main site"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-sm text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
            >
              <VivanceDataMark className="h-7 w-7" />
              <span translate="no" className={`${displayFont} text-[1.375rem] leading-none`}>
                VivanceData
              </span>
            </a>
            <p className="mt-md max-w-[42ch] text-body-sm text-muted-foreground">
              Courses and learning paths on AI, data and software, from
              VivanceData.
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} className="lg:col-span-2" aria-labelledby={`footer-${column.title}`}>
              <p id={`footer-${column.title}`} className={wallLabel}>
                {column.title}
              </p>
              <ul className="mt-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkClass}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <nav className="lg:col-span-2" aria-labelledby="footer-help">
            <p id="footer-help" className={wallLabel}>
              Help
            </p>
            <ul className="mt-sm">
              <li>
                <ReportIssueButton className={linkClass} />
              </li>
              <li>
                <a href="mailto:support@vivancedata.com" className={linkClass}>
                  Contact
                </a>
              </li>
              <li>
                <Link href="/privacy" className={linkClass}>
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className={linkClass}>
                  Terms
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-2xl flex flex-col gap-sm border-t border-border pt-lg sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-caption text-muted-foreground">
            &copy; {new Date().getFullYear()} VivanceData
          </p>
          <a
            href="https://www.vivancedata.com"
            className="inline-flex min-h-11 items-center font-mono text-caption text-muted-foreground underline decoration-border underline-offset-4 transition-colors duration-fast hover:text-foreground hover:decoration-current focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            vivancedata.com
          </a>
        </div>
      </div>
    </footer>
  )
}
