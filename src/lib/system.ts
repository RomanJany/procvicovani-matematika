import { randomSolution, wholeTimes } from '@/lib/equation'
import type { Fraction } from '@/lib/fraction'
import { formatLinear, formatNumber } from '@/lib/formula'
import { randomNonZero } from '@/lib/random'

/** Two linear equations in x and y as shown on screen, with their one solution. */
export type LinearSystem = { rows: [string, string]; x: Fraction; y: Fraction }

/** One row a·x + b·y = c, written like "2x − 3y = 7". */
function formatRow(a: number, b: number, c: number): string {
  return `${formatLinear([
    [a, 'x'],
    [b, 'y'],
  ])} = ${formatNumber(c)}`
}

/**
 * A coefficient for the variable whose value is f: 1 to 5 in size for a
 * whole f, otherwise a multiple of f's denominator (up to 3 times for a
 * denominator up to 3, else up to 2 times), so the right-hand side stays
 * whole and the two rows don't always share the same coefficient.
 */
function systemCoefficient(f: Fraction): number {
  if (f.den === 1) return randomNonZero(5)
  return f.den * randomNonZero(f.den <= 3 ? 3 : 2)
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
    a1 = systemCoefficient(x)
    a2 = systemCoefficient(x)
    b1 = systemCoefficient(y)
    b2 = systemCoefficient(y)
  } while (a1 * b2 - a2 * b1 === 0)
  const c1 = wholeTimes(a1, x) + wholeTimes(b1, y)
  const c2 = wholeTimes(a2, x) + wholeTimes(b2, y)
  return { rows: [formatRow(a1, b1, c1), formatRow(a2, b2, c2)], x, y }
}

/** The same two rows, in either order. */
function sameRows(s: LinearSystem, t: LinearSystem): boolean {
  const [a, b] = s.rows
  const [c, d] = t.rows
  return (a === c && b === d) || (a === d && b === c)
}

/**
 * A random system of two linear equations with exactly one solution,
 * generated backwards: x and y first (the same mix of whole numbers and
 * fractions as for equations), then coefficients with a1·b2 − a2·b1 ≠ 0
 * that are multiples of x's and y's denominators, then the right-hand
 * sides, so every number shown is whole. Never the same as `previous`,
 * also not with its rows swapped.
 */
export function generateSystem(previous?: LinearSystem): LinearSystem {
  let system: LinearSystem
  do {
    system = randomSystem()
  } while (previous !== undefined && sameRows(system, previous))
  return system
}
