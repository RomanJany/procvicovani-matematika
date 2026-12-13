import { coefficientFor, randomSolution, wholeTimes } from '@/lib/equation'
import type { Fraction } from '@/lib/fraction'
import { formatLinear, formatNumber } from '@/lib/formula'

/** Two linear equations in x and y as shown on screen, with their one solution. */
export type LinearSystem = { rows: [string, string]; x: Fraction; y: Fraction }

/** One row a·x + b·y = c, written like "2x − 3y = 7". */
function formatRow(a: number, b: number, c: number): string {
  return `${formatLinear([
    [a, 'x'],
    [b, 'y'],
  ])} = ${formatNumber(c)}`
}

/** One random system, before the no-repeat check. */
function randomSystem(): LinearSystem {
  const x = randomSolution()
  const y = randomSolution()
  let a1: number
  let b1: number
  let a2: number
  let b2: number
  do {
    // Multiples of x's and y's denominators, so every right-hand side is whole.
    a1 = coefficientFor(x, 1, 5)
    a2 = coefficientFor(x, 1, 5)
    b1 = coefficientFor(y, 1, 5)
    b2 = coefficientFor(y, 1, 5)
  } while (a1 * b2 - a2 * b1 === 0)
  const c1 = wholeTimes(a1, x) + wholeTimes(b1, y)
  const c2 = wholeTimes(a2, x) + wholeTimes(b2, y)
  return { rows: [formatRow(a1, b1, c1), formatRow(a2, b2, c2)], x, y }
}

/**
 * A random system of two linear equations with exactly one solution,
 * generated backwards: x and y first (the same mix of whole numbers and
 * fractions as for equations), then coefficients with a1·b2 − a2·b1 ≠ 0
 * that are multiples of x's and y's denominators, then the right-hand
 * sides, so every number shown is whole. Never the same as `previous`.
 */
export function generateSystem(previous?: LinearSystem): LinearSystem {
  let system: LinearSystem
  do {
    system = randomSystem()
  } while (
    previous !== undefined &&
    system.rows[0] === previous.rows[0] &&
    system.rows[1] === previous.rows[1]
  )
  return system
}
