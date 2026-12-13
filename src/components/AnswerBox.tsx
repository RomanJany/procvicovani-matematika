import { FractionBoxes } from '@/components/FractionBoxes'
import type { AnswerKind } from '@/lib/answer'
import { cn } from '@/lib/utils'

type AnswerBoxProps = {
  kind: AnswerKind
  /** The typed answer. */
  text: string
  /** Turns the typed digits red. */
  wrong: boolean
  /** Marks this answer as the one being typed. */
  focused: boolean
}

/**
 * Shows one typed answer: a single box for a whole number, or the
 * fraction boxes for a fraction. It only displays the text; typing
 * happens in Exercise loop, through applyKey.
 */
export function AnswerBox({ kind, text, wrong, focused }: AnswerBoxProps) {
  if (kind === 'fraction') {
    return <FractionBoxes text={text} wrong={wrong} focused={focused} />
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-20 min-w-36 items-center justify-center rounded-lg border border-input bg-transparent px-3 text-6xl font-semibold tabular-nums dark:bg-input/30',
        focused && 'border-ring ring-3 ring-ring/50',
        wrong && 'text-destructive',
      )}
    >
      {text}
    </span>
  )
}
