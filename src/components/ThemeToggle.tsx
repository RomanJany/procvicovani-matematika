import { useState, type MouseEvent } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { applyTheme, saveTheme, type Theme } from '@/lib/theme'

/** Keeps focus on the answers, as the keypad does: the click still fires. */
function keepFocus(event: MouseEvent) {
  event.preventDefault()
}

/**
 * A button in the top-right corner that switches between the light and
 * the dark theme and remembers the choice. It shows the theme it
 * switches to: a moon in the light theme, a sun in the dark one.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )
  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  function toggle() {
    applyTheme(next)
    saveTheme(next)
    setTheme(next)
  }

  return (
    <Button
      variant="outline"
      size="icon-lg"
      aria-label={next === 'dark' ? 'Přepnout na tmavý režim' : 'Přepnout na světlý režim'}
      className="fixed top-4 right-4 z-10"
      onMouseDown={keepFocus}
      onClick={toggle}
    >
      {next === 'dark' ? <Moon /> : <Sun />}
    </Button>
  )
}
