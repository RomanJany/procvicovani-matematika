/** The three Czech forms of a unit after a number: 1 den, 2 dny, 5 dní. */
export type UnitForms = { one: string; few: string; other: string }

/** Days, as after "za" or for a duration: za 1 den, 2 dny, 5 dní. */
export const DAYS: UnitForms = { one: 'den', few: 'dny', other: 'dní' }

/** Hours, as after "za" or for a duration: za 1 hodinu, 2 hodiny, 5 hodin. */
export const HOURS: UnitForms = { one: 'hodinu', few: 'hodiny', other: 'hodin' }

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
