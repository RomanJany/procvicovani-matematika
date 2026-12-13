import type { Exercise } from '@/lib/exercise'
import { division } from '@/topics/division'
import { multiplication } from '@/topics/multiplication'

/** One exercise the app offers: its address, its name and its topic. */
export type ExerciseRoute = {
  /** Route path, e.g. `/nasobilka`. */
  path: string
  /** Shown on the menu button and as the tab title. */
  title: string
  /** The topic's problems, answers and check. */
  exercise: Exercise<unknown>
  /** A timed round of 10 problems, or practice without a timer. */
  timed: boolean
}

/**
 * Every exercise, in the order the menu shows them. Both the menu and
 * the routes in App are built from this list.
 */
export const exercises: ExerciseRoute[] = [
  { path: '/nasobilka', title: 'Malá násobilka', exercise: multiplication, timed: true },
  { path: '/deleni', title: 'Dělení', exercise: division, timed: true },
]
