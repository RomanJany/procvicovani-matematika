import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

/**
 * Frame for an exercise screen: the tab title, a "Menu" button in the
 * top-left corner, always visible, and the exercise centered on the page.
 */
export function ExerciseLayout({
  title,
  children,
}: {
  title: string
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
      {children}
    </main>
  )
}
