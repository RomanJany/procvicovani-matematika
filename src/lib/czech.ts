/** The three Czech forms of a unit after a number: 1 den, 2 dny, 5 dní. */
export type UnitForms = { one: string; few: string; other: string }

/** Days, as after "za" or for a duration: za 1 den, 2 dny, 5 dní. */
export const DAYS: UnitForms = { one: 'den', few: 'dny', other: 'dní' }

/** Hours, as after "za" or for a duration: za 1 hodinu, 2 hodiny, 5 hodin. */
export const HOURS: UnitForms = { one: 'hodinu', few: 'hodiny', other: 'hodin' }

/** Years, as after "o" or "za" or for an age: o 1 rok, 2 roky, 5 let. */
export const YEARS: UnitForms = { one: 'rok', few: 'roky', other: 'let' }

/** How many times: 2 → "dvakrát", 3 → "třikrát", up to 6. */
export const TIMES: Record<number, string> = {
  2: 'dvakrát',
  3: 'třikrát',
  4: 'čtyřikrát',
  5: 'pětkrát',
  6: 'šestkrát',
}

const moneyFormat = new Intl.NumberFormat('cs-CZ')

/** A whole number with Czech digit grouping: 6900 → "6 900". */
export function formatAmount(n: number): string {
  return moneyFormat.format(n)
}

/** An amount in crowns with Czech digit grouping: 6900 → "6 900 Kč". */
export function formatCrowns(amount: number): string {
  return `${formatAmount(amount)}\u00a0Kč`
}

const pluralRules = new Intl.PluralRules('cs')

/**
 * A whole number with its unit in the right Czech form, joined by a
 * non-breaking space so they stay on one line: withUnit(1, DAYS) →
 * "1 den", withUnit(3, DAYS) → "3 dny", withUnit(12, HOURS) → "12 hodin".
 */
export function withUnit(n: number, forms: UnitForms): string {
  const category = pluralRules.select(n)
  const word = category === 'one' ? forms.one : category === 'few' ? forms.few : forms.other
  return `${n}\u00a0${word}`
}

/** The text with its first letter in upper case: "první vlak" → "První vlak". */
export function capitalize(text: string): string {
  return text[0].toUpperCase() + text.slice(1)
}
