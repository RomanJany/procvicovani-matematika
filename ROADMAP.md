# Malá násobilka trainer

Single-page React app for practising the multiplication table. UI text is in Czech, code in English.

## Steps
- [x] Project scaffold runs in the browser: Vite + React + TypeScript + Tailwind v4 + shadcn/ui, showing a shadcn Button
  - Decision: Vite + React + TypeScript, installed with npm
  - Decision: git repository with `main`; each step on its own `step/<goal>` branch, one commit per unit
- [ ] Practice loop: a random a × b problem shows with the input focused; the input accepts only digits; a correct answer shows the next problem without Enter; Enter clears the input
  - Decision: both factors are 2–10 (×1 skipped)
  - Decision: the input turns red as soon as the typed digits can no longer become the answer (for 63, a typed 5 is already wrong); Enter clears it
  - Decision: the input accepts at most 3 digits (the biggest answer is 100), whatever the problem
  - Decision: the same problem never comes up twice in a row (it may come back later in the round); 4 × 3 right after 3 × 4 counts as a repeat
  - Decision: pure problem logic in `src/lib/problem.ts`, and a `PracticeLoop` component that holds its own state and handles the keys
- [ ] Timed round: a Start button begins the round and the timer; after 10 correct answers the time shows in seconds with 2 decimals, and a new round can be started
  - Decision: the button label stays "Start" (normal Czech too)

## Open questions
- What does the screen show during a round: progress like 3/10, a running timer, neither? (timed round step)

## Notes
