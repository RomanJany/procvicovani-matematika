/**
 * An exact fraction: always reduced, with den > 0 and the sign carried
 * by num. Zero is { num: 0, den: 1 }. Answers are computed with this
 * type, never with floats, so 1/3 stays exactly 1/3.
 */
export type Fraction = { num: number; den: number }

/** Greatest common divisor of two integers, always >= 0. */
function gcd(a: number, b: number): number {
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
 * makeFraction(6, 3) → { num: 2, den: 1 }. Expects whole numbers and
 * throws on a zero denominator.
 */
export function makeFraction(num: number, den: number): Fraction {
  if (den === 0) throw new Error('Fraction denominator must not be 0')
  if (num === 0) return { num: 0, den: 1 }
  const sign = den < 0 ? -1 : 1
  const divisor = gcd(num, den)
  return { num: (sign * num) / divisor, den: (sign * den) / divisor }
}
