import { useState } from 'react'
import { ExerciseLoop } from '@/components/ExerciseLoop'
import type { Exercise } from '@/lib/exercise'

/**
 * Practice without a timer: one problem after another for as long as
 * the child likes, with a count of the problems solved so far.
 */
export function FreePractice<P>({ exercise }: { exercise: Exercise<P> }) {
  const [solved, setSolved] = useState(0)

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-2xl text-muted-foreground tabular-nums">Vyřešeno: {solved}</p>
      <ExerciseLoop exercise={exercise} onCorrect={() => setSolved((count) => count + 1)} />
    </div>
  )
}
