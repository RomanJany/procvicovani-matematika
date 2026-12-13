import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { AnswerBox } from '@/components/AnswerBox'
import { Keypad } from '@/components/Keypad'
import { applyKey, keyFromKeyboard, type AnswerKey } from '@/lib/answer'
import type { Exercise } from '@/lib/exercise'
import { cn } from '@/lib/utils'

type ExerciseLoopProps<P> = {
  exercise: Exercise<P>
  /** Called after each problem whose answers are all correct. */
  onCorrect?: () => void
}

/**
 * Shows one problem of `exercise` at a time with its answers. Typing
 * goes through applyKey, from the physical keyboard or, on touch
 * devices, the on-screen keypad, into the active answer. An answer that
 * becomes correct hands over to the next open one; when all are correct
 * the next problem appears right away, without Enter. Enter clears the
 * active answer, Tab or a click picks another one. The answers are one
 * focusable box (not inputs, so a phone never opens its own keyboard)
 * that takes focus back whenever it loses it.
 */
export function ExerciseLoop<P>({ exercise, onCorrect }: ExerciseLoopProps<P>) {
  const [problem, setProblem] = useState(() => exercise.generate())
  const fields = exercise.fields(problem)
  const [inputs, setInputs] = useState<string[]>(() => fields.map(() => ''))
  const [active, setActive] = useState(0)
  const [focused, setFocused] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    boxRef.current?.focus()
  }, [])

  const statuses = exercise.check(problem, inputs)

  /** One key from the keyboard or the keypad, typed into the active answer. */
  function pressKey(key: AnswerKey) {
    const next = inputs.map((text, i) =>
      i === active ? applyKey(text, key, fields[i].kind) : text,
    )
    const nextStatuses = exercise.check(problem, next)
    if (nextStatuses.every((status) => status === 'correct')) {
      const nextProblem = exercise.generate(problem)
      setProblem(nextProblem)
      setInputs(exercise.fields(nextProblem).map(() => ''))
      setActive(0)
      onCorrect?.()
      return
    }
    setInputs(next)
    if (nextStatuses[active] === 'correct') {
      // Hand over to the next answer that isn't correct yet, wrapping round.
      const later = nextStatuses.findIndex((status, i) => i > active && status !== 'correct')
      setActive(later !== -1 ? later : nextStatuses.findIndex((status) => status !== 'correct'))
    }
  }

  function clearActive() {
    setInputs(inputs.map((text, i) => (i === active ? '' : text)))
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter') {
      clearActive()
      return
    }
    if (event.key === 'Tab' && fields.length > 1) {
      event.preventDefault()
      const step = event.shiftKey ? fields.length - 1 : 1
      setActive((active + step) % fields.length)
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
    // Keeps the answers focused even when the child clicks elsewhere on
    // the page. Refocusing on the next frame, not inside the blur event,
    // lets the browser finish moving focus first.
    setFocused(false)
    const box = event.currentTarget
    requestAnimationFrame(() => box.focus())
  }

  return (
    <div className="flex flex-col items-center gap-8">
      <div
        ref={boxRef}
        tabIndex={0}
        role="group"
        aria-label={`Odpověď: ${inputs.join(', ')}`}
        className={cn(
          'flex items-center gap-x-4 gap-y-8 outline-none',
          exercise.layout === 'inline' ? 'flex-wrap justify-center' : 'flex-col',
        )}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
      >
        {exercise.render(problem)}
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
          {fields.map((field, i) => (
            // A click picks this answer; focus stays on the outer box.
            <div key={i} className="flex items-center gap-3" onClick={() => setActive(i)}>
              {field.label !== undefined && (
                <span className="text-3xl font-semibold sm:text-4xl">{field.label}</span>
              )}
              <AnswerBox
                kind={field.kind}
                text={inputs[i]}
                wrong={statuses[i] === 'wrong'}
                focused={focused && i === active}
              />
              {field.unit !== undefined && <span className="text-2xl sm:text-3xl">{field.unit}</span>}
            </div>
          ))}
        </div>
      </div>
      {/* Whenever the device has a touch screen, even next to a mouse or
          touchpad, because the phone's own keyboard never opens. */}
      <div className="hidden any-pointer-coarse:block">
        <Keypad kind={fields[active].kind} onKey={pressKey} onEnter={clearActive} />
      </div>
    </div>
  )
}
