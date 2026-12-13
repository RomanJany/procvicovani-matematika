/** How the typed text relates to a problem's answer. */
export type AnswerStatus = 'incomplete' | 'correct' | 'wrong'

/**
 * Compares the typed text with the answer's one correct spelling. The
 * input is 'wrong' as soon as it can no longer become that spelling:
 * for "1 2/3", "", "1", "1 " and "1 2/" are 'incomplete', "1 2/3" is
 * 'correct', and "5", "1 4" or "1 2/30" are 'wrong'.
 */
export function checkTyped(expected: string, input: string): AnswerStatus {
  if (input === expected) return 'correct'
  if (expected.startsWith(input)) return 'incomplete'
  return 'wrong'
}
