import type { ReactNode } from 'react'
import type { AnswerKind, AnswerStatus } from '@/lib/answer'

/** One answer the child types for a problem. */
export type AnswerField = {
  /** Shown before the answer, e.g. "x =" or "Jana:"; none for a lone answer. */
  label?: string
  /** Shown after the answer, e.g. "let". */
  unit?: string
  kind: AnswerKind
}

/**
 * A topic the app can practise, as data: Exercise loop shows any of
 * them the same way. P is the topic's problem type.
 */
export type Exercise<P> = {
  /** 'inline': the answers follow the problem on one line, as in 3 × 4 = …;
   *  'stacked': the problem above, its answers below. */
  layout: 'inline' | 'stacked'
  /** A new problem, never the same as `previous`. */
  generate(previous?: P): P
  /** How the problem is shown. */
  render(problem: P): ReactNode
  /** The answers the problem asks for, in order. */
  fields(problem: P): AnswerField[]
  /** The status of each typed answer, in the order of `fields`. */
  check(problem: P, inputs: string[]): AnswerStatus[]
}
