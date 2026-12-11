# Malá násobilka trainer

Single-page React app for practising the multiplication table. UI text is in Czech, code in English.

## Steps
- [x] Project scaffold runs in the browser: Vite + React + TypeScript + Tailwind v4 + shadcn/ui, showing a shadcn Button
  - Decision: Vite + React + TypeScript, installed with npm
  - Decision: git repository with `main`; each step on its own `step/<goal>` branch, one commit per unit
- [x] Practice loop: a random a × b problem shows with the input focused; the input accepts only digits; a correct answer shows the next problem without Enter; Enter clears the input
  - Decision: both factors are 2–10 (×1 skipped)
  - Decision: the typed digits turn red (not the input's border) as soon as they can no longer become the answer (for 63, a typed 5 is already wrong); Enter clears it
  - Decision: the input accepts at most 3 digits (the biggest answer is 100), whatever the problem
  - Decision: the same problem never comes up twice in a row (it may come back later in the round); 4 × 3 right after 3 × 4 counts as a repeat
  - Decision: pure problem logic in `src/lib/problem.ts`, and a `PracticeLoop` component that holds its own state and handles the keys
  - Decision: the input sits to the right of "a × b =" on the same line, and stays focused even after a click elsewhere on the page
  - Decision: the Czech number row without Shift (`+ěščřžýáíé`) counts as digits 1–0
  - Decision (review): the input keeps focus even over buttons, so they're mouse-only; a pasted mix of digits and other characters can lose digits; screen readers aren't told about a wrong answer
- [ ] Menu lists the exercises (Malá násobilka for now), and choosing one opens it
  - Decision: navigation with react-router (new dependency): `/` is the menu, each exercise has its own route, e.g. `/nasobilka`; browser Back works
  - Decision: a "Menu" button is always visible on an exercise screen, also mid-round
- [ ] Timed round: a Start button begins the round and the timer; after 10 correct answers the time shows in seconds with 2 decimals, and a new round can be started
  - Decision: the button label stays "Start" (normal Czech too)
  - Decision: the menu item only opens the Malá násobilka screen; the Start button there starts the round and the timer

## Open questions
- What does the screen show during a round: progress like 3/10, a running timer, neither? (timed round step)

## Notes
