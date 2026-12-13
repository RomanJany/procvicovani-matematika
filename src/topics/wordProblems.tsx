import { MixedNumberHint } from '@/components/MixedNumberHint'
import { WordHints } from '@/components/WordHints'
import { checkEach } from '@/lib/answer'
import type { Exercise } from '@/lib/exercise'
import { agesTemplate } from '@/lib/ages'
import { countingTemplate } from '@/lib/counting'
import { jointWorkTemplate } from '@/lib/jointWork'
import { motionTemplate } from '@/lib/motion'
import { generateWordProblem, type WordProblem, type WordTemplate } from '@/lib/wordProblem'

/** Every word problem template the topic mixes, each equally likely. */
export const TEMPLATES: WordTemplate[] = [
  jointWorkTemplate,
  agesTemplate,
  motionTemplate,
  countingTemplate,
]

/**
 * Slovní úlohy: one word problem at a time, its Czech text and the
 * Nápověda above the answers it asks for, each labelled by meaning.
 */
export const wordProblems: Exercise<WordProblem> = {
  layout: 'stacked',
  generate: (previous) => generateWordProblem(TEMPLATES, previous),
  render: (problem) => (
    <div className="flex max-w-2xl flex-col items-center gap-4">
      <p className="text-left text-2xl leading-relaxed sm:text-3xl">{problem.text}</p>
      {/* Only when an answer can be a fraction. */}
      {problem.fields.some((field) => field.kind === 'fraction') && <MixedNumberHint />}
      {/* Keyed by the text, so the next problem starts with no hints shown. */}
      <WordHints key={problem.text} hints={problem.hints} />
    </div>
  ),
  fields: (problem) => problem.fields,
  check: (problem, inputs) => checkEach(problem.answers, inputs),
}
