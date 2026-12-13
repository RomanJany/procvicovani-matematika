import type { ComponentType } from 'react'
import { DivisionLoop } from '@/components/DivisionLoop'
import { PracticeLoop } from '@/components/PracticeLoop'

/** One exercise the app offers: its address, its name and its problems. */
export type ExerciseRoute = {
  /** Route path, e.g. `/nasobilka`. */
  path: string
  /** Shown on the menu button and as the tab title. */
  title: string
  /** Shows the problems one by one; App wraps it in a TimedRound. */
  Loop: ComponentType<{ onCorrect: () => void }>
}

/**
 * Every exercise, in the order the menu shows them. Both the menu and
 * the routes in App are built from this list.
 */
export const exercises: ExerciseRoute[] = [
  { path: '/nasobilka', title: 'Malá násobilka', Loop: PracticeLoop },
  { path: '/deleni', title: 'Dělení', Loop: DivisionLoop },
]
