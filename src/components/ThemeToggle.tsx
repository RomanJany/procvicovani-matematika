import { useEffect, useState, type MouseEvent } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  applyTheme,
  saveTheme,
  savedTheme,
  SYSTEM_DARK,
  systemTheme,
  THEME_STORAGE_KEY,
  type Theme,
} from '@/lib/theme'

/** Keeps focus on the answers, as the keypad does: the click still fires. */
function keepFocus(event: MouseEvent) {
  event.preventDefault()
}

/**
 * A button in the top-right corner that switches between the light and
 * the dark theme and remembers the choice. It shows the theme it
 * switches to: a moon in the light theme, a sun in the dark one. Until a
 * theme is chosen it follows the system's preference as it changes, and
 * a choice made in another tab is followed here too.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  )
  const next: Theme = theme === 'dark' ? 'light' : 'dark'

  useEffect(() => {
    function show(shown: Theme) {
      applyTheme(shown)
      setTheme(shown)
    }
    const system = window.matchMedia(SYSTEM_DARK)
    function handleSystemChange() {
      if (savedTheme() === null) show(systemTheme())
    }
    function handleStorage(event: StorageEvent) {
      if (event.key === THEME_STORAGE_KEY) show(savedTheme() ?? systemTheme())
    }
    system.addEventListener('change', handleSystemChange)
    window.addEventListener('storage', handleStorage)
    return () => {
      system.removeEventListener('change', handleSystemChange)
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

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
      // Scrolls with the page like the Menu button, so it never sits over
      // a long word problem on a phone.
      className="absolute top-4 right-4 z-10"
      onMouseDown={keepFocus}
      onClick={toggle}
    >
      {next === 'dark' ? <Moon /> : <Sun />}
    </Button>
  )
}
