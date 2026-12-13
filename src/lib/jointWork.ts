import { capitalize, DAYS, HOURS, withUnit, type UnitForms } from '@/lib/czech'
import { formatMixed, makeFraction, type Fraction } from '@/lib/fraction'
import { MINUS, noBreak, type MathPart } from '@/lib/formula'
import { pick } from '@/lib/random'
import type { WordProblem, WordTemplate } from '@/lib/wordProblem'

/*
 * Joint work: A alone finishes the job in a days (or hours), B alone in
 * b. Working together they do 1/a + 1/b of it per day. The maths below
 * is kept apart from the stories; every answer is an exact Fraction.
 */

/** Both work from the start: days together, ab / (a + b). */
export function togetherTime(a: number, b: number): Fraction {
  return makeFraction(a * b, a + b)
}

/** A works alone z days first, then both: days together, (a − z)·b / (a + b). */
export function togetherAfterAlone(a: number, b: number, z: number): Fraction {
  return makeFraction((a - z) * b, a + b)
}

/** A works alone z days first, then both: total days, z + (a − z)·b / (a + b). */
export function totalAfterAlone(a: number, b: number, z: number): Fraction {
  return makeFraction(z * (a + b) + (a - z) * b, a + b)
}

/** Both work z days, then B leaves: days A works alone at the end, (ab − z(a + b)) / b. */
export function aloneAfterLeaving(a: number, b: number, z: number): Fraction {
  return makeFraction(a * b - z * (a + b), b)
}

/** Both work z days, then B leaves: total days, z + (ab − z(a + b)) / b. */
export function totalAfterLeaving(a: number, b: number, z: number): Fraction {
  return makeFraction(z * b + a * b - z * (a + b), b)
}

/** A alone takes a, both together t: B alone takes at / (a − t). */
export function aloneFromTogether(a: number, t: number): Fraction {
  return makeFraction(a * t, a - t)
}

/** The largest denominator an answer may have. */
const MAX_ANSWER_DEN = 10

/** The question a problem asks, which decides the parameters and the answer. */
type Question =
  | 'together'
  | 'firstAloneTogether'
  | 'firstAloneTotal'
  | 'leavesAlone'
  | 'leavesTotal'
  | 'otherAlone'

const QUESTIONS: Question[] = [
  'together',
  'firstAloneTogether',
  'firstAloneTotal',
  'leavesAlone',
  'leavesTotal',
  'otherAlone',
]

/** One set of numbers for a question, with its answer. */
type ParamSet = { params: Record<string, number>; answer: Fraction }

/** A story told with the joint-work maths: its texts and its number ranges. */
type JointContext = {
  name: string
  unit: UnitForms
  /** The unit in the genitive plural, for the answer label "Počet dní:". */
  unitLabel: string
  maxA: number
  maxB: number
  /** True when A is the faster one (mistr, babička…), so a < b. */
  aFaster: boolean
  /** "Mistr udělá zakázku sám za 6 dní, učeň sám za 12 dní." */
  alone(a: string, b: string): string
  /** Question when both work from the start. */
  askTogether: string
  /** "Nejdřív pracuje 3 dny jen mistr, potom pokračují oba společně." */
  firstAlone(z: string): string
  /** "Nejdřív pracují oba společně 2 dny, potom učeň odejde…" */
  leaves(z: string): string
  /** How long they work together, after A worked alone first. */
  askTogetherAfter: string
  /** How long from the start until the job is done. */
  askTotal: string
  /** How long A works alone at the end, after B left. */
  askAloneAtEnd: string
  /** A alone takes a, both together t; how long would B take alone? */
  otherAlone(a: string, t: string): string
  /** A and B in the hints, lowercase: "mistr", "učeň". */
  names: [a: string, b: string]
  /** The job in the genitive, for "1/6 zakázky". */
  job: string
}

const CONTEXTS: JointContext[] = [
  {
    name: 'mistr a učeň',
    unit: DAYS,
    unitLabel: 'dní',
    maxA: 20,
    maxB: 40,
    aFaster: true,
    alone: (a, b) => `Mistr udělá zakázku sám za ${a}, učeň sám za ${b}.`,
    askTogether: 'Za kolik dní udělají zakázku, když pracují oba společně od začátku?',
    firstAlone: (z) => `Nejdřív pracuje ${z} jen mistr, potom pokračují oba společně.`,
    leaves: (z) => `Nejdřív pracují oba společně ${z}, potom učeň odejde a zbytek dodělá mistr sám.`,
    askTogetherAfter: 'Kolik dní pracují společně?',
    askTotal: 'Za kolik dní od začátku je zakázka hotová?',
    askAloneAtEnd: 'Kolik dní pracuje mistr na konci sám?',
    otherAlone: (a, t) =>
      `Mistr udělá zakázku sám za ${a}. Když pracuje společně s učněm, mají ji hotovou za ${t}. Za kolik dní by zakázku udělal učeň sám?`,
    names: ['mistr', 'učeň'],
    job: 'zakázky',
  },
  {
    name: 'malíři',
    unit: DAYS,
    unitLabel: 'dní',
    maxA: 20,
    maxB: 40,
    aFaster: false,
    alone: (a, b) => `Pan Novák vymaluje byt sám za ${a}, pan Svoboda sám za ${b}.`,
    askTogether: 'Za kolik dní vymalují byt, když malují oba společně od začátku?',
    firstAlone: (z) => `Nejdřív maluje ${z} jen pan Novák, potom se k němu přidá pan Svoboda.`,
    leaves: (z) =>
      `Nejdřív malují oba společně ${z}, potom pan Svoboda odejde na jinou zakázku a pan Novák domaluje byt sám.`,
    askTogetherAfter: 'Kolik dní malují společně?',
    askTotal: 'Za kolik dní od začátku je byt vymalovaný?',
    askAloneAtEnd: 'Kolik dní maluje pan Novák na konci sám?',
    otherAlone: (a, t) =>
      `Pan Novák vymaluje byt sám za ${a}. S panem Svobodou ho vymalují za ${t}. Za kolik dní by byt vymaloval pan Svoboda sám?`,
    names: ['pan Novák', 'pan Svoboda'],
    job: 'bytu',
  },
  {
    name: 'bazén a dva přívody',
    unit: HOURS,
    unitLabel: 'hodin',
    maxA: 12,
    maxB: 24,
    aFaster: false,
    alone: (a, b) => `Bazén se prvním přívodem napustí za ${a}, druhým přívodem za ${b}.`,
    askTogether: 'Za kolik hodin se bazén napustí, když tečou oba přívody současně od začátku?',
    firstAlone: (z) => `Nejdřív teče ${z} jen první přívod, potom se otevře i druhý.`,
    leaves: (z) => `Nejdřív tečou oba přívody ${z}, potom se druhý zavře a zbytek se napustí jen prvním přívodem.`,
    askTogetherAfter: 'Kolik hodin tečou oba přívody současně?',
    askTotal: 'Za kolik hodin od začátku je bazén plný?',
    askAloneAtEnd: 'Kolik hodin teče na konci jen první přívod?',
    otherAlone: (a, t) =>
      `Bazén se prvním přívodem napustí za ${a}. Oběma přívody současně se napustí za ${t}. Za kolik hodin by se napustil jen druhým přívodem?`,
    names: ['první přívod', 'druhý přívod'],
    job: 'bazénu',
  },
  {
    name: 'bagry',
    unit: DAYS,
    unitLabel: 'dní',
    maxA: 20,
    maxB: 40,
    aFaster: true,
    alone: (a, b) => `Velký bagr vykope jámu sám za ${a}, malý bagr sám za ${b}.`,
    askTogether: 'Za kolik dní vykopou jámu, když kopou oba bagry společně od začátku?',
    firstAlone: (z) => `Nejdřív kope ${z} jen velký bagr, potom se přidá i malý.`,
    leaves: (z) => `Nejdřív kopou oba bagry společně ${z}, potom malý bagr odjede a velký jámu dokope sám.`,
    askTogetherAfter: 'Kolik dní kopou oba bagry společně?',
    askTotal: 'Za kolik dní od začátku je jáma vykopaná?',
    askAloneAtEnd: 'Kolik dní kope velký bagr na konci sám?',
    otherAlone: (a, t) =>
      `Velký bagr vykope jámu sám za ${a}. S malým bagrem ji vykopou za ${t}. Za kolik dní by jámu vykopal malý bagr sám?`,
    names: ['velký bagr', 'malý bagr'],
    job: 'jámy',
  },
  {
    name: 'babička a vnučka',
    unit: HOURS,
    unitLabel: 'hodin',
    maxA: 12,
    maxB: 24,
    aFaster: true,
    alone: (a, b) => `Babička napeče cukroví sama za ${a}, vnučka sama za ${b}.`,
    askTogether: 'Za kolik hodin napečou cukroví, když pečou obě společně od začátku?',
    firstAlone: (z) => `Nejdřív peče ${z} jen babička, potom jí přijde pomoct vnučka.`,
    leaves: (z) => `Nejdřív pečou obě společně ${z}, potom vnučka odejde a babička dopeče cukroví sama.`,
    askTogetherAfter: 'Kolik hodin pečou společně?',
    askTotal: 'Za kolik hodin od začátku je cukroví napečené?',
    askAloneAtEnd: 'Kolik hodin peče babička na konci sama?',
    otherAlone: (a, t) =>
      `Babička napeče cukroví sama za ${a}. S vnučkou ho napečou za ${t}. Za kolik hodin by cukroví napekla vnučka sama?`,
    names: ['babička', 'vnučka'],
    job: 'cukroví',
  },
  {
    name: 'tiskárny',
    unit: HOURS,
    unitLabel: 'hodin',
    maxA: 12,
    maxB: 24,
    aFaster: true,
    alone: (a, b) => `Nová tiskárna vytiskne letáky sama za ${a}, stará tiskárna sama za ${b}.`,
    askTogether: 'Za kolik hodin vytisknou letáky, když tisknou obě tiskárny současně od začátku?',
    firstAlone: (z) => `Nejdřív tiskne ${z} jen nová tiskárna, potom se zapne i stará.`,
    leaves: (z) => `Nejdřív tisknou obě tiskárny ${z}, potom se stará porouchá a nová dotiskne letáky sama.`,
    askTogetherAfter: 'Kolik hodin tisknou obě tiskárny současně?',
    askTotal: 'Za kolik hodin od začátku jsou letáky vytištěné?',
    askAloneAtEnd: 'Kolik hodin tiskne nová tiskárna na konci sama?',
    otherAlone: (a, t) =>
      `Nová tiskárna vytiskne letáky sama za ${a}. Obě tiskárny současně je vytisknou za ${t}. Za kolik hodin by letáky vytiskla stará tiskárna sama?`,
    names: ['nová tiskárna', 'stará tiskárna'],
    job: 'letáků',
  },
]

/**
 * Every parameter set for a question within a context's ranges whose
 * answer is positive and whole or a fraction with a denominator up to
 * MAX_ANSWER_DEN, split into whole and fraction answers.
 */
function paramSets(context: JointContext, question: Question): { whole: ParamSet[]; fraction: ParamSet[] } {
  const whole: ParamSet[] = []
  const fraction: ParamSet[] = []
  function keep(params: Record<string, number>, answer: Fraction) {
    if (answer.num <= 0 || answer.den > MAX_ANSWER_DEN) return
    if (answer.den === 1) whole.push({ params, answer })
    else fraction.push({ params, answer })
  }
  for (let a = 2; a <= context.maxA; a++) {
    for (let b = 2; b <= context.maxB; b++) {
      if (context.aFaster ? b <= a : b === a) continue
      if (question === 'together') keep({ a, b }, togetherTime(a, b))
      if (question === 'otherAlone') {
        // The text shows the time together, so it must be a whole number.
        const t = togetherTime(a, b)
        if (t.den === 1) keep({ a, t: t.num }, aloneFromTogether(a, t.num))
      }
      for (let z = 1; z < a; z++) {
        if (question === 'firstAloneTogether') keep({ a, b, z }, togetherAfterAlone(a, b, z))
        if (question === 'firstAloneTotal') keep({ a, b, z }, totalAfterAlone(a, b, z))
        // B may only leave before the job is done: z < ab / (a + b).
        if (z * (a + b) >= a * b) continue
        if (question === 'leavesAlone') keep({ a, b, z }, aloneAfterLeaving(a, b, z))
        if (question === 'leavesTotal') keep({ a, b, z }, totalAfterLeaving(a, b, z))
      }
    }
  }
  return { whole, fraction }
}

const paramCache = new Map<string, { whole: ParamSet[]; fraction: ParamSet[] }>()

/** paramSets, computed once per context and question. */
function cachedParamSets(context: JointContext, question: Question) {
  const key = `${context.name}/${question}`
  let sets = paramCache.get(key)
  if (sets === undefined) {
    sets = paramSets(context, question)
    paramCache.set(key, sets)
  }
  return sets
}

/** The story and question for one parameter set. */
function jointText(context: JointContext, question: Question, params: Record<string, number>): string {
  const u = (n: number) => withUnit(n, context.unit)
  const { a, b, z, t } = params
  switch (question) {
    case 'together':
      return `${context.alone(u(a), u(b))} ${context.askTogether}`
    case 'firstAloneTogether':
      return `${context.alone(u(a), u(b))} ${context.firstAlone(u(z))} ${context.askTogetherAfter}`
    case 'firstAloneTotal':
      return `${context.alone(u(a), u(b))} ${context.firstAlone(u(z))} ${context.askTotal}`
    case 'leavesAlone':
      return `${context.alone(u(a), u(b))} ${context.leaves(u(z))} ${context.askAloneAtEnd}`
    case 'leavesTotal':
      return `${context.alone(u(a), u(b))} ${context.leaves(u(z))} ${context.askTotal}`
    case 'otherAlone':
      return context.otherAlone(u(a), u(t))
  }
}

/** A drawn fraction for the hints, its numerator kept on one line: frac('3 + x', 6). */
function frac(num: string, den: number | string): MathPart {
  return { num: noBreak(num), den: String(den) }
}

/**
 * The Nápověda for one parameter set, worked with the share of the job
 * each one does: A does 1/a of it per day, so x/a in x days, and the
 * shares add up to the whole job, 1. x is always what the question asks.
 */
function jointHints(context: JointContext, question: Question, params: Record<string, number>): MathPart[][] {
  const u = (n: number) => withUnit(n, context.unit)
  const { a, b, z, t } = params
  const [nameA, nameB] = context.names
  const [A, B] = [capitalize(nameA), capitalize(nameB)]
  const { job } = context
  // "x dní", "x + 3 dní": an expression takes the unit's form for 5 and more.
  const days = (expression: string) => `${noBreak(expression)}\u00a0${context.unitLabel}`
  const perUnit = `za ${u(1)}`
  const whole = 'Spolu je to celá práce, tedy 1: '
  const plus = noBreak(' + ')
  switch (question) {
    case 'together':
      return [
        [`Řekněme, že společně jim to trvá ${days('x')}.`],
        [`${A} ${perUnit}: `, frac('1', a), ` ${job}, za ${days('x')}: `, frac('x', a), '.'],
        [`${B} ${perUnit}: `, frac('1', b), ` ${job}, za ${days('x')}: `, frac('x', b), '.'],
        [whole, frac('x', a), plus, frac('x', b), noBreak(' = 1')],
      ]
    case 'firstAloneTogether':
      return [
        [`Řekněme, že společná práce trvá ${days('x')}.`],
        [`${A} celkem ${days(`${z} + x`)}: `, frac(`${z} + x`, a), ` ${job}.`],
        [`${B} jen ${days('x')}: `, frac('x', b), ` ${job}.`],
        [whole, frac(`${z} + x`, a), plus, frac('x', b), noBreak(' = 1')],
      ]
    case 'firstAloneTotal':
      return [
        [`Řekněme, že od začátku do konce to trvá ${days('x')}.`],
        [`${A} celých ${days('x')}: `, frac('x', a), ` ${job}.`],
        [`${B} jen ${days(`x ${MINUS} ${z}`)}: `, frac(`x ${MINUS} ${z}`, b), ` ${job}.`],
        [whole, frac('x', a), plus, frac(`x ${MINUS} ${z}`, b), noBreak(' = 1')],
      ]
    case 'leavesAlone':
      return [
        [`Řekněme, že konec, kdy zbývá jen ${nameA}, trvá ${days('x')}.`],
        [`${A} celkem ${days(`${z} + x`)}: `, frac(`${z} + x`, a), ` ${job}.`],
        [`${B} jen ${u(z)}: `, frac(String(z), b), ` ${job}.`],
        [whole, frac(`${z} + x`, a), plus, frac(String(z), b), noBreak(' = 1')],
      ]
    case 'leavesTotal':
      return [
        [`Řekněme, že od začátku do konce to trvá ${days('x')}.`],
        [`${A} celých ${days('x')}: `, frac('x', a), ` ${job}.`],
        [`${B} jen ${u(z)}: `, frac(String(z), b), ` ${job}.`],
        [whole, frac('x', a), plus, frac(String(z), b), noBreak(' = 1')],
      ]
    case 'otherAlone':
      return [
        [`Řekněme, že jen ${nameB} to zvládne za ${days('x')}.`],
        [`${A} ${perUnit}: `, frac('1', a), ` ${job}, za ${u(t)}: `, frac(String(t), a), '.'],
        [`${B} ${perUnit}: `, frac('1', 'x'), ` ${job}, za ${u(t)}: `, frac(String(t), 'x'), '.'],
        [whole, frac(String(t), a), plus, frac(String(t), 'x'), noBreak(' = 1')],
      ]
  }
}

/**
 * Joint work word problems: a random context and question, then a
 * random parameter set, about half the time with a whole answer and
 * half with a fraction. The answer is how many days (or hours), as a
 * reduced mixed number.
 */
export const jointWorkTemplate: WordTemplate = {
  name: 'joint-work',
  generate(): WordProblem {
    const context = pick(CONTEXTS)
    // Only questions with at least one parameter set in this context's ranges.
    const question = pick(
      QUESTIONS.filter((q) => {
        const sets = cachedParamSets(context, q)
        return sets.whole.length + sets.fraction.length > 0
      }),
    )
    const { whole, fraction } = cachedParamSets(context, question)
    const pool = fraction.length === 0 || (whole.length > 0 && Math.random() < 0.5) ? whole : fraction
    const { params, answer } = pick(pool)
    return {
      template: 'joint-work',
      variant: `${context.name}/${question}`,
      text: jointText(context, question, params),
      fields: [{ label: `Počet ${context.unitLabel}:`, kind: 'fraction' }],
      answers: [formatMixed(answer)],
      params,
      hints: jointHints(context, question, params),
    }
  },
}
