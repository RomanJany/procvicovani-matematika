# Architecture

Vite + React + TypeScript single-page app, styled with Tailwind v4 and shadcn/ui (Base UI primitives, `nova` preset). Imports use the `@/` alias for `src/`.

## App (`src/App.tsx`)
Root component and route table. `src/main.tsx` wraps it in react-router's `HashRouter`, so URLs look like `/#/nasobilka` and work on any static host.
- `/`: Menu
- `/nasobilka`: Practice loop inside Exercise layout
- any other path: redirects to `/`

## Menu (`src/components/Menu.tsx`)
Start screen with the heading "Procvičování matematiky" and one big link button per exercise. The exercises are a list in this file (`exercises`: `{ path, title }`); a new exercise needs an entry here and a route in App.
- `Menu()`: no props

## Exercise layout (`src/components/ExerciseLayout.tsx`)
Frame for every exercise screen: an always-visible "Menu" button in the top-left corner that goes back to `/`, and the exercise centered below.
- `ExerciseLayout({ children })`: `children` is the exercise

## Practice loop (`src/components/PracticeLoop.tsx`)
Shows one problem at a time, with a digits-only input (at most 3 digits) to its right that takes focus back whenever it loses it. The Czech keyboard's number row without Shift (`+ěščřžýáíé`) types digits too; other characters are blocked before they're inserted, so the cursor never jumps. Holds its own state: the current problem and the typed digits. Uses Problem logic on every keystroke: a correct answer shows the next problem right away, a wrong one turns the typed digits red (the border stays normal), and Enter clears the input.
- `PracticeLoop()`: no props

## Problem logic (`src/lib/problem.ts`)
Pure functions for multiplication problems, with no React or UI code.
- `Problem`: `{ a, b }`, meaning a × b
- `MIN_FACTOR`, `MAX_FACTOR`: the factor range, 2–10
- `generateProblem( previous? )`: random problem in the range that never repeats `previous`, in either order
- `checkAnswer( problem, input )`: `'correct'`, `'incomplete'` while the digits can still become the answer, or `'wrong'` as soon as they can't

## UI components (`src/components/ui/`)
shadcn/ui components added with `npx shadcn@latest add <name>`. Generated code: change only when a component's look or behaviour must differ from shadcn's. One change to every added component: import `cn` from `@/lib/utils` instead of the `cn` package.
- `button.tsx`: `Button` with `variant` and `size` props
- `input.tsx`: `Input`, a styled `<input>`; `aria-invalid` gives it a red border

## Utilities (`src/lib/utils.ts`)
- `cn(...classes)`: merges Tailwind class names (re-exported from shadcn's `cn` package)
