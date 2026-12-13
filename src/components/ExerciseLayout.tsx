import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { VariantPicker, type Choice } from '@/components/VariantPicker'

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
  choices?: Choice[]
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
          {/* On a phone the page starts at the top, so the row goes below the corner buttons. */}
          <VariantPicker choices={choices} className="mt-16 sm:mt-0" />
          {children}
        </div>
      )}
    </main>
  )
}
