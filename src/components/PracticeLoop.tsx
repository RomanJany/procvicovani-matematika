import {
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
} from 'react'
import { Input } from '@/components/ui/input'
import { checkAnswer, generateProblem } from '@/lib/problem'
import { cn } from '@/lib/utils'

/** The longest answer is 10 × 10 = 100. */
const MAX_DIGITS = 3

/**
 * Shows one a × b problem at a time with a digits-only input.
 * A correct answer moves straight to the next problem, without Enter;
 * Enter clears the input. The input stays focused at all times.
 */
export function PracticeLoop() {
  const [problem, setProblem] = useState(() => generateProblem())
  const [value, setValue] = useState('')

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    // Drops anything that isn't a digit, also when text is pasted.
    const digits = event.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS)
    if (checkAnswer(problem, digits) === 'correct') {
      setProblem(generateProblem(problem))
      setValue('')
    } else {
      setValue(digits)
    }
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
