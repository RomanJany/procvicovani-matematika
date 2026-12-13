import type { Exercise } from '@/lib/exercise'
import { division } from '@/topics/division'
import { equations } from '@/topics/equations'
import { multiplication } from '@/topics/multiplication'
import { systems } from '@/topics/systems'
import { wordProblems } from '@/topics/wordProblems'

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
 * One entry of the list, checked against its own topic's problem type P,
 * so a topic whose generate and render don't match can't be listed.
 */
function route<P>(entry: {
  path: string
  title: string
  exercise: Exercise<P>
  timed: boolean
}): ExerciseRoute {
  return entry as ExerciseRoute
}

/**
 * Every exercise, in the order the menu shows them. Both the menu and
 * the routes in App are built from this list.
 */
export const exercises: ExerciseRoute[] = [
  route({ path: '/nasobilka', title: 'Malá násobilka', exercise: multiplication, timed: true }),
  route({ path: '/deleni', title: 'Dělení', exercise: division, timed: true }),
  route({ path: '/rovnice', title: 'Rovnice', exercise: equations, timed: false }),
  route({ path: '/soustavy', title: 'Soustavy rovnic', exercise: systems, timed: false }),
  route({ path: '/slovni-ulohy', title: 'Slovní úlohy', exercise: wordProblems, timed: false }),
]
