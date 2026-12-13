import { capitalize, formatAmount, HOURS, withUnit } from '@/lib/czech'
import { noBreak } from '@/lib/formula'
import { formatMixed, makeFraction, type Fraction } from '@/lib/fraction'
import { pick, randomInt } from '@/lib/random'
import type { WordProblem, WordTemplate } from '@/lib/wordProblem'

/** Two movers heading towards each other from two places. */
type TowardsContext = {
  name: string
  /** The opening sentence, e.g. "Z Prahy a z Brna vyjedou současně proti sobě dva vlaky." */
  start: string
  /** What the two are called in the questions, e.g. "vlaky", "první vlak". */
  both: string
  first: string
  /** "jede" or "jde", for "První vlak jede rychlostí …". */
  goes: string
  /** "ujede" or "ujde", for "Kolik kilometrů ujede …?". */
  covers: string
  /** The longest distance between the two places that is realistic. */
  maxDistance: number
  /** Speeds as multiples of `step` from min to max, distances whole. */
  minSpeed: number
  maxSpeed: number
  step: number
}

const TOWARDS: TowardsContext[] = [
  {
    name: 'vlaky',
    start: 'Ze dvou měst vyjedou současně proti sobě dva vlaky.',
    both: 'vlaky',
    first: 'první vlak',
    goes: 'jede',
    covers: 'ujede',
    maxDistance: 400,
    minSpeed: 50,
    maxSpeed: 120,
    step: 10,
  },
  {
    name: 'cyklisté',
    start: 'Ze dvou vesnic vyjedou současně proti sobě dva cyklisté.',
    both: 'cyklisté',
    first: 'první cyklista',
    goes: 'jede',
    covers: 'ujede',
    maxDistance: 120,
    minSpeed: 12,
    maxSpeed: 24,
    step: 2,
  },
  {
    name: 'chodci',
    start: 'Ze dvou chat vyjdou současně proti sobě dva kamarádi.',
    both: 'kamarádi',
    first: 'první kamarád',
    goes: 'jde',
    covers: 'ujde',
    maxDistance: 30,
    minSpeed: 3,
    maxSpeed: 6,
    step: 1,
  },
]

/** A slower mover setting off first and a faster one following from the same place. */
type CatchUpContext = {
  name: string
  /** "Cyklista vyjede z města rychlostí 18 km/h." */
  leaves(v1: number): string
  /** "Za 2 hodiny za ním ze stejného místa vyjede auto rychlostí 54 km/h." */
  follows(z: string, v2: number): string
  /** "Za kolik hodin od svého výjezdu auto cyklistu dohoní?" */
  askTime: string
  /** "Kolik kilometrů od města auto cyklistu dohoní?" */
  askDistance: string
  /** The two in the hints, slower first: "chodec", "cyklista". */
  names: [slow: string, fast: string]
  /** "jde" or "jede", and "ujde" or "ujede", for the slower one; the faster one always "jede", "ujede". */
  slowGoes: string
  slowCovers: string
  /** "oba", or "obě" when both are neuter (the two cars). */
  both: string
  slow: [number, number]
  fast: [number, number]
}

const CATCH_UP: CatchUpContext[] = [
  {
    name: 'chodec a cyklista',
    leaves: (v1) => `Chodec vyjde z vesnice rychlostí ${v1}\u00a0km/h.`,
    follows: (z, v2) => `Za ${z} za ním ze stejného místa vyjede cyklista rychlostí ${v2}\u00a0km/h.`,
    askTime: 'Za kolik hodin od svého výjezdu cyklista chodce dohoní?',
    askDistance: 'Kolik kilometrů od vesnice cyklista chodce dohoní?',
    names: ['chodec', 'cyklista'],
    slowGoes: 'jde',
    slowCovers: 'ujde',
    both: 'oba',
    slow: [3, 6],
    fast: [12, 24],
  },
  {
    name: 'cyklista a auto',
    leaves: (v1) => `Cyklista vyjede z města rychlostí ${v1}\u00a0km/h.`,
    follows: (z, v2) => `Za ${z} za ním ze stejného místa vyjede auto rychlostí ${v2}\u00a0km/h.`,
    askTime: 'Za kolik hodin od svého výjezdu auto cyklistu dohoní?',
    askDistance: 'Kolik kilometrů od města auto cyklistu dohoní?',
    names: ['cyklista', 'auto'],
    slowGoes: 'jede',
    slowCovers: 'ujede',
    both: 'oba',
    slow: [12, 25],
    fast: [40, 90],
  },
  {
    name: 'nákladní a osobní auto',
    leaves: (v1) => `Nákladní auto vyjede ze skladu rychlostí ${v1}\u00a0km/h.`,
    follows: (z, v2) => `Za ${z} za ním ze stejného místa vyjede osobní auto rychlostí ${v2}\u00a0km/h.`,
    askTime: 'Za kolik hodin od svého výjezdu osobní auto nákladní auto dohoní?',
    askDistance: 'Kolik kilometrů od skladu osobní auto nákladní auto dohoní?',
    names: ['nákladní auto', 'osobní auto'],
    slowGoes: 'jede',
    slowCovers: 'ujede',
    both: 'obě',
    slow: [50, 70],
    fast: [80, 120],
  },
]

/** A random multiple of `step` from min to max. */
function randomSpeed(min: number, max: number, step: number): number {
  return step * randomInt(Math.ceil(min / step), Math.floor(max / step))
}

/** A meeting time from 1/2 to 5 hours with a denominator up to 6. */
function randomHours(): Fraction {
  const den = pick([1, 1, 2, 2, 3, 4, 5, 6])
  return makeFraction(randomInt(Math.ceil(den / 2), 5 * den), den)
}

/**
 * Towards each other: d km apart at v1 and v2 km/h, they meet after
 * d / (v1 + v2) hours. Worked backwards from the time, so the distance
 * (and, when asked, the first one's distance) is whole.
 */
function towardsProblem(): WordProblem {
  for (;;) {
    const context = pick(TOWARDS)
    const v1 = randomSpeed(context.minSpeed, context.maxSpeed, context.step)
    const v2 = randomSpeed(context.minSpeed, context.maxSpeed, context.step)
    // Different speeds, so the distance question isn't just half the way.
    if (v2 === v1) continue
    const t = randomHours()
    const askDistance = Math.random() < 0.4
    const d = ((v1 + v2) * t.num) / t.den
    const d1 = (v1 * t.num) / t.den
    if (!Number.isInteger(d) || d > context.maxDistance) continue
    if (askDistance && !Number.isInteger(d1)) continue
    const setup = `${context.start} Jsou od sebe ${formatAmount(d)}\u00a0km. ${capitalize(context.first)} ${context.goes} rychlostí ${v1}\u00a0km/h, druhý ${v2}\u00a0km/h.`
    return {
      template: 'motion',
      variant: `${context.name}/${askDistance ? 'towardsDistance' : 'towardsTime'}`,
      text: askDistance
        ? `${setup} Kolik kilometrů ${context.covers} do setkání ${context.first}?`
        : `${setup} Za kolik hodin se ${context.both} potkají?`,
      fields: askDistance
        ? [{ label: 'Počet km:', kind: 'whole' }]
        : [{ label: 'Počet hodin:', kind: 'fraction' }],
      answers: [askDistance ? String(d1) : formatMixed(t)],
      params: { d, v1, v2 },
      hints: [
        [`Řekněme, že se ${context.both} potkají za x\u00a0hodin.`],
        [`${capitalize(context.first)} za x\u00a0hodin ${context.covers} ${v1}x\u00a0km, druhý ${v2}x\u00a0km.`],
        [`Dohromady je to celých ${formatAmount(d)}\u00a0km: ${noBreak(`${v1}x + ${v2}x = ${formatAmount(d)}`)}`],
        // The distance comes from the time, so the last step is to work it out.
        ...(askDistance ? [[`Až vypočítáš x, ${context.first} ${context.covers} ${v1}x\u00a0km.`]] : []),
      ],
    }
  }
}

/**
 * Catching up: the slower one leaves z hours earlier at v1 km/h, the
 * faster follows at v2 km/h and catches up after v1·z / (v2 − v1) hours,
 * kept when that time is from 1/2 to 6 hours with a denominator of 2–6
 * or 10.
 */
function catchUpProblem(): WordProblem {
  for (;;) {
    const context = pick(CATCH_UP)
    const v1 = randomInt(context.slow[0], context.slow[1])
    const v2 = randomInt(context.fast[0], context.fast[1])
    const z = randomInt(1, 3)
    const t = makeFraction(v1 * z, v2 - v1)
    const askDistance = Math.random() < 0.4
    const distance = (v2 * t.num) / t.den
    // Between half an hour and 6 hours, in halves, thirds … sixths or tenths.
    if (![1, 2, 3, 4, 5, 6, 10].includes(t.den) || 2 * t.num < t.den || t.num > 6 * t.den) continue
    if (askDistance && !Number.isInteger(distance)) continue
    const setup = `${context.leaves(v1)} ${context.follows(withUnit(z, HOURS), v2)}`
    const [slow, fast] = context.names
    return {
      template: 'motion',
      variant: `${context.name}/${askDistance ? 'catchUpDistance' : 'catchUpTime'}`,
      text: `${setup} ${askDistance ? context.askDistance : context.askTime}`,
      fields: askDistance
        ? [{ label: 'Počet km:', kind: 'whole' }]
        : [{ label: 'Počet hodin:', kind: 'fraction' }],
      answers: [askDistance ? String(distance) : formatMixed(t)],
      params: { v1, v2, z },
      hints: [
        [`Řekněme, že ${fast} jede až do dohonění x\u00a0hodin.`],
        [`${capitalize(slow)} ${context.slowGoes} o ${withUnit(z, HOURS)} déle, tedy ${noBreak(`x + ${z}`)}\u00a0hodin.`],
        [`${capitalize(fast)} ujede ${v2}x\u00a0km, ${slow} ${context.slowCovers} ${noBreak(`${v1}(x + ${z})`)}\u00a0km.`],
        [`V místě dohonění mají ${context.both} za sebou stejnou vzdálenost: ${noBreak(`${v2}x = ${v1}(x + ${z})`)}`],
        ...(askDistance ? [[`Až vypočítáš x, ${fast} ujede ${v2}x\u00a0km.`]] : []),
      ],
    }
  }
}

/**
 * Motion problems, solved with an equation: two moving towards each
 * other, or one catching up with another, asking for the time in hours
 * or the distance in kilometres.
 */
export const motionTemplate: WordTemplate = {
  name: 'motion',
  generate: () => (Math.random() < 0.5 ? towardsProblem() : catchUpProblem()),
}
