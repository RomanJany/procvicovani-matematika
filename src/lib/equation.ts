import { gcd, makeFraction, type Fraction } from '@/lib/fraction'
import { formatLinear, formatNumber, MINUS, type MathPart } from '@/lib/formula'
import { pick, randomInt, randomNonZero } from '@/lib/random'

/** A linear equation in x as shown on screen, with its one solution. */
export type Equation = { parts: MathPart[]; solution: Fraction }

/**
 * A random solution: about 60 % whole numbers from −10 to 10, the rest
 * fractions with a denominator from 2 to 10, between −5 and 5.
 */
export function randomSolution(): Fraction {
  if (Math.random() < 0.6) return makeFraction(randomInt(-10, 10), 1)
  const den = randomInt(2, 10)
  let num: number
  do {
    num = randomInt(-5 * den, 5 * den)
  } while (num % den === 0)
  return makeFraction(num, den)
}

/** m · x for a coefficient m that is a multiple of x's denominator, so the result is whole. */
export function wholeTimes(m: number, x: Fraction): number {
  return (m / x.den) * x.num
}

/**
 * A non-zero multiple of x's denominator, so m · x is whole: for a whole
 * x from `minWhole` to `maxWhole` in size, otherwise den · k with k at
 * most 12 / den in size (at least 1).
 */
export function coefficientFor(x: Fraction, minWhole: number, maxWhole: number): number {
  if (x.den === 1) {
    const size = randomInt(minWhole, maxWhole)
    return Math.random() < 0.5 ? -size : size
  }
  return x.den * randomNonZero(Math.max(1, Math.floor(12 / x.den)))
}

/** " + 5" or " − 5": a constant added after a term. */
function plusConstant(b: number): string {
  return b < 0 ? ` ${MINUS} ${Math.abs(b)}` : ` + ${b}`
}

/** x + b = c (whole x only) or ax = c. */
function simpleEquation(x: Fraction): Equation {
  if (x.den === 1 && Math.random() < 0.5) {
    const b = randomNonZero(15)
    return { parts: [`${formatLinear([[1, 'x']], b)} = ${formatNumber(x.num + b)}`], solution: x }
  }
  const a = coefficientFor(x, 2, 9)
  return { parts: [`${formatLinear([[a, 'x']])} = ${formatNumber(wholeTimes(a, x))}`], solution: x }
}

/** ax + b = c. */
function linearEquation(x: Fraction): Equation {
  const a = coefficientFor(x, 2, 9)
  const b = randomNonZero(15)
  const c = wholeTimes(a, x) + b
  return { parts: [`${formatLinear([[a, 'x']], b)} = ${formatNumber(c)}`], solution: x }
}

/** ax + b = cx + d, with a − c a multiple of x's denominator. */
function bothSidesEquation(x: Fraction): Equation {
  const m = coefficientFor(x, 1, 6)
  let c: number
  do {
    c = randomNonZero(6)
  } while (c + m === 0)
  const a = c + m
  const b = randomInt(-15, 15)
  const d = wholeTimes(m, x) + b
  return {
    parts: [`${formatLinear([[a, 'x']], b)} = ${formatLinear([[c, 'x']], d)}`],
    solution: x,
  }
}

/** a(x + b) = cx + d, or a(x + b) = d, with a − c a multiple of x's denominator. */
function bracketEquation(x: Fraction): Equation {
  let m: number
  let c: number
  do {
    m = coefficientFor(x, 1, 6)
    c = Math.random() < 0.4 ? 0 : randomNonZero(5)
  } while (Math.abs(c + m) < 2)
  const a = c + m
  const b = randomNonZero(9)
  const d = wholeTimes(m, x) + a * b
  return {
    parts: [`${formatNumber(a)}(${formatLinear([[1, 'x']], b)}) = ${formatLinear([[c, 'x']], d)}`],
    solution: x,
  }
}

/**
 * An equation with a fraction bar, every number shown whole:
 * x/a + b = c (a whole solution, a multiple of a, up to 10 in size),
 * kx/a = c (k and a without a common factor, so the fraction can't be
 * reduced; the solution ac/k can be a fraction) or (kx + b)/a = c, built
 * from a random solution like the other forms, with k a multiple of its
 * denominator.
 */
function fractionEquation(): Equation {
  const a = randomInt(2, 6)
  const variant = randomInt(1, 3)
  if (variant === 1) {
    const t = randomNonZero(Math.floor(10 / a))
    const b = randomNonZero(9)
    return {
      parts: [{ num: 'x', den: String(a) }, `${plusConstant(b)} = ${formatNumber(t + b)}`],
      solution: makeFraction(a * t, 1),
    }
  }
  if (variant === 2) {
    let k: number
    do {
      k = randomInt(2, 5)
    } while (gcd(k, a) !== 1)
    const c = randomNonZero(3)
    return {
      parts: [{ num: `${k}x`, den: String(a) }, ` = ${formatNumber(c)}`],
      solution: makeFraction(a * c, k),
    }
  }
  const x = randomSolution()
  const k = coefficientFor(x, 1, 3)
  const c = randomNonZero(6)
  const b = a * c - wholeTimes(k, x)
  return {
    parts: [{ num: formatLinear([[k, 'x']], b), den: String(a) }, ` = ${formatNumber(c)}`],
    solution: x,
  }
}

/** One random equation of any form, before the no-repeat check. */
function randomEquation(): Equation {
  const form = pick(['simple', 'linear', 'linear', 'both', 'both', 'brackets', 'fraction'] as const)
  if (form === 'fraction') return fractionEquation()
  const x = randomSolution()
  if (form === 'simple') return simpleEquation(x)
  if (form === 'linear') return linearEquation(x)
  if (form === 'both') return bothSidesEquation(x)
  return bracketEquation(x)
}

/** The same equation on screen. */
function sameParts(p: MathPart[], q: MathPart[]): boolean {
  return JSON.stringify(p) === JSON.stringify(q)
}

/**
 * A random linear equation from a mix of forms: ax + b = c (with the
 * simpler x + 3 = 7 and 3x = 12), x on both sides, brackets and
 * fractions in the equation. It is generated backwards from its
 * solution, a mix of positive and negative whole numbers and fractions
 * with a denominator up to 10, so every number shown is whole. Never
 * the same as `previous`.
 */
export function generateEquation(previous?: Equation): Equation {
  let equation: Equation
  do {
    equation = randomEquation()
  } while (previous !== undefined && sameParts(equation.parts, previous.parts))
  return equation
}
