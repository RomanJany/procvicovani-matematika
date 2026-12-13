import { splitTyped, type AnswerPart } from '@/lib/answer'
import { cn } from '@/lib/utils'

type FractionBoxesProps = {
  /** The typed answer, such as "-1 2/3". */
  text: string
  /** Turns the typed digits red. */
  wrong: boolean
  /** Marks the box the next digit goes into. */
  focused: boolean
}

/**
 * Shows a typed fraction answer as three boxes: the whole part, and the
 * numerator over the denominator with a fraction bar, with a minus in
 * front when the answer is negative. It only displays the text; typing
 * happens elsewhere, through applyKey.
 */
export function FractionBoxes({ text, wrong, focused }: FractionBoxesProps) {
  const parts = splitTyped(text)

  function boxClass(part: AnswerPart, size: string) {
    return cn(
      'flex items-center justify-center rounded-lg border border-input bg-transparent font-semibold tabular-nums dark:bg-input/30',
      size,
      focused && parts.active === part && 'border-ring ring-3 ring-ring/50',
    )
  }

  return (
    <div
      className={cn('flex items-center gap-2', wrong && 'text-destructive')}
      aria-hidden="true"
    >
      <span className="w-8 text-center text-6xl font-semibold">{parts.negative ? '−' : ''}</span>
      <span className={boxClass('whole', 'h-20 w-24 text-5xl')}>{parts.whole}</span>
      <span className="flex flex-col items-center gap-1">
        <span className={boxClass('num', 'h-14 w-20 text-3xl')}>{parts.num}</span>
        <span className="h-1 w-20 rounded-full bg-current" />
        <span className={boxClass('den', 'h-14 w-20 text-3xl')}>{parts.den}</span>
      </span>
    </div>
  )
}
