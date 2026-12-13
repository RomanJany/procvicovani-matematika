/** A multiplication problem: a × b. */
export type MultiplicationProblem = { a: number; b: number }

export const MIN_FACTOR = 2
export const MAX_FACTOR = 10

/** Random integer from MIN_FACTOR to MAX_FACTOR, both inclusive. */
function randomFactor(): number {
  return MIN_FACTOR + Math.floor(Math.random() * (MAX_FACTOR - MIN_FACTOR + 1))
}

/** True when q is p, or p with its factors swapped (3 × 4 and 4 × 3). */
function isSameProblem(p: MultiplicationProblem, q: MultiplicationProblem): boolean {
  return (p.a === q.a && p.b === q.b) || (p.a === q.b && p.b === q.a)
}

/**
 * Random a × b with both factors from MIN_FACTOR to MAX_FACTOR.
 * Never repeats `previous`, in either order: after 3 × 4, neither
 * 3 × 4 nor 4 × 3 can come next.
 */
export function generateMultiplication(previous?: MultiplicationProblem): MultiplicationProblem {
  let problem: MultiplicationProblem
  do {
    problem = { a: randomFactor(), b: randomFactor() }
  } while (previous !== undefined && isSameProblem(problem, previous))
  return problem
}
