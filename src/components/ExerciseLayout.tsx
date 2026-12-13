import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { VariantPicker, type Choices } from '@/components/VariantPicker'

/**
 * Frame for an exercise screen: the tab title, a "Menu" button in the
 * top-left corner, always visible, and the exercise centered on the page.
 * An exercise with variants also gets a row of buttons above it to switch
 * between them.
 */
export function ExerciseLayout({
  title,
  choices,
  children,
}: {
  title: string
  /** The exercise and its variants, when it has any. */
  choices?: Choices
  children: ReactNode
}) {
  return (
    <main className="relative flex min-h-svh items-center justify-center">
      <title>{title}</title>
      <Button
        variant="outline"
        size="lg"
        nativeButton={false}
        render={<Link to="/" />}
        className="absolute top-4 left-4"
      >
        Menu
      </Button>
      {choices === undefined ? (
        children
      ) : (
        <div className="flex flex-col items-center gap-6">
          {/* Below the corner buttons, also when the page is taller than the
              screen and starts at the top (a phone, upright or sideways). */}
          <VariantPicker choices={choices} className="mt-16" />
          {children}
        </div>
      )}
    </main>
  )
}
