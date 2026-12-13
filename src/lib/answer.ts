/** How the typed text relates to a problem's answer. */
export type AnswerStatus = 'incomplete' | 'correct' | 'wrong'

/**
 * Compares the typed text with the answer's one correct spelling. The
 * input is 'wrong' as soon as it can no longer become that spelling:
 * for "1 2/3", "", "1", "1 " and "1 2/" are 'incomplete', "1 2/3" is
 * 'correct', and "5", "1 4" or "1 2/30" are 'wrong'.
 */
export function checkTyped(expected: string, input: string): AnswerStatus {
  if (input === expected) return 'correct'
  if (expected.startsWith(input)) return 'incomplete'
  return 'wrong'
}

/** checkTyped for each answer field: expected[i] against inputs[i]. */
export function checkEach(expected: string[], inputs: string[]): AnswerStatus[] {
  return expected.map((spelling, i) => checkTyped(spelling, inputs[i] ?? ''))
}

/** What a typed answer may hold: whole numbers only, or fractions too. */
export type AnswerKind = 'whole' | 'fraction'

type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'

/** A key that edits a typed answer, from the keyboard or the keypad. */
export type AnswerKey = Digit | '-' | ' ' | '/' | 'Backspace'

/** Most digits in one part of an answer: whole part, numerator or denominator. */
const MAX_PART_DIGITS = 3

function isDigit(key: string): key is Digit {
  return key.length === 1 && key >= '0' && key <= '9'
}

/** How many digits text ends with, i.e. the length of the part being typed. */
function trailingDigits(text: string): number {
  return text.length - text.search(/\d*$/)
}

/**
 * The typed answer after one key press, or the same text when the key
 * isn't allowed there. The answer is only ever edited at its end.
 * A digit goes in while the current part has fewer than
 * MAX_PART_DIGITS. With kind 'fraction' also: '-' only on an empty
 * text, a space once right after the whole part's digits and before
 * any '/', and '/' once right after digits. So "-1 2/3" and "3/7" can
 * be typed, but "1  2", "1/2/3" or "/3" can't. Backspace removes the
 * last character.
 */
export function applyKey(text: string, key: AnswerKey, kind: AnswerKind): string {
  if (key === 'Backspace') return text.slice(0, -1)
  if (isDigit(key)) {
    return trailingDigits(text) < MAX_PART_DIGITS ? text + key : text
  }
  if (kind === 'whole') return text
  const afterDigit = trailingDigits(text) > 0
  switch (key) {
    case '-':
      return text === '' ? '-' : text
    case ' ':
      return afterDigit && !text.includes(' ') && !text.includes('/') ? text + ' ' : text
    case '/':
      return afterDigit && !text.includes('/') ? text + '/' : text
  }
}

/**
 * The AnswerKey for a physical key press, from its KeyboardEvent key
 * and code, or null for any other key. The number row counts by its
 * code (Digit1…Digit0), so it types digits whatever it prints: the
 * Czech row's +ěščřžýáíé, with or without Shift or Caps Lock. So the
 * numpad's '+' (code NumpadAdd) isn't taken for a 1. Also '-' and '−'
 * → '-', and ' ', '/' and 'Backspace' as they are; 'Enter', 'a' or
 * 'Shift' → null. Enter is left to the caller, which clears the answer.
 */
export function keyFromKeyboard(eventKey: string, code: string): AnswerKey | null {
  if (isDigit(eventKey)) return eventKey
  const numberRow = /^Digit(\d)$/.exec(code)?.[1]
  if (numberRow !== undefined && isDigit(numberRow)) return numberRow
  switch (eventKey) {
    case '-':
    case '−':
      return '-'
    case ' ':
    case '/':
    case 'Backspace':
      return eventKey
    default:
      return null
  }
}

/** Which part of a fraction answer the next digit goes into. */
export type AnswerPart = 'whole' | 'num' | 'den'

/** A typed fraction answer split into the parts its boxes show. */
export type TypedParts = {
  negative: boolean
  whole: string
  num: string
  den: string
  active: AnswerPart
}

/**
 * Splits typed text into the parts shown in the fraction boxes: digits
 * go into the whole part until a space moves on to the numerator, and
 * '/' moves on to the denominator. Typed without a whole part, "3/7"
 * puts the 3 in the numerator: "-1 2/3" → negative, whole "1", num "2",
 * den "3"; "3/7" → whole "", num "3", den "7"; "1 " → active 'num'.
 */
export function splitTyped(text: string): TypedParts {
  const negative = text.startsWith('-')
  const rest = negative ? text.slice(1) : text
  const space = rest.indexOf(' ')
  const whole = space === -1 ? (rest.includes('/') ? '' : rest) : rest.slice(0, space)
  const fraction = space === -1 ? (rest.includes('/') ? rest : '') : rest.slice(space + 1)
  const slash = fraction.indexOf('/')
  const num = slash === -1 ? fraction : fraction.slice(0, slash)
  const den = slash === -1 ? '' : fraction.slice(slash + 1)
  const active: AnswerPart = slash !== -1 ? 'den' : space !== -1 ? 'num' : 'whole'
  return { negative, whole, num, den, active }
}
