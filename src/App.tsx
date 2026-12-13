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
        {exercises.flatMap(({ path, title, exercise, timed, variants }) => {
          // The exercise itself, then each of its variants at its own address.
          const screens = [
            { path, title, exercise, label: variants?.all ?? title },
            ...(variants?.list ?? []).map((variant) => ({
              path: variant.path,
              title: `${title}: ${variant.label}`,
              exercise: variant.exercise,
              label: variant.label,
            })),
          ]
          return screens.map((screen) => (
            <Route
              key={screen.path}
              path={screen.path}
              element={
                // The key gives every exercise its own round: react-router doesn't
                // put the Route's key on what it renders, so without it a running
                // round would carry over when the address switches straight to
                // another exercise.
                <ExerciseLayout
                  key={screen.path}
                  title={screen.title}
                  // With variants, every screen of the exercise offers all of them.
                  choices={
                    variants && {
                      name: variants.name,
                      list: screens.map(({ path: to, label }) => ({ path: to, label, current: to === screen.path })),
                    }
                  }
                >
                  {timed ? <TimedRound exercise={screen.exercise} /> : <FreePractice exercise={screen.exercise} />}
                </ExerciseLayout>
              }
            />
          ))
        })}
        {/* Any unknown path goes back to the menu. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default App
