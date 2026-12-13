import { capitalize, formatAmount, formatCrowns } from '@/lib/czech'
import { noBreak } from '@/lib/formula'
import { pick, randomInt } from '@/lib/random'
import type { WordProblem, WordTemplate } from '@/lib/wordProblem'

/** Two kinds of animals or vehicles with a different number of legs or wheels. */
type HeadsContext = {
  name: string
  /** "Na dvoře jsou slepice a králíci. Dohromady mají 20 hlav a 56 nohou." */
  text(heads: number, legs: number): string
  question: string
  labels: [string, string]
  legs: [number, number]
  /** In the hints: the two kinds counted ("slepic", "králíků"), one of each ("slepice", "králík"). */
  counted: [string, string]
  one: [string, string]
  /** "nohy" or "kola", after 2 and 4. */
  limb: string
  /** What the two totals count, starting a sentence: "Hlav", "Nohou". */
  totals: [string, string]
}

const HEADS: HeadsContext[] = [
  {
    name: 'slepice a králíci',
    text: (h, l) => `Na dvoře jsou slepice a králíci. Dohromady mají ${h}\u00a0hlav a ${l}\u00a0nohou.`,
    question: 'Kolik je na dvoře slepic a kolik králíků?',
    labels: ['Slepice:', 'Králíci:'],
    legs: [2, 4],
    counted: ['slepic', 'králíků'],
    one: ['slepice', 'králík'],
    limb: 'nohy',
    totals: ['Hlav', 'Nohou'],
  },
  {
    name: 'pštrosi a ovce',
    text: (h, l) => `Na farmě jsou pštrosi a ovce. Dohromady mají ${h}\u00a0hlav a ${l}\u00a0nohou.`,
    question: 'Kolik je na farmě pštrosů a kolik ovcí?',
    labels: ['Pštrosi:', 'Ovce:'],
    legs: [2, 4],
    counted: ['pštrosů', 'ovcí'],
    one: ['pštros', 'ovce'],
    limb: 'nohy',
    totals: ['Hlav', 'Nohou'],
  },
  {
    name: 'auta a motorky',
    text: (h, l) => `Na parkovišti stojí ${h}\u00a0vozidel, auta a motorky. Dohromady mají ${l}\u00a0kol.`,
    question: 'Kolik je na parkovišti aut a kolik motorek?',
    labels: ['Auta:', 'Motorky:'],
    legs: [4, 2],
    counted: ['aut', 'motorek'],
    one: ['auto', 'motorka'],
    limb: 'kola',
    totals: ['Vozidel', 'Kol'],
  },
]

/**
 * Heads and legs, solved with a system: a of the first kind and b of
 * the second, both from 3 to 20, so there are at least 6 heads and every
 * count reads with the plural "hlav", "nohou", "kol", "vozidel".
 */
function headsProblem(): WordProblem {
  const context = pick(HEADS)
  const a = randomInt(3, 20)
  const b = randomInt(3, 20)
  const heads = a + b
  const [la, lb] = context.legs
  const legs = la * a + lb * b
  return {
    template: 'counting',
    variant: `${context.name}/headsAndLegs`,
    text: `${context.text(heads, legs)} ${context.question}`,
    fields: [
      { label: context.labels[0], kind: 'whole' },
      { label: context.labels[1], kind: 'whole' },
    ],
    answers: [String(a), String(b)],
    params: { heads, legs, la, lb },
    hints: [
      [`Řekněme, že ${context.counted[0]} je x a ${context.counted[1]} y.`],
      [`${context.totals[0]} je dohromady ${heads}: ${noBreak(`x + y = ${heads}`)}`],
      [
        `${capitalize(context.one[0])} má ${la}\u00a0${context.limb} a ${context.one[1]} ${lb}. ${context.totals[1]} je dohromady ${legs}: ${noBreak(`${la}x + ${lb}y = ${legs}`)}`,
      ],
    ],
  }
}

/** A place with tickets for adults and children, prices as multiples of 10 Kč. */
type TicketContext = {
  name: string
  /** "Do kina přišlo 45 lidí, dospělí a děti." */
  arrive(people: number): string
  adult: [number, number]
  child: [number, number]
}

const TICKETS: TicketContext[] = [
  { name: 'kino', arrive: (n) => `Do kina přišlo ${n}\u00a0lidí, dospělí a děti.`, adult: [150, 220], child: [90, 140] },
  { name: 'ZOO', arrive: (n) => `Do ZOO přišlo ${n}\u00a0lidí, dospělí a děti.`, adult: [180, 260], child: [90, 150] },
  { name: 'divadlo', arrive: (n) => `Na představení v divadle přišlo ${n}\u00a0lidí, dospělí a děti.`, adult: [200, 350], child: [100, 180] },
  { name: 'aquapark', arrive: (n) => `Do aquaparku přišlo ${n}\u00a0lidí, dospělí a děti.`, adult: [250, 400], child: [150, 250] },
]

/** A random multiple of 10 from min to max. */
function randomPrice(min: number, max: number): number {
  return 10 * randomInt(min / 10, max / 10)
}

/**
 * Tickets, solved with a system: adults and children from 2 to 30 each,
 * so at least 5 people come and "lidí" is the right form.
 */
function ticketProblem(): WordProblem {
  const context = pick(TICKETS)
  const adults = randomInt(2, 30)
  const children = randomInt(Math.max(2, 5 - adults), 30)
  const adultPrice = randomPrice(context.adult[0], context.adult[1])
  const childPrice = randomPrice(context.child[0], Math.min(context.child[1], adultPrice - 10))
  const people = adults + children
  const total = adults * adultPrice + children * childPrice
  return {
    template: 'counting',
    variant: `${context.name}/tickets`,
    text: `${context.arrive(people)} Vstupenka pro dospělého stojí ${formatCrowns(adultPrice)}, pro dítě ${formatCrowns(childPrice)}. Celkem zaplatili ${formatCrowns(total)}. Kolik přišlo dospělých a kolik dětí?`,
    fields: [
      { label: 'Dospělí:', kind: 'whole' },
      { label: 'Děti:', kind: 'whole' },
    ],
    answers: [String(adults), String(children)],
    params: { people, adultPrice, childPrice, total },
    hints: [
      ['Řekněme, že dospělých přišlo x a dětí y.'],
      [`Lidí je dohromady ${people}: ${noBreak(`x + y = ${people}`)}`],
      [
        `Dospělí zaplatili ${adultPrice}x\u00a0Kč, děti ${childPrice}y\u00a0Kč, celkem ${formatCrowns(total)}: ${noBreak(`${adultPrice}x + ${childPrice}y = ${formatAmount(total)}`)}`,
      ],
    ],
  }
}

/**
 * Counting problems, solved with a system of two equations: heads and
 * legs (or wheels), or tickets for adults and children.
 */
export const countingTemplate: WordTemplate = {
  name: 'counting',
  generate: () => (Math.random() < 0.5 ? headsProblem() : ticketProblem()),
}
