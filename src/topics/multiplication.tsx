import { checkEach } from '@/lib/answer'
import type { Exercise } from '@/lib/exercise'
import { generateMultiplication, type MultiplicationProblem } from '@/lib/multiplication'

/** Malá násobilka: a × b with both factors from 2 to 10, a whole answer. */
export const multiplication: Exercise<MultiplicationProblem> = {
  layout: 'inline',
  generate: generateMultiplication,
  render: (problem) => (
    <p className="text-5xl font-semibold tabular-nums sm:text-6xl">
      {problem.a} × {problem.b} =
    </p>
  ),
  fields: () => [{ kind: 'whole' }],
  check: (problem, inputs) => checkEach([String(problem.a * problem.b)], inputs),
}
