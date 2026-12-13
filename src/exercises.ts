import type { Exercise } from '@/lib/exercise'
import { division } from '@/topics/division'
import { equations } from '@/topics/equations'
import { multiplication } from '@/topics/multiplication'
import { systems } from '@/topics/systems'
import { WORD_PROBLEM_TYPES, wordProblems } from '@/topics/wordProblems'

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
  /** Narrower versions offered on the exercise's screen, e.g. one type of word problem. */
  variants?: ExerciseVariants
}

/** An exercise's variants and how its screen names them. */
export type ExerciseVariants = {
  /** What the row of buttons is called for screen readers, e.g. "Typ úloh". */
  name: string
  /** The button for the whole exercise, e.g. "Vše". */
  all: string
  list: ExerciseVariant[]
}

/** A narrower version of an exercise, with its own address, timed like the exercise. */
export type ExerciseVariant = {
  /** Route path, e.g. `/slovni-ulohy/vek`. */
  path: string
  /** Shown on its button on the exercise's screen, e.g. "Věk". */
  label: string
  /** The narrower topic. */
  exercise: Exercise<unknown>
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
  variants?: { name: string; all: string; list: Array<{ path: string; label: string; exercise: Exercise<P> }> }
}): ExerciseRoute {
  return entry as ExerciseRoute
}

/**
 * Every exercise, in the order the menu shows them. Both the menu and
 * the routes in App are built from this list; the menu leaves the
 * variants out, they are chosen on the exercise's own screen.
 */
export const exercises: ExerciseRoute[] = [
  route({ path: '/nasobilka', title: 'Malá násobilka', exercise: multiplication, timed: true }),
  route({ path: '/deleni', title: 'Dělení', exercise: division, timed: true }),
  route({ path: '/rovnice', title: 'Rovnice', exercise: equations, timed: false }),
  route({ path: '/soustavy', title: 'Soustavy rovnic', exercise: systems, timed: false }),
  route({
    path: '/slovni-ulohy',
    title: 'Slovní úlohy',
    exercise: wordProblems,
    timed: false,
    variants: {
      name: 'Typ úloh',
      all: 'Vše',
      list: WORD_PROBLEM_TYPES.map(({ slug, label, exercise }) => ({ path: `/slovni-ulohy/${slug}`, label, exercise })),
    },
  }),
]
