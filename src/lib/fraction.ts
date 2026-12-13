/**
 * An exact fraction: always reduced, with den > 0 and the sign carried
 * by num. Zero is { num: 0, den: 1 }. Answers are computed with this
 * type, never with floats, so 1/3 stays exactly 1/3.
 */
export type Fraction = { num: number; den: number }

/** Greatest common divisor of two integers, always >= 0. */
export function gcd(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    const rest = x % y
    x = y
    y = rest
  }
  return x
}

/**
 * The fraction num/den in its reduced form, with the sign moved to the
 * numerator: makeFraction(4, -6) → { num: -2, den: 3 },
 * makeFraction(6, 3) → { num: 2, den: 1 }. Throws unless both parts are
 * whole numbers, and on a zero denominator.
 */
export function makeFraction(num: number, den: number): Fraction {
  if (!Number.isInteger(num) || !Number.isInteger(den)) {
    throw new Error(`Fraction parts must be whole numbers, got ${num}/${den}`)
  }
  if (den === 0) throw new Error('Fraction denominator must not be 0')
  if (num === 0) return { num: 0, den: 1 }
  const sign = den < 0 ? -1 : 1
  const divisor = gcd(num, den)
  return { num: (sign * num) / divisor, den: (sign * den) / divisor }
}

/**
 * The one correct spelling of f as a reduced mixed number, which typed
 * answers are compared against: 5/3 → "1 2/3", -5/3 → "-1 2/3",
 * 2/3 → "2/3", 6/1 → "6", 0 → "0". The minus is the ASCII hyphen "-",
 * the character a physical keyboard types. Expects f from makeFraction,
 * so the fraction part is already reduced.
 */
export function formatMixed(f: Fraction): string {
  const sign = f.num < 0 ? '-' : ''
  const whole = Math.floor(Math.abs(f.num) / f.den)
  const rest = Math.abs(f.num) % f.den
  if (rest === 0) return `${sign}${whole}`
  if (whole === 0) return `${sign}${rest}/${f.den}`
  return `${sign}${whole} ${rest}/${f.den}`
}
