/**
 * A piece of a formula as shown on screen: plain text, or a fraction
 * drawn with a fraction bar, such as { num: 'x', den: '3' }.
 */
export type MathPart = string | { num: string; den: string }

/**
 * Keeps a formula on one line: every space becomes a non-breaking space,
 * so "x + (x + 4) = 18" never wraps in the middle on a phone.
 */
export function noBreak(formula: string): string {
  return formula.replaceAll(' ', '\u00a0')
}

/** The minus sign shown in formulas (U+2212), wider than a hyphen. */
export const MINUS = '−'

/** A whole number as shown in formulas: -5 → "−5". */
export function formatNumber(n: number): string {
  return n < 0 ? `${MINUS}${Math.abs(n)}` : String(n)
}

/**
 * A sum of terms and a constant, written the way a textbook would:
 * terms with a zero coefficient are left out, 1x is "x", −1x is "−x",
 * and a negative term after the first is "− 5", never "+ −5". So
 * [[5, 'x']] with −3 → "5x − 3", [[-1, 'x'], [2, 'y']] → "−x + 2y",
 * and nothing at all → "0".
 */
export function formatLinear(terms: Array<[coefficient: number, variable: string]>, constant = 0): string {
  const pieces: Array<{ negative: boolean; body: string }> = []
  for (const [coefficient, variable] of terms) {
    if (coefficient === 0) continue
    const size = Math.abs(coefficient)
    pieces.push({ negative: coefficient < 0, body: size === 1 ? variable : `${size}${variable}` })
  }
  if (constant !== 0 || pieces.length === 0) {
    pieces.push({ negative: constant < 0, body: String(Math.abs(constant)) })
  }
  return pieces
    .map((piece, i) => {
      if (i === 0) return (piece.negative ? MINUS : '') + piece.body
      return (piece.negative ? ` ${MINUS} ` : ' + ') + piece.body
    })
    .join('')
}
