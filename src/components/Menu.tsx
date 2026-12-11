import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

/** The exercises the menu offers, in the order they're shown. */
const exercises = [{ path: '/nasobilka', title: 'Malá násobilka' }]

/** Start screen: a heading and one big button per exercise. */
export function Menu() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8">
      <title>Procvičování matematiky</title>
      <h1 className="text-4xl font-semibold">Procvičování matematiky</h1>
      <nav className="flex flex-col gap-4">
        {exercises.map((exercise) => (
          <Button
            key={exercise.path}
            nativeButton={false}
            render={<Link to={exercise.path} />}
            className="h-16 px-8 text-2xl"
          >
            {exercise.title}
          </Button>
        ))}
      </nav>
    </main>
  )
}
