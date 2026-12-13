import { formatMixed, makeFraction } from '@/lib/fraction'

/** A division problem: dividend : divisor. */
export type DivisionProblem = { dividend: number; divisor: number }

export const MIN_DIVISOR = 2
export const MAX_DIVISOR = 10
export const MAX_DIVIDEND = 100

/** Random integer from min to max, both inclusive. */
function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

/**
 * A random problem whose result is a whole number (42 : 6 = 7) or, about
 * half the time, a fraction (45 : 6 = 7 1/2). The divisor is from
 * MIN_DIVISOR to MAX_DIVISOR and the dividend from 1 to MAX_DIVIDEND.
 */
function randomDivision(): DivisionProblem {
  const divisor = randomInt(MIN_DIVISOR, MAX_DIVISOR)
  if (Math.random() < 0.5) {
    const quotient = randomInt(1, Math.floor(MAX_DIVIDEND / divisor))
    return { dividend: quotient * divisor, divisor }
  }
  let dividend: number
  do {
    dividend = randomInt(1, MAX_DIVIDEND)
  } while (dividend % divisor === 0)
  return { dividend, divisor }
}

/**
 * Random dividend : divisor, a mix of whole and fraction results, that
 * never repeats `previous`.
 */
export function generateDivision(previous?: DivisionProblem): DivisionProblem {
  let problem: DivisionProblem
  do {
    problem = randomDivision()
  } while (
    previous !== undefined &&
    problem.dividend === previous.dividend &&
    problem.divisor === previous.divisor
  )
  return problem
}

/** The one correct spelling of the result, e.g. "7", "7 1/2" or "1/3". */
export function divisionAnswer(problem: DivisionProblem): string {
  return formatMixed(makeFraction(problem.dividend, problem.divisor))
}
