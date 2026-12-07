# Malá násobilka trainer

Single-page React app for practising the multiplication table. UI text is in Czech, code in English.

## Steps
- [ ] Project scaffold runs in the browser: Vite + React + TypeScript + Tailwind v4 + shadcn/ui, showing a shadcn Button
  - Decision: Vite + React + TypeScript, installed with npm
  - Decision: git repository with `main`; each step on its own `step/<goal>` branch, one commit per unit
- [ ] Practice loop: a random a × b problem shows with the input focused; the input accepts only digits; a correct answer shows the next problem without Enter; Enter clears the input
  - Decision: both factors are 2–10 (×1 skipped)
- [ ] Timed round: a Start button begins the round and the timer; after 10 correct answers the time shows in seconds with 2 decimals, and a new round can be started

## Open questions
- What should happen on a wrong answer: nothing until Enter clears it, or a visual hint once enough digits are typed? (practice loop step)
- Can the same problem come up twice in a round, or only never twice in a row? (practice loop step)
- What does the screen show during a round: progress like 3/10, a running timer, neither? (timed round step)

## Notes
