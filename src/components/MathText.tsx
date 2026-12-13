import type { MathPart } from '@/lib/formula'
import { cn } from '@/lib/utils'

/**
 * Shows a formula from its parts: text as it is, and each fraction with
 * its numerator over its denominator and a fraction bar between them.
 */
export function MathText({ parts, className }: { parts: MathPart[]; className?: string }) {
  return (
    <p
      className={cn(
        'flex flex-wrap items-center justify-center text-center text-3xl font-semibold tabular-nums sm:text-5xl',
        className,
      )}
    >
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          // pre-wrap keeps the spaces but lets a long equation wrap on a phone.
          <span key={i} className="whitespace-pre-wrap">
            {part}
          </span>
        ) : (
          <span key={i} className="mx-1 inline-flex flex-col items-center leading-none">
            <span className="px-1">{part.num}</span>
            <span className="my-1.5 h-0.5 w-full rounded-full bg-current" />
            <span className="px-1">{part.den}</span>
          </span>
        ),
      )}
    </p>
  )
}
