import type { ComponentType } from 'react'
import { PracticeLoop } from '@/components/PracticeLoop'

/** One exercise the app offers: its address, its name and its screen. */
export type ExerciseRoute = {
  /** Route path, e.g. `/nasobilka`. */
  path: string
  /** Shown on the menu button and as the tab title. */
  title: string
  /** The exercise itself; ExerciseLayout puts the Menu button around it. */
  Component: ComponentType
}

/**
 * Every exercise, in the order the menu shows them. Both the menu and
 * the routes in App are built from this list.
 */
export const exercises: ExerciseRoute[] = [
  { path: '/nasobilka', title: 'Malá násobilka', Component: PracticeLoop },
]
