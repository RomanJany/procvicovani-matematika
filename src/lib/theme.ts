/** The colour theme: light or dark. */
export type Theme = 'light' | 'dark'

/** Where the chosen theme is kept between visits; index.html reads it too. */
export const THEME_STORAGE_KEY = 'theme'

/** The query for the system's preference. */
export const SYSTEM_DARK = '(prefers-color-scheme: dark)'

/** The theme the child chose earlier, or null when they never chose one. */
export function savedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage can be blocked, e.g. in some private windows.
  }
  return null
}

/** The system's preferred theme. */
export function systemTheme(): Theme {
  return window.matchMedia(SYSTEM_DARK).matches ? 'dark' : 'light'
}

/**
 * The saved theme, or the system's preference when nothing was saved
 * yet. The inline script in index.html follows the same rule before the
 * app loads.
 */
export function initialTheme(): Theme {
  return savedTheme() ?? systemTheme()
}

/**
 * Shows the page in `theme`: the shadcn theme's colours switch with the
 * `dark` class on <html>, and color-scheme makes the browser's own parts
 * (scrollbars) match. Transitions are off while the colours change, so
 * buttons switch at once with the background instead of fading.
 */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  root.classList.add('theme-switching')
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  // Reading a computed style makes the browser apply the new colours now,
  // while transitions are still off; then they can come back.
  void window.getComputedStyle(document.body).backgroundColor
  setTimeout(() => root.classList.remove('theme-switching'), 1)
}

/** Remembers `theme` for the next visit, if the browser allows it. */
export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Without storage the choice just lasts until the page is closed.
  }
}
