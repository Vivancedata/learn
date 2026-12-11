import { cn } from '@/lib/utils'

/**
 * The dot matrix vivancedata.com stands its hero on: 0.75px dots on a 12px
 * grid, faded top and bottom so no copy ever sits on texture. Static here --
 * the main site's scan band and pointer lamp are its own page's one authored
 * moment, not part of the shared look.
 *
 * The dot colour reads `--dot` (the nightshift world's matrix token in
 * @vivancedata/ui v0.5.0) and falls back to `--faint` on v0.4.0, which Learn
 * is pinned to. `--border` would be the obvious fallback and is too dark on
 * the dark sheet: the field disappears, which reads as unfinished, not quiet.
 */
export function DotField({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none',
        'bg-[radial-gradient(hsl(var(--dot,var(--faint)))_0.75px,transparent_0.75px)] [background-size:12px_12px] [background-position:-1px_-1px]',
        '[mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_72%,transparent)]',
        className
      )}
    />
  )
}
