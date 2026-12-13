import { Navigate, Route, Routes } from 'react-router'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { Menu } from '@/components/Menu'
import { TimedRound } from '@/components/TimedRound'
import { exercises } from '@/exercises'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Menu />} />
      {exercises.map(({ path, title, Loop }) => (
        <Route
          key={path}
          path={path}
          element={
            // The key gives every exercise its own round: react-router doesn't
            // put the Route's key on what it renders, so without it a running
            // round would carry over when the address switches straight to
            // another exercise.
            <ExerciseLayout key={path} title={title}>
              <TimedRound Loop={Loop} />
            </ExerciseLayout>
          }
        />
      ))}
      {/* Any unknown path goes back to the menu. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
