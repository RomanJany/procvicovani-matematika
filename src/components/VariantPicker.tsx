import type { MouseEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** One button of the picker: where it leads, what it says, and whether it's the screen shown. */
export type Choice = { path: string; label: string; current: boolean }

/** The buttons, and what the row is called for screen readers, e.g. "Typ úloh". */
export type Choices = { name: string; list: Choice[] }

/**
 * Keeps focus on the answers while the button is pressed, as the keypad
 * does; the click still fires, and the new screen focuses its own answers.
 */
function keepFocus(event: MouseEvent) {
  event.preventDefault()
}

/**
 * A row of buttons that switch between an exercise and its variants,
 * e.g. "Vše · Společná práce · Věk · Pohyb · Počty", with the current
 * one highlighted. Each leads to its own address.
 */
export function VariantPicker({ choices, className }: { choices: Choices; className?: string }) {
  return (
    <nav aria-label={choices.name} className={cn('flex flex-wrap justify-center gap-2', className)}>
      {choices.list.map((choice) => (
        <Button
          key={choice.path}
          nativeButton={false}
          render={<Link to={choice.path} />}
          variant={choice.current ? 'default' : 'outline'}
          aria-current={choice.current ? 'page' : undefined}
          className="h-9 touch-manipulation px-3 text-base"
          onMouseDown={keepFocus}
        >
          {choice.label}
        </Button>
      ))}
    </nav>
  )
}
