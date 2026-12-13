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
            <ExerciseLayout title={title}>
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
