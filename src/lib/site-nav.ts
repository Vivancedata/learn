/**
 * Where the header and footer link to. A plain module rather than an export of
 * the (client) navbar, so the server-rendered footer reads real values instead
 * of a client reference.
 */

export interface SiteLink {
  href: string
  label: string
}

/** The two places a visitor starts: the only links in the desktop header. */
export const primaryLinks: readonly SiteLink[] = [
  { href: '/courses', label: 'Courses' },
  { href: '/paths', label: 'Paths' },
]

/** Practice and progress: the phone menu, and the footer's Learn column. */
export const practiceLinks: readonly SiteLink[] = [
  { href: '/assessments', label: 'Assessments' },
  { href: '/exercises', label: 'Exercises' },
  { href: '/leaderboard', label: 'Leaderboard' },
]

/** The learner's own pages: the phone menu, and the footer's Account column. */
export const accountLinks: readonly SiteLink[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/settings', label: 'Settings' },
]
