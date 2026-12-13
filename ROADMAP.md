# Procvičování matematiky

Single-page React app for practising maths: the multiplication table, division, equations, systems of equations and word problems. UI text is in Czech, code in English.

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
- [x] Menu lists the exercises (Malá násobilka for now), and choosing one opens it
  - Decision: navigation with react-router (new dependency): `/` is the menu, each exercise has its own route, e.g. `/nasobilka`; browser Back works
  - Decision: hash URLs (`HashRouter`, e.g. `/#/nasobilka`), so the app runs on any static host; unknown paths redirect to the menu
  - Decision (review): one shared exercise list in `src/exercises.ts` (`{ path, title, Component }`) builds both the menu and the routes; `ExerciseLayout` puts the "Menu" button around any exercise and sets its tab title
  - Decision: the tab title is set per page with a React `<title>`: "Procvičování matematiky" on the menu (also the default in `index.html`), the exercise's title on its screen
  - Decision (review): the menu entries and the "Menu" button stay Base UI Buttons rendered as links, so screen readers announce them as buttons
  - Decision: a "Menu" button is always visible on an exercise screen, also mid-round
- [x] The app is published on GitHub Pages
  - Decision: comes right after the Menu step, so the first published version has the menu
  - Decision: a GitHub Actions workflow builds and deploys `dist/` to Pages on every push to `main`; Vite `base` is `./`
  - Decision (Menu review): check that the built `dist/index.html` links the favicon relative to the app, not as `/favicon.svg` from the site root, and fix it if not. Checked: with `base: './'` Vite writes `./favicon.svg`, so no change was needed
  - Decision: the developer creates an empty public repo on github.com and sets Settings → Pages → Source to "GitHub Actions"; Claude adds it as `origin` and pushes `main` (this step only)
  - Decision: the repository is https://github.com/RomanJany/procvicovani-matematika (created, empty)
  - Decision: commits use the GitHub noreply address (repo-local `user.email`); the author of the commits made before that is rewritten before the first push
  - Decision (review): only the deploy job gets `pages: write` and `id-token: write`; the build job runs `npm run lint` before the build; CI uses the Node major in `.nvmrc`; `npm run preview:pages` builds before serving the sub-path preview
- [x] Timed round: a Start button begins the round and the timer; after 10 correct answers the time shows in seconds with 2 decimals, and a new round can be started
  - Decision: the first button is labelled "Start"; the results page has a "Zkusit znovu" button that starts a new round
  - Decision: the menu item only opens the Malá násobilka screen; the Start button there starts the round and the timer
  - Decision: flow: choosing Malá násobilka shows a Start button; Start begins the round with the timer; after 10 correct answers a results page shows the time and "Zkusit znovu"
  - Decision: a `TimedRound` component wraps `PracticeLoop` and holds the phase, start time and count; `PracticeLoop` reports each correct answer through an `onCorrect` callback; `exercises.ts` shows `TimedRound`
  - Decision: during the round only the progress shows; it counts the problem being solved, from "1 / 10" to "10 / 10"; the time appears on the results page
  - Decision: the results are a screen of `TimedRound` at the same address (`#/nasobilka`), not their own route
  - Decision (review): a new round's first problem may repeat the last problem of the round before; "never twice in a row" holds within a round
  - Decision: the time is shown with a Czech decimal comma, e.g. "12,35 s" (`formatSeconds` in `src/lib/round.ts`)
- [x] Fraction answers and on-screen keypad
  - From an explore note: a fraction answer shows three boxes, the whole part and the numerator above the denominator, but is typed as one string like 1 2/3 (space moves on to the numerator, / to the denominator, and typing 3/7 with no whole part moves the 3 to the numerator; ⌫ goes back; − is allowed in front); an on-screen keypad with 0–9, −, space, /, ⌫ and Enter, because the app is used on phones and tablets too and their number keyboards often lack − and /, while a physical keyboard works the same; the only correct form is the reduced mixed number (1 2/3, not 5/3 or 1 4/6), so every answer has one exact spelling and the practice loop's rule carries over: what is typed turns red as soon as it can no longer become that spelling, and a correct answer moves on without Enter; answers are computed as exact fractions (a small `Fraction` type with gcd), never as floats
  - Decision: the on-screen keypad already goes under Malá násobilka in this step (digits, ⌫, Enter; −, space and / appear only for fraction answers); the three fraction boxes are first seen in the Division step
  - Decision: one key handler: a pure `applyKey(text, key)` in src/lib, called by both keydown and the keypad buttons; the boxes only display the parsed string, and the answer is always edited at the end (no cursor in the middle)
  - Decision: the fraction boxes and the parsing of typed text like 1 2/3 into its parts are built in this step too, though nothing shows them until Division
  - Decision: answers are spelled with the ASCII hyphen "-" as minus, the character the physical keyboard types; the keypad's − key types the same
  - Decision: the on-screen keypad shows only on touch devices (CSS `pointer: coarse`); computers with a mouse use the physical keyboard
  - Decision (Claude, autonomous run): the keypad's ⌫ and ↵ use the lucide icons Delete and CornerDownLeft, because the ↵ character rendered too small
  - Decision: exact fractions in src/lib/fraction.ts (`Fraction` = { num, den }, always reduced, den > 0, sign on num)
  - Review (autonomous run): fixed the keypad showing only for a coarse primary pointer (now `any-pointer: coarse`, matching `inputMode="none"`), the number row mapped by `event.code` (Caps Lock and the numpad + key), `makeFraction` rejecting non-whole numbers, and the caret kept at the end
  - Decision (Claude, autonomous run): the keypad shows whenever the device has any touch screen (`any-pointer: coarse`), replacing "only for a coarse primary pointer"
- [x] Division topic
  - Decision (Claude, autonomous run): menu entry "Dělení" at `/deleni`; about half the problems have a whole result; problems are written "45 : 6 ="
  - Decision (Claude, autonomous run): a `DivisionLoop` next to Practice loop for now, and `TimedRound` takes the loop to show, so the next step can pull the shared shape out of both
  - Review (autonomous run): fixed a running round carrying over when the address switched straight from one exercise to the other (the layout is now keyed by path)
  - From an explore note: a timed round of 10 problems like multiplication, dividend 1–100 and divisor 2–10, as a random mix where some results are whole (42 : 6 = 7) and some are fractions (45 : 6 = 7 1/2); the answer always uses the fraction answer boxes
- [x] Topic selection and exercise kinds
  - Decision (Claude, autonomous run): `fields(problem)` is a function, not a fixed list, so word problems can label answers by meaning; `check` returns one status per field (helper `checkEach`); `layout` 'inline' or 'stacked' says whether answers follow the problem on its line
  - Decision (Claude, autonomous run): one focusable answer box for the whole problem (no inputs); the next open answer becomes active when one is correct; Tab/Shift+Tab or a click pick another open answer, a correct one can't be picked; Enter clears the active answer
  - Decision (Claude, autonomous run): topics live in `src/topics/`, `problem.ts` is renamed `multiplication.ts`, the no-timer wrapper is `FreePractice` with a "Vyřešeno: N" counter, and the unused shadcn Input is removed
  - Review (autonomous run): fixed stale state between quick keys (the loop is now a reducer), the answer box announced as a group (now a textbox with the active answer's label), Tab and clicks reaching correct answers, list entries not type-checked per topic (`route()` helper), and the box backgrounds for dark mode; left as decided: focus stays on the answers, so the Menu button is mouse-only
  - Decision: moved after the Division topic, so the shared shape comes from two real topics (multiplication and division)
  - Decision: an `Exercise` interface: each topic is a data object with `generate(previous?)`, `render(problem)`, `fields` and `check(problem, inputs)`; one generic loop shows any topic, wrapped in `TimedRound` or a no-timer wrapper
  - From an explore note: a start screen picks the topic (multiplication, division, equations, systems of equations, word problems); the practice loop is generalized so each topic supplies its problem text, its answer fields and its correctness check (such as an `Exercise` with `fields` and `isCorrect`); multiplication and division keep the timed round of 10 problems, while equations, systems and word problems show one problem at a time with no timer; the roadmap title and intro then describe a general maths practice app, not only the multiplication table
- [x] Equations topic
  - Decision (Claude, autonomous run): menu entry "Rovnice" at `/rovnice`, without a timer (FreePractice); forms weighted simple 1 : linear 2 : both sides 2 : brackets 1 : fraction bar 1; whole solutions from −10 to 10 about 60 % of the time; minus shown as the long −
  - Decision (Claude, autonomous run): a hint under each equation says fractions go in as reduced mixed numbers (e.g. 3 1/2), since only that spelling counts
  - Review (autonomous run): fixed long equations not wrapping on narrow phones, fraction-bar equations whose solutions were always whole or too large (now built from the same solution mix), a misleading comment and a duplicated gcd; kept as decided: only the reduced mixed number counts
  - From an explore note: one linear equation at a time from a random mix of forms: ax + b = c (with the simpler x + 3 = 7 and 3x = 12), x on both sides (5x − 3 = 2x + 9), brackets (2(x + 3) = x + 10) and fractions in the equation (x/3 + 1 = 4, shown with a fraction bar); the solution is a random mix of positive and negative whole numbers and fractions with a denominator up to 10; equations are generated backwards: pick the solution first, then the coefficients (for a fraction p/q, make a − c in ax + b = cx + d a multiple of q so every number in the equation stays whole); a small formatter avoids 1x, 0x and + −5
- [x] Systems of equations topic
  - Decision (Claude, autonomous run): menu entry "Soustavy rovnic" at `/soustavy`, without a timer; the two equations joined by a brace; coefficients 1–5 for a whole value, otherwise 1–3 times (denominator up to 3) or 1–2 times its denominator
  - Review (autonomous run): fixed coefficients that were always ±denominator for denominators 7–10 and too large for halves, swapped rows counting as a new system, and the duplicated mixed-number hint (now `MixedNumberHint`)
  - From an explore note: one system of two linear equations at a time, answered in two labelled answers x and y (fraction answer boxes each), moving on when both are right; generated backwards: pick x and y first, then coefficients with a1·b2 − a2·b1 ≠ 0, then the right-hand sides (for a fractional x or y, pick its coefficients as multiples of its denominator so the right-hand sides stay whole); solutions are the same random mix as for equations
- [x] Word problems on joint work
  - Decision (Claude, autonomous run): menu entry "Slovní úlohy" at `/slovni-ulohy`, without a timer, one topic that mixes every template; the answer is labelled "Počet dní:" / "Počet hodin:" (genitive plural, right for any number) instead of a unit after the box; about half the answers are whole
  - Decision (Claude, autonomous run): the "how long would one take alone" question shows a whole together time, so its answer is whole too
  - Decision (Claude, autonomous run): the explore note's generation test is `npm run check:generators` (scripts/check-generators.mjs), run through Vite without a test framework and in CI before the build; it covers division, equations, systems and every word problem variant 1000 times
  - Review (autonomous run): fixed the story not being read by screen readers (aria-describedby), a possible crash when a context has no parameter sets for a question, the unused `aloneFromTogether`, the pool sentence "dopustí", and the missing repeatable generation test
  - From an explore note: each problem type is a template with the maths apart from the texts, one parameter list per variant and several contexts with their own Czech text (mistr a učeň, malíři, bazén a dva přívody, bagry, babička a vnučka, tiskárny); variants: both work from the start, one works alone for z days and then both (together days t = (a − z)·b / (a + b)), both start and then one leaves; questions: days working together, total days from the start, or how long one would take alone (unknown in the denominator, harder); parameter sets come from trying every a, b, z in the context's range and keeping results that are whole or a fraction with a denominator up to 10 (for one starts alone with a ≤ 20 and b ≤ 40 that is 135 whole and 1166 fractions); texts have only numbers and units as slots, worded so the unit forms are den/dny/dní or hodinu/hodiny/hodin (za 6 dní, pracuje 3 dny), with a plural helper on `Intl.PluralRules('cs')` and gender fixed in each context's text, e.g. „Mistr udělá zakázku sám za 6 dní, učeň sám za 12 dní. Nejdřív pracuje 3 dny jen mistr, potom pokračují oba společně. Kolik dní pracují společně?“ (2); a test generates every template 1000 times and checks the answer, the ranges and that the text has no NaN or undefined
- [x] More word problem types on the same template system
  - Decision (Claude, autonomous run): three new templates mixed into Slovní úlohy equally with joint work: ages (older by, times older now and later), motion (towards each other, catching up; time or distance) and counting (heads and legs, tickets); answers labelled by meaning ("Jana:" … "let", "Dospělí:", "Počet km:"); whole-only answers use the whole keypad and hide the mixed-number hint
  - Review (autonomous run): fixed "ujede" for walkers (now "ujde"), grandparents over 100 in the future, distances up to 1200 km (now at most 400/120/30 km with digit grouping), ordinary spaces in the counting texts, catch-up times below half an hour or in sevenths to ninths, equal speeds, and the generator check not covering the new nouns and limits
  - From an explore note: age and more/less (Petr je o 3 roky starší než Jana, dohromady mají 27 let) and motion (two trains towards each other, catching up) as equations, heads and legs (slepice a králíci) and tickets for adults and children as systems; answer fields are labelled by meaning (Jana: ___ let), not x and y; numbers are generated backwards from realistic answers
- [ ] A theme switch changes between light and dark
  - From a note (noted during: Menu step)

## Open questions

## Notes
