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

/**
 * The Nápověda for one word problem: each press of the button shows one
 * more of `hints` as a numbered line, and the button goes once all of
 * them are shown. With no hints there is no button. Give it a `key` per
 * problem, so a new problem starts with no hints shown.
 */
export function WordHints({ hints }: { hints: MathPart[][] }) {
  const [shown, setShown] = useState(0)

  if (hints.length === 0) return null

  return (
    <div className="flex w-full flex-col items-start gap-3">
      {shown > 0 && (
        <ol className="flex flex-col gap-2">
          {hints.slice(0, shown).map((hint, i) => (
            <li key={i} className="flex items-baseline gap-2 text-xl sm:text-2xl">
              <span className="text-muted-foreground tabular-nums">{i + 1}.</span>
              <MathText parts={hint} className="justify-start text-left text-xl font-normal sm:text-2xl" />
            </li>
          ))}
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
