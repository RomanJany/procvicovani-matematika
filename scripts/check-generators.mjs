// Generates many problems of every generated topic and checks each one:
// the answer is right (worked out independently, with exact numbers),
// the numbers stay in range, and the text has no NaN, undefined or wrong
// Czech plural. Every word problem also has Nápověda hints whose
// equation holds for its answers and doesn't give the result away. Run with `npm run check:generators`; CI runs it before
// the build. It loads the app's modules through Vite, so the `@/` alias
// and TypeScript work without a test framework.
import { createServer } from 'vite'

const ROUNDS = 1000
const server = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
})
const load = (path) => server.ssrLoadModule(path)
const failures = []

/** Records a failed check, keeping the first few examples per kind. */
function fail(kind, detail) {
  if (failures.filter((f) => f.kind === kind).length < 5) failures.push({ kind, detail })
  else failures.push({ kind })
}

/** "-7 1/2" → { p: -15, q: 2 }, or null when it isn't a mixed number. */
function parseMixed(text) {
  const m = /^(-)?(?:(\d+)(?: |$))?(?:(\d+)\/(\d+))?$/.exec(text)
  if (m === null || text === '' || text === '-') return null
  const sign = m[1] ? -1 : 1
  const whole = Number(m[2] ?? 0)
  const num = Number(m[3] ?? 0)
  const den = Number(m[4] ?? 1)
  return { p: sign * (whole * den + num), q: den }
}

/** True when `text` is the reduced mixed-number spelling of p/q. */
function isReducedSpelling(text, p, q) {
  const f = parseMixed(text)
  if (f === null || f.p * q !== p * f.q) return false
  const m = /(\d+)\/(\d+)$/.exec(text)
  if (m === null) return f.q === 1
  const [num, den] = [Number(m[1]), Number(m[2])]
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b))
  return num < den && gcd(num, den) === 1
}

/** A formula with Unicode minus, fraction parts and implicit products, as JavaScript. */
function formulaToJs(parts) {
  return parts
    .map((part) => (typeof part === 'string' ? part : `((${part.num})/(${part.den}))`))
    .join('')
    .replaceAll('−', '-')
    .replace(/(\d)\s*([xy])/g, '$1*$2')
    .replace(/(\d)\s*\(/g, '$1*(')
}

const UGLY_FORMULA = /(^|[^\d])[01][xy]|\+ −|− −|\+ -|NaN|undefined/

// Division: the answer is dividend / divisor.
{
  const { generateDivision, divisionAnswer } = await load('/src/lib/division.ts')
  for (let i = 0; i < ROUNDS * 5; i++) {
    const p = generateDivision()
    if (p.divisor < 2 || p.divisor > 10 || p.dividend < 1 || p.dividend > 100) fail('division range', p)
    if (!isReducedSpelling(divisionAnswer(p), p.dividend, p.divisor)) fail('division answer', p)
  }
}

// Equations: both sides are equal at the solution and differ elsewhere.
{
  const { generateEquation } = await load('/src/lib/equation.ts')
  const { formatMixed } = await load('/src/lib/fraction.ts')
  for (let i = 0; i < ROUNDS * 10; i++) {
    const eq = generateEquation()
    const shown = eq.parts.map((p) => (typeof p === 'string' ? p : `${p.num}/${p.den}`)).join('')
    const [left, right] = formulaToJs(eq.parts).split('=')
    const sides = new Function('x', `return [${left}, ${right}]`)
    const x = eq.solution.num / eq.solution.den
    const [l, r] = sides(x)
    const [l2, r2] = sides(x + 1)
    if (Math.abs(l - r) > 1e-9 || Math.abs(l2 - r2) < 1e-9) fail('equation solution', shown)
    if (UGLY_FORMULA.test(shown)) fail('equation formatting', shown)
    if (eq.solution.den > 10 || Math.abs(x) > 10) fail('equation range', shown)
    if (!isReducedSpelling(formatMixed(eq.solution), eq.solution.num, eq.solution.den)) fail('equation spelling', shown)
  }
}

// Systems: both rows hold at the solution, and the solution is the only one.
{
  const { generateSystem } = await load('/src/lib/system.ts')
  for (let i = 0; i < ROUNDS * 10; i++) {
    const s = generateSystem()
    const x = s.x.num / s.x.den
    const y = s.y.num / s.y.den
    const coefficients = []
    for (const row of s.rows) {
      const [left, right] = formulaToJs([row]).split('=')
      const value = new Function('x', 'y', `return ${left}`)
      if (Math.abs(value(x, y) - Number(right)) > 1e-9) fail('system solution', s.rows)
      if (UGLY_FORMULA.test(row)) fail('system formatting', row)
      coefficients.push([value(1, 0) - value(0, 0), value(0, 1) - value(0, 0)])
    }
    const [[a1, b1], [a2, b2]] = coefficients
    if (Math.abs(a1 * b2 - a2 * b1) < 1e-9) fail('system not unique', s.rows)
  }
}

// Word problems: every variant of every template, ROUNDS times each.
{
  const { TEMPLATES } = await load('/src/topics/wordProblems.tsx')
  const { splitEquation } = await load('/src/lib/wordProblem.ts')
  const WRONG_PLURAL =
    // A count with the wrong form of the unit after it, the unit ending at anything but a letter.
    /(^|[^\d])1 (dny|dní|hodiny|hodin|roky|let|km)(?!\p{L})|(^|[^\d])[234] (den|dní|hodinu|hodin|rok|let)(?!\p{L})|(^|[^\d])([05-9]|1\d|[2-9]\d) (den|dny|hodinu|hodiny|rok|roky)(?!\p{L})/u
  // Independent checks per template and question, on exact numbers: p/q is the answer.
  const verifiers = {
    'joint-work': {
      together: ({ a, b }, [{ p, q }]) => p * (a + b) === a * b * q,
      firstAloneTogether: ({ a, b, z }, [{ p, q }]) => z * b * q + p * (a + b) === a * b * q,
      firstAloneTotal: ({ a, b, z }, [{ p, q }]) => z * b * q + (p - z * q) * (a + b) === a * b * q,
      leavesAlone: ({ a, b, z }, [{ p, q }]) => z * (a + b) * q + p * b === a * b * q,
      leavesTotal: ({ a, b, z }, [{ p, q }]) => z * (a + b) * q + (p - z * q) * b === a * b * q,
      otherAlone: ({ a, t }, [{ p, q }]) => p * t + q * a * t === a * p,
    },
    ages: {
      olderBy: ({ d, s }, [young, old]) => old.p - young.p === d && old.p + young.p === s,
      // Also realistic: nobody is older than 90 in n years.
      timesOlder: ({ k, m, n }, [child, older]) =>
        older.p === k * child.p && older.p + n === m * (child.p + n) && older.p + n <= 90,
    },
    motion: {
      // Also realistic: at most 400 km apart, and two different speeds.
      towardsTime: ({ d, v1, v2 }, [{ p, q }]) => p * (v1 + v2) === d * q && d <= 400 && v1 !== v2,
      towardsDistance: ({ d, v1, v2 }, [{ p, q }]) => p * (v1 + v2) === d * v1 * q && d <= 400 && v1 !== v2,
      // Also realistic: at least half an hour.
      catchUpTime: ({ v1, v2, z }, [{ p, q }]) => p * v2 === v1 * (p + z * q) && 2 * p >= q,
      catchUpDistance: ({ v1, v2, z }, [{ p, q }]) => p * v2 === v1 * (p + z * v2 * q),
    },
    counting: {
      headsAndLegs: ({ heads, legs, la, lb }, [a, b]) => a.p + b.p === heads && la * a.p + lb * b.p === legs,
      tickets: ({ people, adultPrice, childPrice, total }, [a, c]) =>
        a.p + c.p === people && adultPrice * a.p + childPrice * c.p === total,
    },
  }
  // What x (and y) stand for in a problem's hints when they aren't simply its
  // answers: the distance questions solve for the time first.
  const hintUnknowns = {
    motion: {
      towardsDistance: ({ d, v1, v2 }) => ({ x: d / (v1 + v2) }),
      catchUpDistance: ({ v1, v2, z }) => ({ x: (v1 * z) / (v2 - v1) }),
    },
  }

  /** A hint as plain text, fractions written as "x/6". */
  const hintText = (hint) => hint.map((p) => (typeof p === 'string' ? p : `${p.num}/${p.den}`)).join('')

  /** The equation ending a hint ("…: x + y = 20"), found the way Nápověda finds it, as shown and as JavaScript, or null. */
  function hintEquation(hint) {
    const { equation } = splitEquation(hint)
    if (equation === null) return null
    // The digit groups of "6 300" belong to the number.
    const joined = equation.map((p) => (typeof p === 'string' ? p.replace(/(\d)\u00a0(?=\d)/g, '$1') : p))
    return { shown: hintText(equation), js: formulaToJs(joined) }
  }

  /** The hints set the problem up as an equation that holds for its answers, and leave solving it to the child. */
  function checkHints(template, wp, parsed, where) {
    if (wp.hints.length === 0) return fail('word hints missing', wp.variant)
    const text = wp.hints.map(hintText).join(' | ')
    if (/NaN|undefined|null|\[object|Infinity/.test(text)) fail('word hint text', text)
    if (/\d (den|dny|dní|hodinu|hodiny|hodin|rok|roky|let|km|Kč|nohy|kola)(?![\p{L}])/u.test(text)) {
      fail('word hint unit space', text)
    }
    // A normal space next to an operator lets a line break inside the maths.
    if (/[xy\d)] [+−=]|[+−=] [xy\d(]/.test(text)) fail('word hint maths wraps', text)
    // As for the stories, except a number inside an expression: "x + 2 hodin" is the agreed form.
    if (WRONG_PLURAL.test(text.replaceAll('\u00a0', ' ').replace(/([+−] )\d+/g, '$1x'))) fail('word hint plural', text)
    const variant = wp.variant.split('/').at(-1)
    const value = (f) => (f ? f.p / f.q : undefined)
    const { x, y } = hintUnknowns[template]?.[variant]?.(wp.params) ?? { x: value(parsed[0]), y: value(parsed[1]) }
    const equations = wp.hints.map(hintEquation).filter((e) => e !== null)
    if (equations.length === 0) fail('word hint equation missing', where)
    for (const { shown, js } of equations) {
      const [left, right] = js.split('=')
      if ([left, right].some((side) => /^\s*[xy]\s*$/.test(side))) fail('word hint gives the result', shown)
      if (UGLY_FORMULA.test(shown.replaceAll('\u00a0', ' '))) fail('word hint formatting', shown)
      const sides = new Function('x', 'y', `return [${left}, ${right}]`)
      const [l, r] = sides(x, y)
      const [l2, r2] = sides(x + 1, y + 1)
      // Holds for the answers, but not for x + 1 and y + 1, so it isn't true for any numbers.
      if (!(Math.abs(l - r) < 1e-9) || !(Math.abs(l2 - r2) > 1e-9)) fail('word hint equation', `${where} ${shown}`)
    }
  }

  for (const template of TEMPLATES) {
    const seen = new Map()
    let tries = 0
    // Keep generating until every variant seen so far has ROUNDS problems.
    while (tries < 200 * ROUNDS && (seen.size === 0 || [...seen.values()].some((n) => n < ROUNDS))) {
      tries++
      const wp = template.generate()
      seen.set(wp.variant, (seen.get(wp.variant) ?? 0) + 1)
      const where = `${wp.variant} ${JSON.stringify(wp.params)}`
      if (/NaN|undefined|null|\[object|Infinity/.test(wp.text)) fail('word text', wp.text)
      if (/\d (den|dny|dní|hodinu|hodiny|hodin|rok|roky|let|km|Kč|hlav|nohou|kol|vozidel|lidí)(?![\p{L}])/u.test(wp.text)) {
        fail('word unit space', wp.text)
      }
      // These nouns are written in the form for 5 and more, so every count before them must be at least 5.
      for (const m of wp.text.matchAll(/(\d+)\u00a0(hlav|nohou|kol|vozidel|lidí)(?![\p{L}])/gu)) {
        if (Number(m[1]) < 5) fail('word plural', wp.text)
      }
      if (WRONG_PLURAL.test(wp.text.replaceAll(' ', ' '))) fail('word plural', wp.text)
      if (wp.fields.length !== wp.answers.length || wp.fields.length === 0) fail('word fields', where)
      const parsed = wp.answers.map(parseMixed)
      if (parsed.some((f) => f === null || f.q > 10 || f.p <= 0)) fail('word answer range', `${where} ${wp.answers}`)
      if (wp.answers.some((text, i) => parsed[i] && !isReducedSpelling(text, parsed[i].p, parsed[i].q))) {
        fail('word spelling', `${where} ${wp.answers}`)
      }
      if (wp.answers.some((text) => text.replace(/[- /]/g, ' ').split(' ').some((part) => part.length > 3))) {
        fail('word answer too long to type', `${where} ${wp.answers}`)
      }
      const verify = verifiers[template.name]?.[wp.variant.split('/').at(-1)]
      if (verify === undefined) fail('word verifier missing', wp.variant)
      else if (parsed.every((f) => f !== null) && !verify(wp.params, parsed)) {
        fail('word answer', `${where} ${wp.answers}`)
      }
      if (parsed.every((f) => f !== null)) checkHints(template.name, wp, parsed, where)
    }
    console.log(`${template.name}: ${seen.size} variants, ${tries} problems`)
  }
}

await server.close()
if (failures.length > 0) {
  const kinds = new Map()
  for (const f of failures) kinds.set(f.kind, (kinds.get(f.kind) ?? 0) + 1)
  for (const [kind, count] of kinds) console.error(`FAIL ${kind}: ${count}×`)
  for (const f of failures.filter((f) => f.detail !== undefined)) {
    console.error(`  ${f.kind}: ${JSON.stringify(f.detail)}`)
  }
  process.exit(1)
}
console.log('All generator checks passed.')
