import type { MouseEvent, ReactNode } from 'react'
import { CornerDownLeft, Delete, Space } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { AnswerKey, AnswerKind } from '@/lib/answer'

/** One keypad button: what it shows, what it presses, and its spoken name. */
type KeypadKey = {
  label: ReactNode
  press: AnswerKey | 'Enter'
  ariaLabel?: string
}

/** The extra top row for fraction answers. */
const FRACTION_KEYS: KeypadKey[] = [
  { label: '−', press: '-' },
  { label: <Space className="size-7" />, press: ' ', ariaLabel: 'Mezera' },
  { label: '/', press: '/' },
]

/** Phone-style digits with 1 2 3 on top, then ⌫ 0 ↵. */
const BASE_KEYS: KeypadKey[] = [
  ...(['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const).map(
    (digit): KeypadKey => ({ label: digit, press: digit }),
  ),
  { label: <Delete className="size-7" />, press: 'Backspace', ariaLabel: 'Smazat' },
  { label: '0', press: '0' },
  { label: <CornerDownLeft className="size-7" />, press: 'Enter', ariaLabel: 'Vymazat odpověď' },
]

/**
 * Keeps focus on the answer input: without this, pressing a key would
 * move focus to the button. Preventing mousedown is what stops the
 * focus change; the click still fires.
 */
function keepFocus(event: MouseEvent) {
  event.preventDefault()
}

type KeypadProps = {
  kind: AnswerKind
  onKey: (key: AnswerKey) => void
  onEnter: () => void
}

/**
 * On-screen keypad for typing answers on phones and tablets. Digits,
 * ⌫ and ↵ always; with kind 'fraction' also a top row − ␣ /. Each key
 * calls onKey with the same AnswerKey a physical key would give, and ↵
 * calls onEnter.
 */
export function Keypad({ kind, onKey, onEnter }: KeypadProps) {
  const keys = kind === 'fraction' ? [...FRACTION_KEYS, ...BASE_KEYS] : BASE_KEYS

  function press(key: AnswerKey | 'Enter') {
    if (key === 'Enter') onEnter()
    else onKey(key)
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {keys.map(({ label, press: key, ariaLabel }) => (
        <Button
          key={key}
          type="button"
          variant="outline"
          aria-label={ariaLabel}
          className="size-16 touch-manipulation text-2xl"
          onMouseDown={keepFocus}
          onClick={() => press(key)}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}
