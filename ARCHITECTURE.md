# Architecture

Vite + React + TypeScript single-page app, styled with Tailwind v4 and shadcn/ui (Base UI primitives, `nova` preset). Imports use the `@/` alias for `src/`.

## App (`src/App.tsx`)
Root component, rendered by `src/main.tsx`. For now it only shows a centered Start button that does nothing.

## Problem logic (`src/lib/problem.ts`)
Pure functions for multiplication problems, with no React or UI code.
- `Problem`: `{ a, b }`, meaning a × b
- `MIN_FACTOR`, `MAX_FACTOR`: the factor range, 2–10
- `generateProblem( previous? )`: random problem in the range that never repeats `previous`, in either order
- `checkAnswer( problem, input )`: `'correct'`, `'incomplete'` while the digits can still become the answer, or `'wrong'` as soon as they can't

## UI components (`src/components/ui/`)
shadcn/ui components added with `npx shadcn@latest add <name>`. Generated code: change only when a component's look or behaviour must differ from shadcn's.
- `button.tsx`: `Button` with `variant` and `size` props

## Utilities (`src/lib/utils.ts`)
- `cn(...classes)`: merges Tailwind class names (re-exported from shadcn's `cn` package)
