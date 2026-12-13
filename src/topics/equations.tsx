import { MathText } from '@/components/MathText'
import { checkEach } from '@/lib/answer'
import { generateEquation, type Equation } from '@/lib/equation'
import type { Exercise } from '@/lib/exercise'
import { formatMixed } from '@/lib/fraction'

/**
 * Rovnice: one linear equation at a time, answered as x in the fraction
 * boxes (a whole number or a reduced mixed number, negative too).
 */
export const equations: Exercise<Equation> = {
  layout: 'stacked',
  generate: generateEquation,
  render: (equation) => <MathText parts={equation.parts} />,
  fields: () => [{ label: 'x =', kind: 'fraction' }],
  check: (equation, inputs) => checkEach([formatMixed(equation.solution)], inputs),
}
