import { Navigate, Route, Routes } from 'react-router'
import { ExerciseLayout } from '@/components/ExerciseLayout'
import { Menu } from '@/components/Menu'
import { PracticeLoop } from '@/components/PracticeLoop'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Menu />} />
      <Route
        path="/nasobilka"
        element={
          <ExerciseLayout>
            <PracticeLoop />
          </ExerciseLayout>
        }
      />
      {/* Any unknown path goes back to the menu. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
