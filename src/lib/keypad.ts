/** Where the child's choice to show or hide the on-screen keypad is kept between visits. */
export const KEYPAD_STORAGE_KEY = 'keypad'

/**
 * Any touch screen, even next to a mouse or touchpad. Until the child
 * chooses, the keypad shows on such devices, because there the answers
 * never open the device's own keyboard.
 */
export const TOUCH_SCREEN = '(any-pointer: coarse)'

/** The child's earlier choice: true shown, false hidden, null when they never chose. */
export function savedKeypad(): boolean | null {
  try {
    const saved = localStorage.getItem(KEYPAD_STORAGE_KEY)
    if (saved === 'shown') return true
    if (saved === 'hidden') return false
  } catch {
    // Storage can be blocked, e.g. in some private windows.
  }
  return null
}

/** Whether the keypad starts shown: the saved choice, else whether the device has a touch screen. */
export function initialKeypad(): boolean {
  return savedKeypad() ?? window.matchMedia(TOUCH_SCREEN).matches
}

/** Remembers the choice for the next visit, if the browser allows it. */
export function saveKeypad(shown: boolean): void {
  try {
    localStorage.setItem(KEYPAD_STORAGE_KEY, shown ? 'shown' : 'hidden')
  } catch {
    // Without storage the choice just lasts until the page is closed.
  }
}
