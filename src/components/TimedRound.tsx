import { useRef, useState } from 'react'
import { ExerciseLoop } from '@/components/ExerciseLoop'
import { Button } from '@/components/ui/button'
import type { Exercise } from '@/lib/exercise'
import { formatSeconds, ROUND_LENGTH } from '@/lib/round'

/** ready: before Start; running: solving; finished: showing the time. */
type Phase = 'ready' | 'running' | 'finished'

/**
 * A timed round of `exercise`, shown by Exercise loop: Start
 * begins the round and the clock, after ROUND_LENGTH correct answers the
 * results show the time, and "Zkusit znovu" starts a new round.
 */
export function TimedRound<P>({ exercise }: { exercise: Exercise<P> }) {
  const [phase, setPhase] = useState<Phase>('ready')
  const [solved, setSolved] = useState(0)
  const [elapsedMs, setElapsedMs] = useState(0)
  const startedAt = useRef(0)
  // The count the round logic uses. A ref, not the `solved` state, so two
  // calls before React re-renders still both count; `solved` is for display.
  const solvedCount = useRef(0)

  function start() {
    startedAt.current = performance.now()
    solvedCount.current = 0
    setSolved(0)
    setPhase('running')
  }

  function handleCorrect() {
    solvedCount.current += 1
    const next = solvedCount.current
    setSolved(next)
    if (next === ROUND_LENGTH) {
      setElapsedMs(performance.now() - startedAt.current)
      setPhase('finished')
    }
  }

  if (phase === 'ready') {
    return (
      <Button autoFocus onClick={start} className="h-16 px-10 text-2xl">
        Start
      </Button>
    )
  }

  if (phase === 'finished') {
    return (
      <div className="flex flex-col items-center gap-6">
        <p className="text-5xl font-semibold">Hotovo!</p>
        <p className="text-3xl tabular-nums">Čas: {formatSeconds(elapsedMs)}</p>
        {/* Not focused on purpose: an Enter pressed out of habit right after
            the last answer would otherwise skip the results. */}
        <Button onClick={start} className="h-16 px-10 text-2xl">
          Zkusit znovu
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6">
      {/* The problem being solved now, counting from 1. */}
      <p className="text-2xl text-muted-foreground tabular-nums">
        {solved + 1} / {ROUND_LENGTH}
      </p>
      <ExerciseLoop exercise={exercise} onCorrect={handleCorrect} />
    </div>
  )
}
