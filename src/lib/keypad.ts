/** Where the child's choice to show or hide the on-screen keypad is kept between visits. */
export const KEYPAD_STORAGE_KEY = 'keypad'

/**
 * Any touch screen, even next to a mouse or touchpad. Until the child
 * chooses, the keypad shows on such devices, because there the answers
 * never open the device's own keyboard.
 */
export const TOUCH_SCREEN = '(any-pointer: coarse)'

/**
 * A choice the browser wouldn't store (storage blocked, e.g. in some
 * private windows), kept for the rest of the page visit instead.
 */
let unsaved: boolean | null = null

/** The child's earlier choice: true shown, false hidden, null when they never chose. */
export function savedKeypad(): boolean | null {
  try {
    const saved = localStorage.getItem(KEYPAD_STORAGE_KEY)
    if (saved === 'shown') return true
    if (saved === 'hidden') return false
  } catch {
    // Storage can be blocked; the choice of this visit is used then.
  }
  return unsaved
}

/** Whether the keypad starts shown: the saved choice, else whether the device has a touch screen. */
export function initialKeypad(): boolean {
  return savedKeypad() ?? window.matchMedia(TOUCH_SCREEN).matches
}

/**
 * Remembers the choice for later visits, or, when the browser won't
 * store it, until the page is closed.
 */
export function saveKeypad(shown: boolean): void {
  try {
    localStorage.setItem(KEYPAD_STORAGE_KEY, shown ? 'shown' : 'hidden')
    unsaved = null
  } catch {
    unsaved = shown
  }
}
