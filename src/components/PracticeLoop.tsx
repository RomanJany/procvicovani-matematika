import { useState, type FocusEvent, type KeyboardEvent, type SyntheticEvent } from 'react'
import { Keypad } from '@/components/Keypad'
import { Input } from '@/components/ui/input'
import { applyKey, keyFromKeyboard, type AnswerKey } from '@/lib/answer'
import { checkAnswer, generateProblem } from '@/lib/problem'
import { cn } from '@/lib/utils'

/**
 * Shows one a × b problem at a time with an answer input. Typing goes
 * through applyKey, from the physical keyboard or, on touch devices, the
 * on-screen keypad, so digits only ever go in at the end.
 * A correct answer moves straight to the next problem, without Enter;
 * Enter clears the input. The input stays focused at all times.
 * `onCorrect` is called after each correct answer, e.g. to count them.
 */
export function PracticeLoop({ onCorrect }: { onCorrect?: () => void }) {
  const [problem, setProblem] = useState(() => generateProblem())
  const [value, setValue] = useState('')

  /** One key from the keyboard or the keypad; moves on when it completes the answer. */
  function pressKey(key: AnswerKey) {
    const next = applyKey(value, key, 'whole')
    if (checkAnswer(problem, next) === 'correct') {
      setProblem(generateProblem(problem))
      setValue('')
      onCorrect?.()
    } else {
      setValue(next)
    }
  }

  function clear() {
    setValue('')
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      clear()
      return
    }
    // Leave shortcuts such as Ctrl+R to the browser.
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const key = keyFromKeyboard(event.key, event.code)
    if (key === null) return
    // The answer only changes through applyKey, so the browser mustn't
    // type the key into the input itself.
    event.preventDefault()
    pressKey(key)
  }

  function ignoreNativeChange() {
    // Every edit goes through pressKey. Any other change to the input,
    // such as a letter, a paste or a phone's own keyboard, is dropped:
    // without a state update, React puts the input's value back.
  }

  function keepCaretAtEnd(event: SyntheticEvent<HTMLInputElement>) {
    // Keys only ever edit the end of the answer, so the caret and any
    // selection (such as after Ctrl+A) are moved back to the end instead
    // of suggesting otherwise.
    const input = event.currentTarget
    const end = input.value.length
    if (input.selectionStart !== end || input.selectionEnd !== end) {
      input.setSelectionRange(end, end)
    }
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
    <div className="flex flex-col items-center gap-8">
      <div className="flex items-center gap-4">
        <p className="text-6xl font-semibold tabular-nums">
          {problem.a} × {problem.b} =
        </p>
        <Input
          autoFocus
          autoComplete="off"
          // The on-screen keypad replaces the phone's own keyboard.
          inputMode="none"
          aria-label="Výsledek"
          value={value}
          onChange={ignoreNativeChange}
          onKeyDown={handleKeyDown}
          onSelect={keepCaretAtEnd}
          onBlur={handleBlur}
          // A wrong answer turns the digits red; the border stays as it is.
          className={cn(
            'h-20 w-36 text-center text-6xl font-semibold tabular-nums md:text-6xl',
            isWrong && 'text-destructive',
          )}
        />
      </div>
      {/* Whenever the device has a touch screen, even next to a mouse or
          touchpad, because the phone's own keyboard never opens. */}
      <div className="hidden any-pointer-coarse:block">
        <Keypad kind="whole" onKey={pressKey} onEnter={clear} />
      </div>
    </div>
  )
}
