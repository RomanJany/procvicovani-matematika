import type { AnswerField } from '@/lib/exercise'
import type { MathPart } from '@/lib/formula'

/** One word problem as shown: its text, the answers it asks for and their spellings. */
export type WordProblem = {
  /** The template it came from, e.g. "joint-work". */
  template: string
  /** Which story and question of the template, e.g. "mistr a učeň/together". */
  variant: string
  /** The Czech text: the story and the question. */
  text: string
  /** The answers, labelled by meaning, e.g. "Počet dní:" or "Jana:". */
  fields: AnswerField[]
  /** The one correct spelling of each answer, in the order of `fields`. */
  answers: string[]
  /** The numbers the problem was built from, e.g. { a: 6, b: 12, z: 3 }. */
  params: Record<string, number>
  /**
   * The Nápověda hints, shown one more per press: who x (and y) is, the
   * facts of the story written as maths, then the equation or system.
   * Each hint is one line of text and fractions. They never give the result.
   */
  hints: MathPart[][]
}

/**
 * A kind of word problem: the maths kept apart from the texts, so one
 * template can tell the same calculation in several stories.
 */
export type WordTemplate = { name: string; generate(): WordProblem }

/** The same problem: same template, same story text. */
function sameProblem(p: WordProblem, q: WordProblem): boolean {
  return p.template === q.template && p.text === q.text
}

/**
 * A random problem from one of `templates`, each equally likely, never
 * the same as `previous`.
 */
export function generateWordProblem(templates: WordTemplate[], previous?: WordProblem): WordProblem {
  let problem: WordProblem
  do {
    problem = templates[Math.floor(Math.random() * templates.length)].generate()
  } while (previous !== undefined && sameProblem(problem, previous))
  return problem
}
