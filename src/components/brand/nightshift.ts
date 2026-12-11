/**
 * The vivancedata.com vocabulary, as class strings, for the pieces of Learn
 * that must look like the main site: the header, the footer and the home page.
 *
 * Every value here is copied from somewhere that already owns it, not chosen:
 *
 * - The type sizes are the `serif-*` and `label` steps that @vivancedata/ui
 *   v0.5.0 adds to its Tailwind preset. Learn is pinned to v0.4.0 (its lockfile
 *   holds the tarball), which predates them, so they are written out as
 *   arbitrary values. Once the pin moves to v0.5.0 each of these collapses to
 *   the preset name in the comment beside it, and this file shrinks to the
 *   control strings below.
 * - The control strings are vivancedata's `src/components/common/controls.ts`,
 *   with `border-rule` spelled `border-border` (v0.4.0 has no `rule` color;
 *   v0.5.0 resolves `rule` to `--border` outside the nightshift world anyway).
 *
 * The family is Instrument Serif, loaded in the root layout as
 * `--font-display`, the same variable vivancedata.com and the CRM set.
 */

/** Display serif. v0.5.0: `font-display`. */
export const displayFont = 'font-[family-name:var(--font-display),Georgia,serif] font-normal'

/** The hero headline. v0.5.0: `text-serif-xl`. */
export const serifXl =
  'text-[clamp(2.75rem,7vw,6rem)] leading-[0.98] tracking-[-0.02em]'

/** Band headings and the italic turn under the headline. v0.5.0: `text-serif-md`. */
export const serifMd =
  'text-[clamp(1.75rem,3vw,2.375rem)] leading-[1.1] tracking-[-0.015em]'

/** Record titles. v0.5.0: `text-serif-sm`. */
export const serifSm = 'text-[1.375rem] leading-[1.25] tracking-[-0.01em]'

/** Geist Mono, uppercase, wide: controls, nav items, column heads. v0.5.0: `text-label`. */
export const label =
  'font-mono text-[0.6875rem] leading-[1.2] tracking-[0.09em] font-medium uppercase'

/** Geist Mono at reading size, for values: durations, counts. v0.5.0: `text-data`. */
export const data = 'font-mono text-[0.8125rem] leading-normal tracking-[0.005em] tabular-nums'

const focusRing =
  'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background'

const controlBase = `inline-flex min-h-11 shrink-0 items-center justify-center gap-2.5 rounded-pill px-5 ${label} transition-colors duration-fast ${focusRing}`

/** The one filled pill per band: the next thing to do. */
export const ctaPrimary = `${controlBase} bg-primary text-primary-foreground hover:bg-primary/85`

/** The hairline pill: a real alternative, not a fallback. */
export const ctaSecondary = `${controlBase} border border-border bg-transparent text-foreground hover:bg-accent`

/** A mono text link, for "open this" inside a record. */
export const ctaQuiet = `inline-flex min-h-11 items-center gap-2 ${label} text-foreground underline decoration-border underline-offset-4 transition-colors duration-fast hover:decoration-current ${focusRing}`

/** A column head or field name. Never stacked above a heading. */
export const wallLabel = `${label} text-muted-foreground`

/** Header and footer links: mono labels in the readable muted tier. */
export const navLink = `inline-flex min-h-11 items-center rounded-sm px-3 ${label} text-muted-foreground transition-colors duration-fast hover:text-foreground ${focusRing}`
