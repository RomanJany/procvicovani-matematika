/** The colour theme: light or dark. */
export type Theme = 'light' | 'dark'

/** Where the chosen theme is kept between visits. */
const STORAGE_KEY = 'theme'

/** The saved theme, or the system's preference when nothing was saved yet. */
export function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage can be blocked, e.g. in some private windows; use the system's preference.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * Shows the page in `theme`: the shadcn theme's colours switch with the
 * `dark` class on <html>, and color-scheme makes the browser's own parts
 * (scrollbars) match.
 */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
}

/** Remembers `theme` for the next visit, if the browser allows it. */
export function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Without storage the choice just lasts until the page is closed.
  }
}
