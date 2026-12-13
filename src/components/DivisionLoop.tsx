import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { FractionBoxes } from '@/components/FractionBoxes'
import { Keypad } from '@/components/Keypad'
import { applyKey, checkTyped, keyFromKeyboard, type AnswerKey } from '@/lib/answer'
import { divisionAnswer, generateDivision } from '@/lib/division'

/**
 * Shows one dividend : divisor problem at a time, answered in the
 * fraction boxes (whole part, numerator over denominator). Typing goes
 * through applyKey from the physical keyboard or, on touch devices, the
 * on-screen keypad. A correct answer moves straight to the next problem;
 * Enter clears the answer. The answer keeps the focus at all times.
 * `onCorrect` is called after each correct answer, e.g. to count them.
 */
export function DivisionLoop({ onCorrect }: { onCorrect?: () => void }) {
  const [problem, setProblem] = useState(() => generateDivision())
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const answerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    answerRef.current?.focus()
  }, [])

  const answer = divisionAnswer(problem)

  /** One key from the keyboard or the keypad; moves on when it completes the answer. */
  function pressKey(key: AnswerKey) {
    const next = applyKey(value, key, 'fraction')
    if (checkTyped(answer, next) === 'correct') {
      setProblem(generateDivision(problem))
      setValue('')
      onCorrect?.()
    } else {
      setValue(next)
    }
  }

  function clear() {
    setValue('')
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter') {
      clear()
      return
    }
    // Leave shortcuts such as Ctrl+R to the browser.
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const key = keyFromKeyboard(event.key, event.code)
    if (key === null) return
    // Also stops the space key from scrolling the page.
    event.preventDefault()
    pressKey(key)
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    // Keeps the answer focused even when the child clicks elsewhere.
    setFocused(false)
    const box = event.currentTarget
    requestAnimationFrame(() => box.focus())
  }

  const isWrong = checkTyped(answer, value) === 'wrong'

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <p className="text-5xl font-semibold tabular-nums sm:text-6xl">
          {problem.dividend} : {problem.divisor} =
        </p>
        {/* A plain focusable box, not an input, so a phone never opens its
            own keyboard; it only shows what applyKey produced. */}
        <div
          ref={answerRef}
          tabIndex={0}
          role="textbox"
          aria-label={`Výsledek: ${value}`}
          className="rounded-lg outline-none"
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
        >
          <FractionBoxes text={value} wrong={isWrong} focused={focused} />
        </div>
      </div>
      {/* Whenever the device has a touch screen. */}
      <div className="hidden any-pointer-coarse:block">
        <Keypad kind="fraction" onKey={pressKey} onEnter={clear} />
      </div>
    </div>
  )
}
