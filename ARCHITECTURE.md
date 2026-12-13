# Architecture

Vite + React + TypeScript single-page app, styled with Tailwind v4 and shadcn/ui (Base UI primitives, `nova` preset). Imports use the `@/` alias for `src/`.

## Deployment (`.github/workflows/deploy.yml`, `vite.config.ts`)
Every push to `main` lints and builds the app on GitHub Actions, on the Node major in `.nvmrc`, and publishes `dist/` on GitHub Pages at https://romanjany.github.io/procvicovani-matematika/. Only the deploy job gets the Pages permissions. Vite's `base: './'` keeps asset paths relative, so the build works under that sub-path. `npm run preview:pages` (the `pages-preview` launch config) builds and then serves the app under the same sub-path locally.

## App (`src/App.tsx`)
Root component and route table. `src/main.tsx` wraps it in react-router's `HashRouter`, so URLs look like `/#/nasobilka` and work on any static host.
- `/`: Menu
- one route per entry in Exercises, its `Component` inside Exercise layout (now `/nasobilka`: Timed round)
- any other path: redirects to `/`

## Exercises (`src/exercises.ts`)
The one list of exercises the app offers, in menu order. Menu and the routes in App are both built from it, so a new exercise is one entry here.
- `ExerciseRoute`: `{ path, title, Loop }`; `title` is the menu label and the tab title, `Loop` shows the problems and App wraps it in a Timed round
- `exercises`: the list: Malá násobilka at `/nasobilka` (Practice loop) and Dělení at `/deleni` (Division loop)

## Menu (`src/components/Menu.tsx`)
Start screen with the tab title and heading "Procvičování matematiky" and one big link button per entry in Exercises.
- `Menu()`: no props

## Exercise layout (`src/components/ExerciseLayout.tsx`)
Frame for every exercise screen: sets the tab title, shows an always-visible "Menu" button in the top-left corner that goes back to `/`, and centers the exercise below.
- `ExerciseLayout({ title, children })`: `title` is the tab title, `children` the exercise

## Timed round (`src/components/TimedRound.tsx`)
The screen of a timed exercise. Holds the round's phase (`ready` → `running` → `finished`), the number of solved problems and the time. `ready` shows a Start button; Start notes `performance.now()` and shows "1 / 10" (the problem being solved, counting from 1) above the exercise's `Loop`; after `ROUND_LENGTH` correct answers it shows "Hotovo!", the time (`formatSeconds`) and "Zkusit znovu", which starts a new round. All at the same address.
- `TimedRound({ Loop })`: `Loop` shows the problems and calls `onCorrect` after each correct answer

## Practice loop (`src/components/PracticeLoop.tsx`)
Shows one problem at a time, with an answer input to its right that takes focus back whenever it loses it. Every edit goes through Typed answer: physical key presses via `keyFromKeyboard` and `applyKey` (kind `'whole'`), and on touch devices the on-screen Keypad below the problem; any other change to the input, such as a paste, is dropped. So digits only go in at the end, at most 3, and the caret and any selection are kept at the end. The phone's own keyboard stays closed (`inputMode="none"`), and the Keypad shows whenever the device has a touch screen (`any-pointer: coarse`). Holds its own state: the current problem and the typed text. Uses Problem logic on every key: a correct answer shows the next problem right away, a wrong one turns the typed digits red (the border stays normal), and Enter or ↵ clears the input.
- `PracticeLoop({ onCorrect? })`: `onCorrect` is called after each correct answer

## Division loop (`src/components/DivisionLoop.tsx`)
Shows one `dividend : divisor` problem at a time, answered in Fraction boxes. The answer is a focusable box (not an input, so a phone never opens its own keyboard) that takes focus back whenever it loses it; typing goes through `keyFromKeyboard` and `applyKey` (kind `'fraction'`), and on touch devices through the Keypad with its − ␣ / row. A correct answer shows the next problem right away, a wrong one turns the digits red, and Enter or ↵ clears the answer.
- `DivisionLoop({ onCorrect? })`: `onCorrect` is called after each correct answer

## Keypad (`src/components/Keypad.tsx`)
On-screen keypad for typing answers on phones and tablets; it holds no state.
- `Keypad({ kind, onKey, onEnter })`: phone-style 1–9, then ⌫ 0 ↵ (lucide icons Delete and CornerDownLeft; ␣ is the Space icon), plus a top row − ␣ / when `kind` is `'fraction'`; each key calls `onKey` with an `AnswerKey`, ↵ calls `onEnter`, and pressing a key doesn't move focus off the answer input

## Fraction boxes (`src/components/FractionBoxes.tsx`)
Displays a typed fraction answer; it holds no state and doesn't handle typing.
- `FractionBoxes({ text, wrong, focused })`: a minus when negative, the whole-part box, and the numerator over the denominator with a fraction bar; the box the next digit goes into is highlighted while `focused`, and `wrong` turns the digits red

## Problem logic (`src/lib/problem.ts`)
Pure functions for multiplication problems, with no React or UI code.
- `Problem`: `{ a, b }`, meaning a × b
- `MIN_FACTOR`, `MAX_FACTOR`: the factor range, 2–10
- `generateProblem( previous? )`: random problem in the range that never repeats `previous`, in either order
- `checkAnswer( problem, input )`: the typed digits checked against `a × b` through Typed answer's `checkTyped`

## Division logic (`src/lib/division.ts`)
Pure functions for division problems, with no React or UI code.
- `DivisionProblem`: `{ dividend, divisor }`
- `MIN_DIVISOR`, `MAX_DIVISOR`, `MAX_DIVIDEND`: divisor 2–10, dividend 1–100
- `generateDivision( previous? )`: about half whole results (42 : 6) and half fractions (45 : 6), never repeating `previous`
- `divisionAnswer( problem )`: the result's one correct spelling, e.g. `"7 1/2"`

## Round logic (`src/lib/round.ts`)
Pure helpers for the timed round, with no React or UI code.
- `ROUND_LENGTH`: correct answers needed to finish a round, 10
- `formatSeconds( ms )`: a duration as Czech text with two decimals, e.g. `"12,35 s"`

## Typed answer (`src/lib/answer.ts`)
Edits and checks the typed answer text for every kind of answer, with no React or UI code. Both the physical keyboard and the on-screen keypad go through `applyKey`.
- `AnswerStatus`: `'incomplete' | 'correct' | 'wrong'`
- `checkTyped( expected, input )`: `'correct'` on an exact match, `'incomplete'` while `expected` still starts with the input, otherwise `'wrong'`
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
- `input.tsx`: `Input`, a styled `<input>`; `aria-invalid` gives it a red border

## Utilities (`src/lib/utils.ts`)
- `cn(...classes)`: merges Tailwind class names (re-exported from shadcn's `cn` package)
