import type { MathPart } from '@/lib/formula'
import { cn } from '@/lib/utils'

/** A fraction drawn with its numerator over its denominator and a bar between them. */
function Fraction({ num, den, className }: { num: string; den: string; className?: string }) {
  return (
    <span className={cn('mx-1 inline-flex flex-col items-center leading-none', className)}>
      <span className="px-1">{num}</span>
      <span className="my-1.5 h-0.5 w-full rounded-full bg-current" />
      <span className="px-1">{den}</span>
    </span>
  )
}

/**
 * The parts as runs of flowing text: plain text, or a fraction glued to
 * the characters right before and after it, up to the nearest space, so
 * a line never breaks between "x/6" and its ".". A browser may break
 * next to an inline box even without a space; the glued run prevents it.
 */
function flowRuns(parts: MathPart[]): Array<string | MathPart[]> {
  const runs: Array<string | MathPart[]> = []
  // The start of the next text, already glued to the fraction before it.
  let carry = ''
  parts.forEach((part, i) => {
    if (typeof part === 'string') {
      const text = part.slice(carry.length)
      carry = ''
      if (text !== '') runs.push(text)
      return
    }
    const last = runs.at(-1)
    const tail = typeof last === 'string' ? (/\S*$/.exec(last)?.[0] ?? '') : ''
    if (tail !== '') {
      const rest = (last as string).slice(0, -tail.length)
      if (rest === '') runs.pop()
      else runs[runs.length - 1] = rest
    }
    const next = parts[i + 1]
    carry = typeof next === 'string' ? (/^\S*/.exec(next)?.[0] ?? '') : ''
    runs.push([tail, part, carry].filter((piece) => piece !== ''))
  })
  return runs
}

type MathTextProps = {
  parts: MathPart[]
  className?: string
  /**
   * Flowing text instead of a centred formula: lines break only at
   * spaces, with the fractions inline, as in a sentence.
   */
  inline?: boolean
}

/**
 * Shows a formula from its parts: text as it is, and each fraction with
 * its numerator over its denominator and a fraction bar between them.
 */
export function MathText({ parts, className, inline = false }: MathTextProps) {
  if (inline) {
    return (
      <p className={cn('text-3xl font-semibold tabular-nums sm:text-5xl', className)}>
        {flowRuns(parts).map((run, i) =>
          typeof run === 'string' ? (
            <span key={i} className="whitespace-pre-wrap">
              {run}
            </span>
          ) : (
            <span key={i} className="whitespace-nowrap">
              {run.map((piece, j) =>
                typeof piece === 'string' ? piece : <Fraction key={j} {...piece} className="align-middle" />,
              )}
            </span>
          ),
        )}
      </p>
    )
  }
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
          <Fraction key={i} {...part} />
        ),
      )}
    </p>
  )
}
