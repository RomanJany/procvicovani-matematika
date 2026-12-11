# Testing

## Published site
### The site works on GitHub Pages
- Start: https://romanjany.github.io/procvicovani-matematika/ after a push to `main` (the Actions run "Deploy to GitHub Pages" has finished)
- Steps: look at the menu and the tab icon; open Malá násobilka, press Start and answer a problem; reload the page on `#/nasobilka`
- Expected: the styled menu with the Geist font and the tab icon; the exercise works as on the dev server; the reload stays on Malá násobilka (back at its Start button) instead of a 404
- Last tested: never

## Menu
### Menu shows the exercises
- Start: open the app (`npm run dev`, http://localhost:5173)
- Steps: just look
- Expected: the heading "Procvičování matematiky" and a big "Malá násobilka" button below it; the browser tab says "Procvičování matematiky"
- Last tested: never

### Choosing Malá násobilka opens it
- Start: the menu
- Steps: click "Malá násobilka"
- Expected: the address ends with `#/nasobilka` and the tab says "Malá násobilka"; a "Menu" button in the top-left corner and a big "Start" button in the middle
- Last tested: never

### Menu button and browser Back
- Start: Malá násobilka open from the menu
- Steps: click "Menu"; then press the browser's Back button
- Expected: "Menu" shows the menu again; Back returns to Malá násobilka with its Start button
- Last tested: never

### Unknown address goes to the menu
- Start: any page of the app
- Steps: change the address to end with `#/neexistuje` and press Enter
- Expected: the menu shows and the address ends with `#/`
- Last tested: never

## Timed round
### Start begins the round
- Start: open Malá násobilka from the menu
- Steps: click "Start" (or press Enter, since Start is focused)
- Expected: "1 / 10" above a problem, the input focused; the clock starts now
- Last tested: never

### Counter shows the problem being solved
- Start: a round just started ("1 / 10")
- Steps: answer problems correctly one by one
- Expected: after each correct answer the counter goes up by one: "2 / 10", "3 / 10" … and shows "10 / 10" on the last problem; wrong digits don't change it
- Last tested: never

### Results after 10 correct answers
- Start: a round at "10 / 10"
- Steps: answer the last problem correctly
- Expected: the problem and input disappear; "Hotovo!" and "Čas: X,XX s" with a decimal comma and two decimals, about as long as the round took; a "Zkusit znovu" button, not focused, so a stray Enter does nothing
- Last tested: never

### Zkusit znovu starts a new round
- Start: the results screen
- Steps: click "Zkusit znovu"
- Expected: a fresh round at "1 / 10" with the input focused; the next result times only this round
- Last tested: never

### Leaving mid-round
- Start: a round at, say, "4 / 10"
- Steps: click "Menu", then open Malá násobilka again
- Expected: the Start button, not the old round; nothing from the left round is shown
- Last tested: never

## Practice loop
### Page opens with a problem and the input ready
- Start: open Malá násobilka from the menu and press Start
- Steps: just look, and type a digit without clicking anywhere
- Expected: a problem "a × b =" with both numbers from 2 to 10, and the input to its right on the same line; the digit appears in the input, because the input is focused
- Last tested: never

### Input stays focused after a click elsewhere
- Start: the app open with a problem showing
- Steps: click an empty spot on the page, then on the problem text, then type a digit each time without clicking the input
- Expected: each digit appears in the input; the input never loses focus
- Last tested: never

### Only digits can be typed
- Start: the app open with a problem showing
- Steps: type letters, a minus sign, a dot, a comma, a space; then paste "1a2" into the input
- Expected: letters and symbols don't appear; the paste leaves only "12"
- Last tested: never

### Czech number-row keys type digits
- Start: the app open with a problem showing, on a Czech keyboard layout
- Steps: answer with the number row without Shift, e.g. for 3 × 6 press the keys 1 and 8 (they type "+" and "á")
- Expected: "1" and then "8" appear, and the next problem comes up; the numpad and Shift + number row work too
- Last tested: never

### A blocked character doesn't move the cursor
- Start: the app open with "25" typed (a wrong answer)
- Steps: click between 2 and 5 (or press Left once), type a letter, then press the 3 key
- Expected: the letter doesn't appear and the cursor stays between 2 and 5; the 3 goes there, giving "235"
- Last tested: never

### Correct answer moves on without Enter
- Start: the app open with a problem showing, e.g. 8 × 2
- Steps: type the correct answer digit by digit (1, then 6)
- Expected: after the first digit the input shows "1" with a normal border; right after the last digit a new problem appears and the input is empty and still focused; no Enter needed
- Last tested: never

### Wrong digit turns the digits red right away
- Start: the app open with a problem showing, e.g. 7 × 9 (= 63)
- Steps: type 5
- Expected: the typed digit turns red at once, without waiting for a second digit, while the input's border stays grey; typing 6 instead keeps the digit black, and 64 turns the digits red
- Last tested: never

### Enter clears the input
- Start: the app open with some digits typed, red or not
- Steps: press Enter
- Expected: the input is empty; the same problem stays, and the next digit typed is black again unless it's wrong
- Last tested: never

### At most 3 digits
- Start: the app open with a problem showing
- Steps: type 9999
- Expected: the input shows "999" in red
- Last tested: never

### The same problem never comes twice in a row
- Start: the app open with a problem showing, e.g. 3 × 4
- Steps: answer correctly many times in a row, watching each next problem
- Expected: the next problem is never the same as the previous one, also not with the numbers swapped (4 × 3 never follows 3 × 4); a problem may come back later
- Last tested: never
