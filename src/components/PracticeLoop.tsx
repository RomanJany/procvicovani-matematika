import {
  useState,
  type ChangeEvent,
  type FocusEvent,
  type InputEvent,
  type KeyboardEvent,
} from 'react'
import { Input } from '@/components/ui/input'
import { checkAnswer, generateProblem } from '@/lib/problem'
import { cn } from '@/lib/utils'

/** The longest answer is 10 × 10 = 100. */
const MAX_DIGITS = 3

/**
 * What the number row types on a Czech keyboard without Shift, keys 1 to 0.
 * These count as the digits printed on the keys.
 */
const CZECH_NUMBER_ROW: Record<string, string> = {
  '+': '1',
  'ě': '2',
  'š': '3',
  'č': '4',
  'ř': '5',
  'ž': '6',
  'ý': '7',
  'á': '8',
  'í': '9',
  'é': '0',
}

/** Turns Czech number-row characters into digits and drops everything else. */
function toDigits(text: string): string {
  return Array.from(text, (char) => CZECH_NUMBER_ROW[char] ?? char)
    .join('')
    .replace(/\D/g, '')
}

/**
 * Shows one a × b problem at a time with a digits-only input.
 * A correct answer moves straight to the next problem, without Enter;
 * Enter clears the input. The input stays focused at all times.
 * `onCorrect` is called after each correct answer, e.g. to count them.
 */
export function PracticeLoop({ onCorrect }: { onCorrect?: () => void }) {
  const [problem, setProblem] = useState(() => generateProblem())
  const [value, setValue] = useState('')

  /** Keeps at most MAX_DIGITS digits, or moves on when they're the answer. */
  function applyInput(text: string) {
    const digits = toDigits(text).slice(0, MAX_DIGITS)
    if (checkAnswer(problem, digits) === 'correct') {
      setProblem(generateProblem(problem))
      setValue('')
      onCorrect?.()
    } else {
      setValue(digits)
    }
  }

  function handleBeforeInput(event: InputEvent<HTMLInputElement>) {
    // Digits go in as the browser inserts them. Anything else is stopped
    // before it reaches the input, so the value never has to be rewritten
    // and the cursor stays where it is. A Czech number-row character goes
    // in as its digit instead.
    if (/^\d+$/.test(event.data)) return
    event.preventDefault()
    const digits = toDigits(event.data)
    if (digits === '') return
    const input = event.currentTarget
    const start = input.selectionStart ?? input.value.length
    const end = input.selectionEnd ?? input.value.length
    // maxLength only limits what the browser inserts itself, so check here.
    if (input.value.length - (end - start) + digits.length > MAX_DIGITS) return
    input.setRangeText(digits, start, end, 'end')
    applyInput(input.value)
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    // Also filters what gets past handleBeforeInput, such as some pastes.
    applyInput(event.target.value)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') setValue('')
  }

  function handleBlur(event: FocusEvent<HTMLInputElement>) {
    // Keeps the input focused even when the child clicks elsewhere on the
    // page. Refocusing on the next frame, not inside the blur event, lets
    // the browser finish moving focus first.
    const input = event.currentTarget
    requestAnimationFrame(() => input.focus())
  }

  const isWrong = checkAnswer(problem, value) === 'wrong'

  return (
    <div className="flex items-center gap-4">
      <p className="text-6xl font-semibold tabular-nums">
        {problem.a} × {problem.b} =
      </p>
      <Input
        autoFocus
        autoComplete="off"
        inputMode="numeric"
        maxLength={MAX_DIGITS}
        aria-label="Výsledek"
        value={value}
        onBeforeInput={handleBeforeInput}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        // A wrong answer turns the digits red; the border stays as it is.
        className={cn(
          'h-20 w-36 text-center text-6xl font-semibold tabular-nums md:text-6xl',
          isWrong && 'text-destructive',
        )}
      />
    </div>
  )
}
