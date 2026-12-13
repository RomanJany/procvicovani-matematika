import { checkEach } from '@/lib/answer'
import { divisionAnswer, generateDivision, type DivisionProblem } from '@/lib/division'
import type { Exercise } from '@/lib/exercise'

/**
 * Dělení: dividend 1–100 : divisor 2–10, answered as a whole number or
 * a reduced mixed number in the fraction boxes.
 */
export const division: Exercise<DivisionProblem> = {
  layout: 'inline',
  generate: generateDivision,
  render: (problem) => (
    <p className="text-5xl font-semibold tabular-nums sm:text-6xl">
      {problem.dividend} : {problem.divisor} =
    </p>
  ),
  fields: () => [{ kind: 'fraction' }],
  check: (problem, inputs) => checkEach([divisionAnswer(problem)], inputs),
}
