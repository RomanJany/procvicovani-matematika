import { useEffect, useId, useReducer, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'
import { Keyboard, KeyboardOff } from 'lucide-react'
import { AnswerBox } from '@/components/AnswerBox'
import { Keypad } from '@/components/Keypad'
import { Button } from '@/components/ui/button'
import { applyKey, keyFromKeyboard, type AnswerKey, type AnswerStatus } from '@/lib/answer'
import type { Exercise } from '@/lib/exercise'
import { initialKeypad, saveKeypad, savedKeypad, TOUCH_SCREEN } from '@/lib/keypad'
import { cn } from '@/lib/utils'

/** The problem on screen, the typed text of each answer, and which one is typed into. */
type LoopState<P> = {
  problem: P
  inputs: string[]
  active: number
  /** Problems solved since the loop started; a change calls onCorrect. */
  solved: number
}

type LoopAction =
  | { type: 'key'; key: AnswerKey }
  | { type: 'clear' }
  | { type: 'select'; index: number }
  | { type: 'cycle'; step: 1 | -1 }

/** A fresh problem with empty answers, the first one active. */
function startProblem<P>(exercise: Exercise<P>, problem: P, solved: number): LoopState<P> {
  return { problem, inputs: exercise.fields(problem).map(() => ''), active: 0, solved }
}

/** The next answer after `from` in `step` direction that isn't correct, wrapping round, or -1. */
function nextOpen(statuses: AnswerStatus[], from: number, step: 1 | -1): number {
  const count = statuses.length
  for (let offset = 1; offset <= count; offset++) {
    const index = (from + step * offset + count * offset) % count
    if (statuses[index] !== 'correct') return index
  }
  return -1
}

/**
 * The loop's state after one action. Every change goes through here, so
 * two keys handled before React re-renders still both count.
 */
function reduce<P>(exercise: Exercise<P>, state: LoopState<P>, action: LoopAction): LoopState<P> {
  const fields = exercise.fields(state.problem)
  const statuses = exercise.check(state.problem, state.inputs)
  switch (action.type) {
    case 'key': {
      const inputs = state.inputs.map((text, i) =>
        i === state.active ? applyKey(text, action.key, fields[i].kind) : text,
      )
      const next = exercise.check(state.problem, inputs)
      if (next.every((status) => status === 'correct')) {
        return startProblem(exercise, exercise.generate(state.problem), state.solved + 1)
      }
      // An answer that just became correct hands over to the next open one.
      const active = next[state.active] === 'correct' ? nextOpen(next, state.active, 1) : state.active
      return { ...state, inputs, active }
    }
    case 'clear':
      return { ...state, inputs: state.inputs.map((text, i) => (i === state.active ? '' : text)) }
    case 'select':
      // A correct answer can't be picked, so it can't be broken by accident.
      return statuses[action.index] === 'correct' ? state : { ...state, active: action.index }
    case 'cycle': {
      const index = nextOpen(statuses, state.active, action.step)
      return index === -1 ? state : { ...state, active: index }
    }
  }
}

type ExerciseLoopProps<P> = {
  exercise: Exercise<P>
  /** Called after each problem whose answers are all correct. */
  onCorrect?: () => void
}

/**
 * Shows one problem of `exercise` at a time with its answers. Typing
 * goes through applyKey, from the physical keyboard or the on-screen
 * keypad, into the active answer. A button under the answers shows or
 * hides the keypad and remembers the choice; until the child chooses,
 * it shows only on devices with a touch screen. An answer that
 * becomes correct hands over to the next open one; when all are correct
 * the next problem appears right away, without Enter. Enter clears the
 * active answer, Tab or a click picks another open one. The answers are
 * one focusable box (not inputs, so a phone never opens its own
 * keyboard) that takes focus back whenever it loses it.
 */
export function ExerciseLoop<P>({ exercise, onCorrect }: ExerciseLoopProps<P>) {
  const [state, dispatch] = useReducer(
    (current: LoopState<P>, action: LoopAction) => reduce(exercise, current, action),
    exercise,
    (initial) => startProblem(initial, initial.generate(), 0),
  )
  const [focused, setFocused] = useState(false)
  const [keypadShown, setKeypadShown] = useState(initialKeypad)
  const boxRef = useRef<HTMLDivElement>(null)
  const problemId = useId()
  const keypadId = useId()
  // The latest onCorrect, so a parent passing a new function each render
  // doesn't make the effect below call it again for the same problem.
  const onCorrectRef = useRef(onCorrect)

  useEffect(() => {
    onCorrectRef.current = onCorrect
  })

  useEffect(() => {
    boxRef.current?.focus()
  }, [])

  useEffect(() => {
    // Until the child chooses, follow the device: a touch screen connected
    // during the exercise shows the keypad, as the old CSS rule did.
    const touch = window.matchMedia(TOUCH_SCREEN)
    function handleChange() {
      if (savedKeypad() === null) setKeypadShown(touch.matches)
    }
    touch.addEventListener('change', handleChange)
    return () => touch.removeEventListener('change', handleChange)
  }, [])

  useEffect(() => {
    if (state.solved > 0) onCorrectRef.current?.()
  }, [state.solved])

  const { problem, inputs, active } = state
  const fields = exercise.fields(problem)
  const statuses = exercise.check(problem, inputs)

  function pressKey(key: AnswerKey) {
    dispatch({ type: 'key', key })
  }

  function clearActive() {
    dispatch({ type: 'clear' })
  }

  function toggleKeypad() {
    const shown = !keypadShown
    setKeypadShown(shown)
    saveKeypad(shown)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter') {
      clearActive()
      return
    }
    if (event.key === 'Tab' && fields.length > 1) {
      event.preventDefault()
      dispatch({ type: 'cycle', step: event.shiftKey ? -1 : 1 })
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
    <div className="flex flex-col items-center gap-6">
      <div
        ref={boxRef}
        tabIndex={0}
        role="textbox"
        aria-label={`${fields[active].label ?? 'Výsledek'} ${inputs[active]}`}
        // A screen reader reads the problem too, such as a word problem's story.
        aria-describedby={problemId}
        className={cn(
          'flex items-center gap-x-4 gap-y-8 outline-none',
          exercise.layout === 'inline' ? 'flex-wrap justify-center' : 'flex-col',
        )}
        onKeyDown={handleKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={handleBlur}
      >
        <div id={problemId}>{exercise.render(problem)}</div>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
          {fields.map((field, i) => (
            // A click picks this answer; focus stays on the outer box. When
            // the label and the boxes don't fit on one line (a fraction
            // answer like "Počet dní:" on a phone), the boxes move below
            // the label, together with their unit.
            <div
              key={i}
              className="flex flex-wrap items-center justify-center gap-3"
              onClick={() => dispatch({ type: 'select', index: i })}
            >
              {field.label !== undefined && (
                <span className="text-3xl font-semibold whitespace-nowrap sm:text-4xl">{field.label}</span>
              )}
              <span className="flex items-center gap-3">
                <AnswerBox
                  kind={field.kind}
                  text={inputs[i]}
                  wrong={statuses[i] === 'wrong'}
                  focused={focused && i === active}
                />
                {field.unit !== undefined && <span className="text-2xl sm:text-3xl">{field.unit}</span>}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-9 touch-manipulation gap-2 px-3 text-base"
          aria-expanded={keypadShown}
          aria-controls={keypadId}
          // Keeps focus on the answers, as the keypad keys do; the click still fires.
          onMouseDown={(event) => event.preventDefault()}
          onClick={toggleKeypad}
        >
          {keypadShown ? <KeyboardOff className="size-5" /> : <Keyboard className="size-5" />}
          {keypadShown ? 'Skrýt klávesnici' : 'Zobrazit klávesnici'}
        </Button>
        <div id={keypadId}>
          {keypadShown && <Keypad kind={fields[active].kind} onKey={pressKey} onEnter={clearActive} />}
        </div>
      </div>
    </div>
  )
}
