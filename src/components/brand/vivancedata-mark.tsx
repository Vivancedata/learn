/**
 * The VivanceData mark, drawn as on vivancedata.com
 * (`src/components/common/Icons.tsx` there): a 5x5 dot matrix with a V lit in
 * the ink colour and one green dot at its base. The unlit dots sit at reduced
 * opacity so the mark reads in both themes. Decorative: the wordmark beside it
 * carries the name.
 */

// Centres of the 5x5 matrix on a 512 grid.
const AXIS = [125, 190.5, 256, 321.5, 387]
// Lit dots, [row, column], top to bottom.
const LIT: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [0, 4], [1, 0], [1, 4], [2, 1], [2, 3], [3, 1], [3, 3],
]
const BRAND = [4, 2] as const

export function VivanceDataMark({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" aria-hidden="true" className={className}>
      {AXIS.flatMap((y, row) =>
        AXIS.map((x, col) => {
          const isBrand = row === BRAND[0] && col === BRAND[1]
          const isLit = LIT.some(([r, c]) => r === row && c === col)
          return (
            <circle
              key={`${row}-${col}`}
              cx={x}
              cy={y}
              r={isLit || isBrand ? 21 : 10}
              className={isBrand ? 'fill-brand' : undefined}
              fill={isBrand ? undefined : 'currentColor'}
              opacity={isLit || isBrand ? 1 : 0.25}
            />
          )
        })
      )}
    </svg>
  )
}
