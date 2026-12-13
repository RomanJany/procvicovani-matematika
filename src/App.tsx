import { Navigate, Route, Routes } from 'react-router'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { FreePractice } from '@/components/FreePractice'
import { Menu } from '@/components/Menu'
import { ThemeToggle } from '@/components/ThemeToggle'
import { TimedRound } from '@/components/TimedRound'
import { exercises } from '@/exercises'

function App() {
  return (
    <>
      {/* On every screen, in the top-right corner. */}
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<Menu />} />
        {exercises.map(({ path, title, exercise, timed }) => (
          <Route
            key={path}
            path={path}
            element={
              // The key gives every exercise its own round: react-router doesn't
              // put the Route's key on what it renders, so without it a running
              // round would carry over when the address switches straight to
              // another exercise.
              <ExerciseLayout key={path} title={title}>
                {timed ? <TimedRound exercise={exercise} /> : <FreePractice exercise={exercise} />}
              </ExerciseLayout>
            }
          />
        ))}
        {/* Any unknown path goes back to the menu. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
