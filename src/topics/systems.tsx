import { MathText } from '@/components/MathText'
import { checkEach } from '@/lib/answer'
import type { Exercise } from '@/lib/exercise'
import { formatMixed } from '@/lib/fraction'
import { generateSystem, type LinearSystem } from '@/lib/system'

/**
 * Soustavy rovnic: two linear equations in x and y, joined by a brace,
 * answered as x and y in the fraction boxes; the next system comes once
 * both are right.
 */
export const systems: Exercise<LinearSystem> = {
  layout: 'stacked',
  generate: generateSystem,
  render: (system) => (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        <span className="text-7xl leading-none font-light sm:text-8xl" aria-hidden="true">
          {'{'}
        </span>
        <div className="flex flex-col items-start gap-2">
          <MathText parts={[system.rows[0]]} className="justify-start text-left" />
          <MathText parts={[system.rows[1]]} className="justify-start text-left" />
        </div>
      </div>
      {/* Only the reduced mixed number counts, so say so up front. */}
      <p className="text-base text-muted-foreground">Zlomek piš jako smíšené číslo v základním tvaru, např. 3 1/2.</p>
    </div>
  ),
  fields: () => [
    { label: 'x =', kind: 'fraction' },
    { label: 'y =', kind: 'fraction' },
  ],
  check: (system, inputs) => checkEach([formatMixed(system.x), formatMixed(system.y)], inputs),
}
