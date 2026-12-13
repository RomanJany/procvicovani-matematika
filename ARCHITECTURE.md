# Architecture

Vite + React + TypeScript single-page app, styled with Tailwind v4 and shadcn/ui (Base UI primitives, `nova` preset). Imports use the `@/` alias for `src/`.

## Deployment (`.github/workflows/deploy.yml`, `vite.config.ts`)
Every push to `main` lints the app, runs the generator check and builds it on GitHub Actions, on the Node major in `.nvmrc`, and publishes `dist/` on GitHub Pages at https://romanjany.github.io/procvicovani-matematika/. Only the deploy job gets the Pages permissions. Vite's `base: './'` keeps asset paths relative, so the build works under that sub-path. `npm run preview:pages` (the `pages-preview` launch config) builds and then serves the app under the same sub-path locally.

## Generator check (`scripts/check-generators.mjs`)
`npm run check:generators` loads the logic modules through Vite and generates many problems of every generated topic: division, equations, systems, and each word problem template until every variant has 1000 problems. It checks each answer independently with exact numbers, the ranges, the formatting and the Czech text (no NaN or undefined, the right plural, a non-breaking space before units and counted nouns, counts of at least 5 before nouns written in that form) and realistic limits (ages, distances, speeds, times). Every word problem must have Nápověda hints: the equations in them (after the last ": " of a hint) must hold for the answers, or for the meeting time in the distance questions, but not for x + 1 and y + 1; no equation may be just "x = …"; the maths and units must not break across lines. It exits with an error listing the failures.

## App (`src/App.tsx`)
Root component and route table, with the Theme toggle on every screen. `src/main.tsx` applies the theme (`applyTheme( initialTheme() )`) before the first render and wraps App in react-router's `HashRouter`, so URLs look like `/#/nasobilka` and work on any static host.
- `/`: Menu
- one route per entry in Exercises and per variant, inside Exercise layout (keyed by path, so each exercise has its own state): Timed round for a `timed` entry, Free practice otherwise; a variant's tab title is e.g. "Slovní úlohy: Věk"
- any other path: redirects to `/`

## Exercises (`src/exercises.ts`)
The one list of exercises the app offers, in menu order. Menu and the routes in App are both built from it, so a new exercise is one entry here plus its topic.
- `ExerciseRoute`: `{ path, title, exercise, timed, variants? }`; `title` is the menu label and the tab title, `exercise` the topic, `timed` picks a timed round of 10 or practice without a timer
- `ExerciseVariants`: `{ name, all, list }`, an exercise's variants with the name of their row for screen readers ("Typ úloh") and the label of the whole exercise's button ("Vše")
- `ExerciseVariant`: `{ path, label, exercise }`, a narrower version chosen on the exercise's screen rather than in the menu; timed like its exercise
- `exercises`: the list (see Topics): Malá násobilka `/nasobilka` and Dělení `/deleni` timed, Rovnice `/rovnice`, Soustavy rovnic `/soustavy` and Slovní úlohy `/slovni-ulohy` without a timer; Slovní úlohy has a variant per type at `/slovni-ulohy/spolecna-prace`, `/vek`, `/pohyb` and `/pocty`

## Exercise interface (`src/lib/exercise.ts`)
The shape every topic has, as data, so one loop shows any topic. Types only.
- `AnswerField`: `{ label?, unit?, kind }`, one answer the child types, e.g. `{ label: 'x =', kind: 'fraction' }`
- `Exercise<P>`: `layout` (`'inline'`: answers follow the problem on one line; `'stacked'`: problem above, answers below), `generate( previous? )`, `render( problem )`, `fields( problem )` and `check( problem, inputs )` (one `AnswerStatus` per field)

## Topics (`src/topics/`)
One `Exercise` per topic, built from its logic module.
- `multiplication.tsx`: `multiplication`, a × b with one whole answer, inline
- `division.tsx`: `division`, dividend : divisor with one fraction answer, inline
- `equations.tsx`: `equations`, a linear equation (Math text) with a hint to write reduced mixed numbers, and one fraction answer `x =`, stacked
- `systems.tsx`: `systems`, two equations joined by a brace, the mixed-number hint, and two fraction answers `x =` and `y =`, stacked
- `wordProblems.tsx`: `wordProblemsOf( templates )`, a Slovní úlohy topic from those templates (its text, the mixed-number hint when an answer can be a fraction, the Nápověda (WordHints), and the answers it asks for, stacked); `wordProblems`, every template in `TEMPLATES` mixed (joint work, ages, motion, counting; exported for the generator check); `WORD_PROBLEM_TYPES`, one topic per template with its slug and Czech label (Společná práce, Věk, Pohyb, Počty); `TEMPLATES` and `WORD_PROBLEM_TYPES` come from one list of types, so a new template gets its own button too

## Theme toggle (`src/components/ThemeToggle.tsx`)
A button in the top-right corner (scrolling with the page) that switches between the light and the dark theme and saves the choice; it shows a moon in the light theme and a sun in the dark one, and pressing it doesn't move focus off the answers. Until a theme is chosen it follows changes of the system's preference, and it follows a choice made in another tab.
- `ThemeToggle()`: no props

## Menu (`src/components/Menu.tsx`)
Start screen with the tab title and heading "Procvičování matematiky" and one big link button per entry in Exercises.
- `Menu()`: no props

## Exercise layout (`src/components/ExerciseLayout.tsx`)
Frame for every exercise screen: sets the tab title, shows an always-visible "Menu" button in the top-left corner that goes back to `/`, and centers the exercise below.
- `ExerciseLayout({ title, choices?, children })`: `title` is the tab title, `children` the exercise; with `choices` (an exercise with variants), a Variant picker above the exercise, always below the corner buttons

## Variant picker (`src/components/VariantPicker.tsx`)
A row of buttons that switch between an exercise and its variants, e.g. "Vše · Společná práce · Věk · Pohyb · Počty", each a link to its own address; the current one is filled and marked `aria-current="page"`, and pressing one keeps the focus on the answers.
- `Choice`: `{ path, label, current }`; `Choices`: `{ name, list }`, the buttons and the row's name for screen readers
- `VariantPicker({ choices, className? })`

## Timed round (`src/components/TimedRound.tsx`)
The screen of a timed exercise. Holds the round's phase (`ready` → `running` → `finished`), the number of solved problems and the time. `ready` shows a Start button; Start notes `performance.now()` and shows "1 / 10" (the problem being solved, counting from 1) above Exercise loop; after `ROUND_LENGTH` correct answers it shows "Hotovo!", the time (`formatSeconds`) and "Zkusit znovu", which starts a new round. All at the same address.
- `TimedRound({ exercise })`

## Free practice (`src/components/FreePractice.tsx`)
The screen of an exercise without a timer: Exercise loop for as long as the child likes, with "Vyřešeno: N" above it.
- `FreePractice({ exercise })`

## Exercise loop (`src/components/ExerciseLoop.tsx`)
Shows one problem of a topic at a time with its answers, and holds the problem, the typed text of each answer and which answer is active. The problem and its answers sit in one focusable box (not inputs, so a phone never opens its own keyboard) that takes focus back whenever it loses it. Physical keys go through `keyFromKeyboard` and `applyKey` into the active answer, and the Keypad below does the same, with the − ␣ / row when the active answer is a fraction. A "Zobrazit / Skrýt klávesnici" button under the answers shows or hides the Keypad and saves the choice (src/lib/keypad.ts); until the child chooses, it shows only on devices with a touch screen, following a touch screen connected during the exercise. An answer that becomes correct hands over to the next open one; when all are correct the next problem appears right away, without Enter. A wrong answer turns its digits red; Enter or ↵ clears the active answer; Tab, Shift+Tab or a click picks another answer. When an answer's label and boxes don't fit on one line (a fraction answer like "Počet dní:" on a phone), the boxes move below the label together with their unit.
- `ExerciseLoop({ exercise, onCorrect? })`: `onCorrect` is called after each fully solved problem

## Mixed-number hint (`src/components/MixedNumberHint.tsx`)
- `MixedNumberHint()`: the line "Zlomek piš jako smíšené číslo v základním tvaru, např. 3 1/2." shown by topics with fraction answers

## Word hints (`src/components/WordHints.tsx`)
The Nápověda for one word problem, shown by Slovní úlohy under the story.
- `WordHints({ hints })`: a "Nápověda" button; each press shows one more hint as a numbered line drawn with MathText, and the button goes after the last one; no button when there are no hints; pressing it never takes focus from the answers; keyed by the problem's text, so a new problem starts with none shown
- the hint text flows like a sentence (MathText `inline`), and the equation found by `splitEquation` stays whole on one line, moving to the next line when it doesn't fit

## Math text (`src/components/MathText.tsx`)
Shows a formula from its `MathPart`s: text as it is, fractions with the numerator over the denominator and a fraction bar.
- `MathText({ parts, className?, inline? })`: a centred formula by default; with `inline`, flowing text whose lines break only at spaces, each fraction glued to the characters right next to it (so "x/6." never splits)

## Answer box (`src/components/AnswerBox.tsx`)
Displays one typed answer; it holds no state and doesn't handle typing.
- `AnswerBox({ kind, text, wrong, focused })`: one box for a whole number (highlighted while `focused`), or Fraction boxes for a fraction

## Keypad (`src/components/Keypad.tsx`)
On-screen keypad for typing answers on phones and tablets; it holds no state.
- `Keypad({ kind, onKey, onEnter })`: phone-style 1–9, then ⌫ 0 ↵ (lucide icons Delete and CornerDownLeft; ␣ is the Space icon), plus a top row − ␣ / when `kind` is `'fraction'`; each key calls `onKey` with an `AnswerKey`, ↵ calls `onEnter`, and pressing a key doesn't move focus off the answers

## Fraction boxes (`src/components/FractionBoxes.tsx`)
Displays a typed fraction answer; it holds no state and doesn't handle typing.
- `FractionBoxes({ text, wrong, focused })`: a minus when negative, the whole-part box, and the numerator over the denominator with a fraction bar; the box the next digit goes into is highlighted while `focused`, and `wrong` turns the digits red

## Multiplication logic (`src/lib/multiplication.ts`)
Pure functions for multiplication problems, with no React or UI code.
- `MultiplicationProblem`: `{ a, b }`, meaning a × b
- `MIN_FACTOR`, `MAX_FACTOR`: the factor range, 2–10
- `generateMultiplication( previous? )`: random problem in the range that never repeats `previous`, in either order

## Division logic (`src/lib/division.ts`)
Pure functions for division problems, with no React or UI code.
- `DivisionProblem`: `{ dividend, divisor }`
- `MIN_DIVISOR`, `MAX_DIVISOR`, `MAX_DIVIDEND`: divisor 2–10, dividend 1–100
- `generateDivision( previous? )`: about half whole results (42 : 6) and half fractions (45 : 6), never repeating `previous`
- `divisionAnswer( problem )`: the result's one correct spelling, e.g. `"7 1/2"`

## Equation logic (`src/lib/equation.ts`)
Pure functions for linear equations in x, with no React or UI code. Every equation is generated backwards from its solution, so all numbers shown are whole.
- `Equation`: `{ parts, solution }`, the equation as Math text parts and its one solution as a `Fraction`
- `randomSolution()`: about 60 % whole numbers from −10 to 10, else fractions with a denominator 2–10 between −5 and 5
- `coefficientFor( x, minWhole, maxWhole )`, `wholeTimes( m, x )`: a coefficient that keeps m · x whole, and that product
- `generateEquation( previous? )`: a random mix of ax + b = c (with x + 3 = 7 and 3x = 12), x on both sides, brackets and fraction bars (x/a + b = c, kx/a = c, (kx + b)/a = c), never the same as `previous`

## System logic (`src/lib/system.ts`)
Pure functions for systems of two linear equations, with no React or UI code.
- `LinearSystem`: `{ rows, x, y }`, the two equations as text and the one solution
- `generateSystem( previous? )`: x and y first (the equation solution mix), then coefficients (1–5 for a whole value, else a small multiple of its denominator) with a1·b2 − a2·b1 ≠ 0, then the right-hand sides; never the same as `previous`, also with the rows swapped

## Word problems (`src/lib/wordProblem.ts`)
The template system for word problems, with no React or UI code: each template keeps its maths apart from its Czech texts.
- `WordProblem`: `{ template, variant, text, fields, answers, params, hints }`, the text, the answers labelled by meaning and their spellings, the numbers it was built from, and the Nápověda hints (`MathPart[][]`, one line of text and fractions each: who x is, the story's facts as maths, then the equation or system, never the result)
- `WordTemplate`: `{ name, generate() }`
- `splitEquation( hint )`: splits a hint after its last ": " when an equation follows, giving `{ text, equation }`; WordHints shows the equation this way, and check:generators checks it
- `generateWordProblem( templates, previous? )`: a problem from a random template, never the same text as `previous`

## Joint work (`src/lib/jointWork.ts`)
The joint-work template: A alone takes a days (or hours), B alone b. Six contexts (mistr a učeň, malíři, bazén a dva přívody, bagry, babička a vnučka, tiskárny), each with its own Czech texts and ranges (a ≤ 20 and b ≤ 40 days, or a ≤ 12 and b ≤ 24 hours; a < b where A is the faster one).
- the maths, each giving an exact `Fraction`: `togetherTime( a, b )`, `togetherAfterAlone( a, b, z )`, `totalAfterAlone( a, b, z )`, `aloneAfterLeaving( a, b, z )`, `totalAfterLeaving( a, b, z )`, `aloneFromTogether( a, t )`
- six questions: days together from the start; after A worked alone z days, days together or total days; after both worked z days and B left, days A works alone or total days; and how long B would take alone (the together time shown is whole)
- parameter sets come from trying every a, b, z in the context's range and keeping positive answers that are whole or have a denominator up to 10, computed once per context and question
- `jointWorkTemplate`: a random context, a question that has parameter sets there, and a random parameter set, about half with a whole answer; one fraction answer "Počet dní:" or "Počet hodin:"
- hints (`jointHints`), worked with each one's share of the job: x is what the question asks; A does 1/a per day, so x/a (or (z + x)/a, (x − z)/b, z/b …) of it, and the shares add up to the whole job, e.g. x/6 + x/12 = 1; each context names A, B and the job for them ("mistr", "učeň", "zakázky")

## Age problems (`src/lib/ages.ts`)
The ages template, solved with an equation; every age asked for is at least 5, so "let" fits after the answer.
- older by d with the sum of both ages (two siblings, either older), or k times older now and m times older in n years (a parent or grandparent and a child, worked backwards from the child's age so n is whole, the gap realistic and nobody too old in n years)
- `agesTemplate`: two whole answers labelled by name, e.g. "Jana:" … "let"
- hints: older by d gives three (the younger one has x let, the older one x + d, then x + (x + d) = sum); times older gives four (the child has x let, the older one kx, both ages in n years, then kx + n = m(x + n))

## Motion problems (`src/lib/motion.ts`)
The motion template, solved with an equation.
- towards each other (trains up to 400 km apart, cyclists up to 120 km, walkers up to 30 km, at two different speeds): worked backwards from a meeting time of 1/2–5 hours, so the distance is whole; asks for the time or the first one's distance
- catching up (walker and cyclist, cyclist and car, lorry and car): the slower leaves 1–3 hours earlier; time v1·z / (v2 − v1) from 1/2 to 6 hours with a denominator of 2–6 or 10; asks for the time or the distance from the start
- `motionTemplate`: one answer, "Počet hodin:" (fraction) or "Počet km:" (whole)
- hints: x is always the time; towards: each one's distance v·x, then v1x + v2x = distance; catching up: the slower one travels x + z hours, then v2x = v1(x + z); a distance question ends with "Až vypočítáš x, … ujede v·x km"

## Counting problems (`src/lib/counting.ts`)
The counting template, solved with a system of two equations.
- heads and legs (slepice a králíci, pštrosi a ovce, auta a motorky), 3–20 of each kind
- tickets for adults and children (kino, ZOO, divadlo, aquapark), 2–30 of each, prices in multiples of 10 Kč
- `countingTemplate`: two whole answers labelled by meaning, e.g. "Dospělí:" and "Děti:"
- hints: x and y are the two counts, then the two equations of the system, e.g. x + y = 20 and 2x + 4y = 56, or x + y = 35 and 210x + 140y = 6 300

## Czech units (`src/lib/czech.ts`)
- `UnitForms`, `DAYS` (den / dny / dní), `HOURS` (hodinu / hodiny / hodin), `YEARS` (rok / roky / let)
- `TIMES`: 2–6 as "dvakrát" … "šestkrát"
- `formatAmount( n )`, `formatCrowns( amount )`: Czech digit grouping, e.g. "1 200" and "6 900 Kč"
- `withUnit( n, forms )`: the number and the right form via `Intl.PluralRules('cs')`, joined by a non-breaking space, e.g. "3 dny"
- `capitalize( text )`: the first letter in upper case, for a name starting a sentence

## Formula formatting (`src/lib/formula.ts`)
Writes formulas the way a textbook would, with no React or UI code.
- `MathPart`: a text piece or a `{ num, den }` fraction
- `noBreak( formula )`: every space becomes a non-breaking space, so a formula in a hint never wraps mid-expression
- `MINUS`: the minus sign shown in formulas, `−` (U+2212)
- `formatNumber( n )`: `-5` → `"−5"`
- `formatLinear( terms, constant? )`: e.g. `"5x − 3"`, `"−x + 2y"`; leaves out zero terms, writes 1x as x and never "+ −5"

## Keypad choice (`src/lib/keypad.ts`)
Whether the on-screen keypad shows, remembered between visits, with no React or UI code.
- `KEYPAD_STORAGE_KEY`, `TOUCH_SCREEN` (`(any-pointer: coarse)`)
- `savedKeypad()`: true shown, false hidden, null when the child never chose; when the browser won't store the choice, the one made during this visit
- `initialKeypad()`: the saved choice, else whether the device has a touch screen
- `saveKeypad( shown )`: saves the choice in localStorage, or, when storage is blocked, keeps it in memory until the page is closed

## Theme (`src/lib/theme.ts`)
- `Theme`: `'light' | 'dark'`
- `savedTheme()`, `systemTheme()`, `initialTheme()`: the theme saved in `localStorage` (key `THEME_STORAGE_KEY`), the system's `prefers-color-scheme`, and the saved one else the system's; an inline script in `index.html` applies the same rule before the first paint
- `applyTheme( theme )`: toggles the `dark` class on `<html>` (the shadcn theme's dark colours) and sets `color-scheme`, with transitions off while the colours change (`.theme-switching` in `index.css`)
- `saveTheme( theme )`: saves it for the next visit; without storage the choice lasts until the page closes

## Random helpers (`src/lib/random.ts`)
- `randomInt( min, max )`, `randomNonZero( max )`, `pick( items )`

## Round logic (`src/lib/round.ts`)
Pure helpers for the timed round, with no React or UI code.
- `ROUND_LENGTH`: correct answers needed to finish a round, 10
- `formatSeconds( ms )`: a duration as Czech text with two decimals, e.g. `"12,35 s"`

## Typed answer (`src/lib/answer.ts`)
Edits and checks the typed answer text for every kind of answer, with no React or UI code. Both the physical keyboard and the on-screen keypad go through `applyKey`.
- `AnswerStatus`: `'incomplete' | 'correct' | 'wrong'`
- `checkTyped( expected, input )`: `'correct'` on an exact match, `'incomplete'` while `expected` still starts with the input, otherwise `'wrong'`
- `checkEach( expected, inputs )`: `checkTyped` for each answer field
- `AnswerKind`: `'whole'` (digits only) or `'fraction'` (also `-`, space and `/`)
- `AnswerKey`: a digit, `'-'`, `' '`, `'/'` or `'Backspace'`
- `applyKey( text, key, kind )`: the text after one key press, edited only at its end; a key that isn't allowed there leaves it unchanged (at most 3 digits per part, `-` only first, one space before `/`, one `/`)
- `keyFromKeyboard( eventKey, code )`: a physical key press as an `AnswerKey`: digits, the number row by its code `Digit1`…`Digit0` (so the Czech row `+ěščřžýáíé` works with Shift or Caps Lock, and the numpad `+` doesn't type 1), `-` or `−`, space, `/`, Backspace; `null` for anything else, Enter included
- `splitTyped( text )`: a typed fraction answer split into `{ negative, whole, num, den, active }` for the boxes; a space moves on to the numerator, `/` to the denominator, and `3/7` with no whole part puts the 3 in the numerator

## Fraction logic (`src/lib/fraction.ts`)
Exact fractions for answers that aren't whole numbers, with no React or UI code and no floats.
- `Fraction`: `{ num, den }`, always reduced, `den > 0`, the sign on `num`; zero is `{ num: 0, den: 1 }`
- `makeFraction( num, den )`: the reduced fraction with the sign moved to the numerator; throws unless both are whole numbers, and on `den = 0`
- `formatMixed( f )`: the one correct spelling as a reduced mixed number, e.g. `"1 2/3"`, `"-2/3"`, `"6"`, with the ASCII `-` as minus

## UI components (`src/components/ui/`)
shadcn/ui components added with `npx shadcn@latest add <name>`. Generated code: change only when a component's look or behaviour must differ from shadcn's. One change to every added component: import `cn` from `@/lib/utils` instead of the `cn` package.
- `button.tsx`: `Button` with `variant` and `size` props

## Utilities (`src/lib/utils.ts`)
- `cn(...classes)`: merges Tailwind class names (re-exported from shadcn's `cn` package)
