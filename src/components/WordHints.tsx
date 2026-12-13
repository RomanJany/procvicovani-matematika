import { useState, type MouseEvent } from 'react'
import { Lightbulb } from 'lucide-react'

import { MathText } from '@/components/MathText'
import { Button } from '@/components/ui/button'
import type { MathPart } from '@/lib/formula'
import { splitEquation } from '@/lib/wordProblem'

/**
 * Keeps focus on the answers: without this, pressing the button would
 * move focus to it. Preventing mousedown stops the focus change; the
 * click still fires.
 */
function keepFocus(event: MouseEvent) {
  event.preventDefault()
}

/** How a hint is shown: smaller than the story, left-aligned. */
const HINT_TEXT = 'justify-start text-left text-xl font-normal sm:text-2xl'

/**
 * The Nápověda for one word problem: each press of the button shows one
 * more of `hints` as a numbered line, and the button goes once all of
 * them are shown. An equation at the end of a hint never breaks across
 * lines; when it doesn't fit after the text, it moves to the next line
 * whole. With no hints there is no button. Give it a `key` per problem,
 * so a new problem starts with no hints shown.
 */
export function WordHints({ hints }: { hints: MathPart[][] }) {
  const [shown, setShown] = useState(0)

  if (hints.length === 0) return null

  return (
    <div className="flex w-full flex-col items-start gap-3">
      {shown > 0 && (
        <ol className="flex flex-col gap-2">
          {hints.slice(0, shown).map((hint, i) => {
            const { text, equation } = splitEquation(hint)
            return (
              <li key={i} className="flex items-baseline gap-2 text-xl sm:text-2xl">
                <span className="text-muted-foreground tabular-nums">{i + 1}.</span>
                <div className="flex flex-wrap items-center gap-x-1.5">
                  <MathText inline parts={text} className={HINT_TEXT} />
                  {equation !== null && <MathText parts={equation} className={`${HINT_TEXT} flex-nowrap`} />}
                </div>
              </li>
            )
          })}
        </ol>
      )}
      {shown < hints.length && (
        <Button
          type="button"
          variant="outline"
          className="h-12 touch-manipulation gap-2 px-4 text-xl"
          onMouseDown={keepFocus}
          onClick={() => setShown((count) => count + 1)}
        >
          <Lightbulb className="size-5" />
          Nápověda
        </Button>
      )}
    </div>
  )
}
