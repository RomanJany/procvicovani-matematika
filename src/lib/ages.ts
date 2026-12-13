import { TIMES, withUnit, YEARS } from '@/lib/czech'
import { noBreak } from '@/lib/formula'
import { pick, randomInt } from '@/lib/random'
import type { WordProblem, WordTemplate } from '@/lib/wordProblem'

/** A person in an age problem: the name, and the dative for "Kolik let je …?". */
type Person = { nom: string; dat: string }

/** Two siblings or friends, either of whom can be older. */
const PAIRS: Array<[Person, Person]> = [
  [{ nom: 'Petr', dat: 'Petrovi' }, { nom: 'Jana', dat: 'Janě' }],
  [{ nom: 'Tomáš', dat: 'Tomášovi' }, { nom: 'Eva', dat: 'Evě' }],
  [{ nom: 'Klára', dat: 'Kláře' }, { nom: 'Ondřej', dat: 'Ondřejovi' }],
  [{ nom: 'Lucie', dat: 'Lucii' }, { nom: 'Marek', dat: 'Markovi' }],
]

/** A parent or grandparent and a child, with the smallest realistic age gap and the oldest realistic age. */
type Family = { older: Person; younger: Person; minGap: number; maxOlder: number }

const FAMILIES: Family[] = [
  { older: { nom: 'Otec', dat: 'otci' }, younger: { nom: 'syn', dat: 'synovi' }, minGap: 20, maxOlder: 65 },
  { older: { nom: 'Maminka', dat: 'mamince' }, younger: { nom: 'dcera', dat: 'dceři' }, minGap: 20, maxOlder: 60 },
  { older: { nom: 'Dědeček', dat: 'dědečkovi' }, younger: { nom: 'vnuk', dat: 'vnukovi' }, minGap: 45, maxOlder: 90 },
  { older: { nom: 'Babička', dat: 'babičce' }, younger: { nom: 'vnučka', dat: 'vnučce' }, minGap: 45, maxOlder: 90 },
]

/** "Jana" → "Jana:", "syn" → "Syn:", the label of an age answer. */
function label(person: Person): string {
  return `${person.nom[0].toUpperCase()}${person.nom.slice(1)}:`
}

/** "Petr je o 3 roky starší než Jana. Dohromady je jim 27 let." Ages 5–15 and +1–10 years. */
function olderByProblem(): WordProblem {
  const [first, second] = pick(PAIRS)
  const [older, younger] = Math.random() < 0.5 ? [first, second] : [second, first]
  const young = randomInt(5, 15)
  const d = randomInt(1, 10)
  const s = 2 * young + d
  return {
    template: 'ages',
    variant: `${older.nom} a ${younger.nom}/olderBy`,
    text: `${older.nom} je o ${withUnit(d, YEARS)} starší než ${younger.nom}. Dohromady je jim ${withUnit(s, YEARS)}. Kolik let je ${younger.dat} a kolik ${older.dat}?`,
    fields: [
      { label: label(younger), unit: 'let', kind: 'whole' },
      { label: label(older), unit: 'let', kind: 'whole' },
    ],
    answers: [String(young), String(young + d)],
    params: { d, s },
    hints: [
      [`Řekněme, že ${younger.nom} má x\u00a0let.`],
      [`${older.nom} je o ${withUnit(d, YEARS)} starší, má tedy ${noBreak(`x + ${d}`)}\u00a0let.`],
      [`Dohromady je jim ${withUnit(s, YEARS)}: ${noBreak(`x + (x + ${d}) = ${s}`)}`],
    ],
  }
}

/**
 * "Otec je čtyřikrát starší než syn. Za 10 let bude jen dvakrát
 * starší." Worked backwards from the child's age (5–15) so that the
 * number of years n = (k − m)·child / (m − 1) is whole and the ages are
 * realistic for the family.
 */
function timesOlderProblem(): WordProblem {
  for (;;) {
    const family = pick(FAMILIES)
    const k = randomInt(3, 6)
    const m = randomInt(2, k - 1)
    const child = randomInt(5, 15)
    const older = k * child
    const n = ((k - m) * child) / (m - 1)
    if (!Number.isInteger(n) || n < 1 || n > 30) continue
    // Realistic now and in n years too.
    if (older - child < family.minGap || older + n > family.maxOlder) continue
    // "Otec" starts the story's sentences, but not the hints' sentences.
    const olderName = family.older.nom.toLowerCase()
    return {
      template: 'ages',
      variant: `${family.older.nom} a ${family.younger.nom}/timesOlder`,
      text: `${family.older.nom} je ${TIMES[k]} starší než ${family.younger.nom}. Za ${withUnit(n, YEARS)} bude jen ${TIMES[m]} starší. Kolik let je ${family.younger.dat} a kolik ${family.older.dat}?`,
      fields: [
        { label: label(family.younger), unit: 'let', kind: 'whole' },
        { label: label(family.older), unit: 'let', kind: 'whole' },
      ],
      answers: [String(child), String(older)],
      params: { k, m, n },
      hints: [
        [`Řekněme, že ${family.younger.nom} má x\u00a0let.`],
        [`${family.older.nom} je ${TIMES[k]} starší, má tedy ${k}x\u00a0let.`],
        [
          `Za ${withUnit(n, YEARS)} bude mít ${family.younger.nom} ${noBreak(`x + ${n}`)}\u00a0let a ${olderName} ${noBreak(`${k}x + ${n}`)}\u00a0let.`,
        ],
        [`Pak bude ${olderName} ${TIMES[m]} starší: ${noBreak(`${k}x + ${n} = ${m}(x + ${n})`)}`],
      ],
    }
  }
}

/**
 * Age problems, solved with an equation: how much older and the sum of
 * the ages, or how many times older now and in some years. Every age
 * asked for is at least 5, so "let" is the right unit after the answer.
 */
export const agesTemplate: WordTemplate = {
  name: 'ages',
  generate: () => (Math.random() < 0.5 ? olderByProblem() : timesOlderProblem()),
}
