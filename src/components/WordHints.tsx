import { useState, type MouseEvent } from 'react'
import { Lightbulb } from 'lucide-react'

import { MathText } from '@/components/MathText'
import { Button } from '@/components/ui/button'
import type { MathPart } from '@/lib/formula'

/**
 * Keeps focus on the answers: without this, pressing the button would
 * move focus to it. Preventing mousedown stops the focus change; the
 * click still fires.
 */
function keepFocus(event: MouseEvent) {
  event.preventDefault()
}

/** How a hint's text is shown: smaller than the story, left-aligned. */
const HINT_TEXT = 'justify-start text-left text-xl font-normal sm:text-2xl'

/**
 * Splits a hint at its last ": " when what follows is an equation, so the
 * equation can be kept on one line: "Dohromady je jim 30 let: x + (x + 8) = 30"
 * gives the text "Dohromady je jim 30 let:" and the equation
 * "x + (x + 8) = 30". A hint without one stays as it is.
 */
function splitEquation(hint: MathPart[]): { text: MathPart[]; equation: MathPart[] | null } {
  const at = hint.findLastIndex((part) => typeof part === 'string' && part.includes(': '))
  if (at === -1) return { text: hint, equation: null }
  const part = hint[at] as string
  const cut = part.lastIndexOf(': ')
  const equation = [part.slice(cut + 2), ...hint.slice(at + 1)].filter((piece) => piece !== '')
  if (!equation.some((piece) => typeof piece === 'string' && piece.includes('='))) {
    return { text: hint, equation: null }
  }
  return { text: [...hint.slice(0, at), part.slice(0, cut + 1)], equation }
}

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
                  <MathText parts={text} className={HINT_TEXT} />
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
