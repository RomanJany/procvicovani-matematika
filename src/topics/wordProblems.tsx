import { MixedNumberHint } from '@/components/MixedNumberHint'
import { checkEach } from '@/lib/answer'
import type { Exercise } from '@/lib/exercise'
import { jointWorkTemplate } from '@/lib/jointWork'
import { generateWordProblem, type WordProblem, type WordTemplate } from '@/lib/wordProblem'

/** Every word problem template the topic mixes, each equally likely. */
export const TEMPLATES: WordTemplate[] = [jointWorkTemplate]

/**
 * Slovní úlohy: one word problem at a time, its Czech text above the
 * answers it asks for, each labelled by meaning.
 */
export const wordProblems: Exercise<WordProblem> = {
  layout: 'stacked',
  generate: (previous) => generateWordProblem(TEMPLATES, previous),
  render: (problem) => (
    <div className="flex max-w-2xl flex-col items-center gap-4">
      <p className="text-left text-2xl leading-relaxed sm:text-3xl">{problem.text}</p>
      <MixedNumberHint />
    </div>
  ),
  fields: (problem) => problem.fields,
  check: (problem, inputs) => checkEach(problem.answers, inputs),
}
