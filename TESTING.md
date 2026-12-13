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

### The menu heading on a phone
- Start: the menu on a phone (or a window about 375 px wide)
- Steps: just look
- Expected: "Procvičování matematiky" wraps onto two lines, and both lines are centred above the buttons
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
- Expected: "1 / 10" above a problem, the answer box highlighted; the clock starts now
- Last tested: never

### Counter shows the problem being solved
- Start: a round just started ("1 / 10")
- Steps: answer problems correctly one by one
- Expected: after each correct answer the counter goes up by one: "2 / 10", "3 / 10" … and shows "10 / 10" on the last problem; wrong digits don't change it
- Last tested: never

### Results after 10 correct answers
- Start: a round at "10 / 10"
- Steps: answer the last problem correctly
- Expected: the problem and answer box disappear; "Hotovo!" and "Čas: X,XX s" with a decimal comma and two decimals, about as long as the round took; a "Zkusit znovu" button, not focused, so a stray Enter does nothing
- Last tested: never

### Zkusit znovu starts a new round
- Start: the results screen
- Steps: click "Zkusit znovu"
- Expected: a fresh round at "1 / 10" with the answer box highlighted; the next result times only this round
- Last tested: never

### Leaving mid-round
- Start: a round at, say, "4 / 10"
- Steps: click "Menu", then open Malá násobilka again
- Expected: the Start button, not the old round; nothing from the left round is shown
- Last tested: never

## Division
### Dělení opens with Start and a timed round
- Start: the menu
- Steps: click "Dělení", then Start
- Expected: a problem "dividend : divisor =" with the divisor from 2 to 10 and the dividend from 1 to 100, the counter "1 / 10", and the fraction boxes to its right (a whole-part box, and a numerator over a denominator) with the whole-part box highlighted; after 10 correct answers "Hotovo!" with the time and "Zkusit znovu"
- Last tested: never

### A fraction result is typed with space and slash
- Start: Dělení running with a fraction result, e.g. 65 : 8 (= 8 1/8)
- Steps: press 8, space, 1, /, 8
- Expected: 8 goes into the whole-part box; the space moves the highlight to the numerator, where 1 goes; / moves it to the denominator, where the 8 completes the answer and the next problem appears without Enter
- Last tested: never

### A whole result and a result below 1
- Start: Dělení running
- Steps: for a whole result such as 42 : 6, type 7; for a result below 1 such as 5 : 6, type 5, /, 6
- Expected: 7 alone is correct and moves on; 5/6 goes into the numerator and denominator with the whole-part box left empty, and moves on
- Last tested: never

### Only the reduced mixed number counts
- Start: Dělení running with 45 : 6 (= 7 1/2)
- Steps: type 4 (as if starting 45/6); press Enter; type 7, space, 3
- Expected: 4 turns red right away, because the answer must be written as 7 1/2; Enter clears it; 7 stays black, and 3 in the numerator turns red
- Last tested: never

### Minus, double space and a second slash are ignored where they don't fit
- Start: Dělení running with 45 : 6 (= 7 1/2)
- Steps: type 7, -, space, space, /, /
- Expected: the minus after a digit, the second space and the slash right after a space type nothing; the answer shows 7 in the whole-part box with the numerator highlighted
- Last tested: never

## Equations
### Rovnice opens without a timer
- Start: the menu
- Steps: click "Rovnice"
- Expected: no Start button; "Vyřešeno: 0", an equation in x, and below it "x =" with the fraction boxes, the whole-part box highlighted; the keypad on touch devices has the − ␣ / row
- Last tested: never

### Solving moves on and counts
- Start: Rovnice open, e.g. with 10(x − 9) = 5x − 130 (x = −8)
- Steps: type -, 8
- Expected: the minus appears in front of the boxes and 8 in the whole-part box; right away a new equation appears and the counter shows "Vyřešeno: 1"; there is no time and no end
- Last tested: never

### A fraction solution
- Start: Rovnice open with an equation such as 5x = −3 (x = −3/5)
- Steps: type -, 3, /, 5
- Expected: the 3 goes into the numerator (the whole-part box stays empty), the 5 into the denominator, and a new equation appears
- Last tested: never

### Equations look like a textbook
- Start: Rovnice open
- Steps: solve or skip through about 30 equations (Enter clears, Menu and back gives new ones)
- Expected: a mix of ax + b = c, x + b = c, ax = c, x on both sides, brackets like 2(x + 3) = x + 10 and fraction bars like x/3 + 1 = 4; never "1x", "0x", "+ −5" or a fraction that could be reduced, like 2x/4; minus signs are the long −
- Last tested: never

## Systems of equations
### Soustavy rovnic shows two equations and two answers
- Start: the menu
- Steps: click "Soustavy rovnic"
- Expected: "Vyřešeno: 0", two equations in x and y joined by a brace on the left, the mixed-number hint, and "x =" and "y =" each with fraction boxes; the x answer is highlighted
- Last tested: never

### A correct answer hands over, both correct moves on
- Start: Soustavy rovnic open, e.g. x + 8y = −34 and −2x − 2y = 5 (x = 2, y = −4 1/2)
- Steps: press Tab; type -, 4, space, 1, /, 2; then type 2
- Expected: Tab highlights y; once y is −4 1/2 the highlight goes back to x by itself; typing 2 there shows a new system and "Vyřešeno: 1"
- Last tested: never

### Picking an answer and clearing only that one
- Start: Soustavy rovnic open with something typed in both x and y, both wrong
- Steps: click the x answer, press Enter; then Shift+Tab, press Enter
- Expected: the click highlights x and Enter clears only x; Shift+Tab highlights y and Enter clears only y
- Last tested: never

### A correct answer can't be picked again
- Start: Soustavy rovnic open with x already correct and y empty
- Steps: click the x answer, then press Tab
- Expected: the highlight stays on y both times, so the correct x can't be changed by mistake
- Last tested: never

### Soustavy rovnic shows a mix of systems
- Start: Soustavy rovnic open
- Steps: look at about 20 systems (solve them, or go to the menu and back)
- Expected: only whole numbers in the equations; never "1x", "0y" or "+ −5"; minus signs are the long −; the coefficients vary, not always the same size in both rows; the same system never comes twice in a row, also not with its rows swapped
- Last tested: never

## Word problems
### Choosing one type of slovní úloha
- Start: the menu
- Steps: open Slovní úlohy; press "Věk"; solve a few problems; reload the page; press "Počty", then "Vše"
- Expected: the menu still has one "Slovní úlohy" entry; its screen shows "Vše · Společná práce · Věk · Pohyb · Počty" with "Vše" filled; after "Věk" the address ends with `#/slovni-ulohy/vek`, the tab says "Slovní úlohy: Věk", "Věk" is filled, "Vyřešeno" starts from 0 and every problem is an age problem; the reload keeps "Věk"; "Počty" gives only slepice a králíci (pštrosi a ovce, auta a motorky) and tickets; "Vše" mixes all kinds again; after each switch you can type the answer right away
- Last tested: never

### The type row on a phone
- Start: a phone (or a window about 375 px wide), Slovní úlohy
- Steps: just look at the top of the page
- Expected: the row of types sits below the Menu and theme buttons, wraps onto two lines without running off the screen, and nothing overlaps
- Last tested: never

### Slovní úlohy shows a story and a labelled answer
- Start: the menu
- Steps: click "Slovní úlohy"
- Expected: "Vyřešeno: 0", a Czech story about two workers (or machines, or pool inlets) and a question, the mixed-number hint, and an answer labelled "Počet dní:" or "Počet hodin:" with fraction boxes
- Last tested: never

### A joint-work answer
- Start: Slovní úlohy with, e.g., "Nová tiskárna vytiskne letáky sama za 7 hodin, stará tiskárna sama za 9 hodin. Nejdřív tiskne 1 hodinu jen nová tiskárna, potom se zapne i stará. Za kolik hodin od začátku jsou letáky vytištěné?" (= 4 3/8)
- Steps: type 4, space, 3, /, 8
- Expected: the next word problem appears and "Vyřešeno: 1"
- Last tested: never

### The texts read correctly
- Start: Slovní úlohy open
- Steps: go through about 20 problems
- Expected: all six stories and all question kinds turn up (together from the start, one starts alone, one leaves, how long one would take alone); numbers and units agree in Czech ("1 den", "3 dny", "5 dní", "1 hodinu", "2 hodiny", "6 hodin") and never split across two lines; no "NaN" or "undefined"; the faster one (mistr, velký bagr, babička, nová tiskárna) is always faster
- Last tested: never

### Age, motion and counting problems
- Start: Slovní úlohy open
- Steps: go through about 30 problems, solving a few of each kind
- Expected: besides joint work there are age problems ("Petr je o 3 roky starší než Jana…", "Otec je třikrát starší než syn…") with two answers labelled by name and "let" after them; motion problems (towards each other, catching up) asking "Počet hodin:" or "Počet km:"; and heads-and-legs or ticket problems with two answers such as "Slepice:" and "Králíci:" or "Dospělí:" and "Děti:"; amounts like "6 460 Kč" have a digit space; numbers and units never split across lines
- Last tested: never

### Two answers in a word problem
- Start: Slovní úlohy with a ticket problem, e.g. 43 people, 220 Kč and 100 Kč, 6 460 Kč in total (18 adults, 25 children)
- Steps: type 18, then 25
- Expected: after 18 the highlight moves to "Děti:" by itself; after 25 the next problem appears and the counter goes up; no mixed-number hint and no − ␣ / keypad row for whole answers like these
- Last tested: never

### Nápověda shows one hint per press
- Start: Slovní úlohy with an "o d let starší" problem, e.g. "Petr je o 6 let starší než Jana. Dohromady je jim 26 let." (reload until one appears)
- Steps: press Nápověda three times
- Expected: each press adds one numbered line under the story: "1. Řekněme, že Jana má x let.", "2. Petr je o 6 let starší, má tedy x + 6 let.", "3. Dohromady je jim 26 let: x + (x + 6) = 26"; after the third the button is gone; no hint gives the ages themselves
- Last tested: never

### Nápověda for a "kolikrát starší" problem
- Start: Slovní úlohy with a problem like "Otec je čtyřikrát starší než syn. Za 18 let bude jen dvakrát starší." (reload until one appears)
- Steps: press Nápověda four times
- Expected: "1. Řekněme, že syn má x let.", "2. Otec je čtyřikrát starší, má tedy 4x let.", "3. Za 18 let bude mít syn x + 18 let a otec 4x + 18 let.", "4. Pak bude otec dvakrát starší: 4x + 18 = 2(x + 18)"; "otec", "maminka", "dědeček" and "babička" are lowercase inside the hints; after the fourth the button is gone
- Last tested: never

### Hint maths stays on one line on a phone
- Start: a phone (or a narrow window), Slovní úlohy with an age problem
- Steps: show all its hints
- Expected: a line may wrap between words of the text, but never inside the maths: "x + 18 let" and "4x + 18 = 2(x + 18)" each stay whole; a joint work equation with fractions such as "x/9 + (x − 7)/33 = 1" moves to the next line as a whole when it doesn't fit after the text, and stays after the text on a wide screen
- Last tested: never

### Answer boxes fit on a phone
- Start: a phone (or a window about 375 px wide), Slovní úlohy with a joint work ("Počet dní:") or motion time ("Počet hodin:") problem
- Steps: just look, then type the answer
- Expected: the label stays on one line, the fraction boxes sit centred below it, and nothing runs past the right edge; two-answer problems such as "Jana: … let  Petr: … let" and Soustavy rovnic ("x =", "y =") keep the label next to the boxes; on a wide screen every label stays next to its boxes
- Last tested: never

### Nápověda keeps the answers focused
- Start: Slovní úlohy with an "o d let starší" problem
- Steps: press Nápověda, then type the first answer on the keyboard (or tap the keypad on a phone)
- Expected: the answer box keeps its highlight after the press, and the digits go straight into it
- Last tested: never

### The next problem starts without hints
- Start: Slovní úlohy with an "o d let starší" problem and some hints shown
- Steps: solve it
- Expected: "Vyřešeno" goes up as usual, and the next problem shows no hints; if it is an "o d let starší" problem again, only the Nápověda button
- Last tested: never

### Every word problem has a Nápověda
- Start: Slovní úlohy
- Steps: go through about 20 problems of all kinds (joint work, ages, motion, counting) and show all hints of a few
- Expected: each has a Nápověda button; the last hint (or the last two for slepice a králíci and tickets) is the equation or system with the story's numbers; no hint gives the answers themselves
- Last tested: never

### Nápověda for joint work
- Start: Slovní úlohy with a problem like "Mistr udělá zakázku sám za 9 dní, učeň sám za 33 dní. Nejdřív pracuje 7 dní jen mistr…" asking for the days from the start
- Steps: press Nápověda four times
- Expected: "1. Řekněme, že od začátku do konce to trvá x dní.", "2. Mistr celých x dní: x/9 zakázky.", "3. Učeň jen x − 7 dní: (x − 7)/33 zakázky.", "4. Spolu je to celá práce, tedy 1: x/9 + (x − 7)/33 = 1", with each fraction drawn with a fraction bar; on a phone a line breaks only at spaces, so "x/9" and the "." or word right after a fraction stay together; the answer 8 4/7 is then accepted
- Last tested: never

### Nápověda for motion and counting
- Start: Slovní úlohy with a motion problem (two towards each other, or catching up) and later a slepice a králíci or ticket problem
- Steps: show all hints of each
- Expected: towards: "Řekněme, že se vlaky potkají za x hodin.", each one's distance as 110x km and 90x km, then 110x + 90x = 200; catching up: the slower one's x + 2 hodin, then "V místě dohonění mají oba za sebou stejnou vzdálenost: 14x = 6(x + 2)" ("obě" for nákladní and osobní auto); a "Kolik kilometrů" question adds "Až vypočítáš x, … ujede 120x km."; slepice a králíci: x + y = 29 and 2x + 4y = 76; tickets: x + y = 19 and 180x + 130y = 3 120
- Last tested: never

## Answer typing (Malá násobilka)
### Page opens with a problem and the answer ready
- Start: open Malá násobilka from the menu and press Start
- Steps: just look, and type a digit without clicking anywhere
- Expected: a problem "a × b =" with both numbers from 2 to 10, and the answer box to its right on the same line, highlighted; the digit appears in the box, because the answer has the focus
- Last tested: never

### The answer stays focused after a click elsewhere
- Start: the app open with a problem showing
- Steps: click an empty spot on the page, then on the problem text, then type a digit each time without clicking the answer box
- Expected: each digit appears in the answer box, which stays highlighted
- Last tested: never

### Only digits can be typed
- Start: the app open with a problem showing
- Steps: type letters, a minus sign, a dot, a comma, a space; then press Ctrl+V with "12" copied
- Expected: letters and symbols don't appear, and the paste doesn't either: only digit keys (and the keypad) type
- Last tested: never

### Czech number-row keys type digits
- Start: the app open with a problem showing, on a Czech keyboard layout
- Steps: answer with the number row without Shift, e.g. for 3 × 6 press the keys 1 and 8 (they type "+" and "á")
- Expected: "1" and then "8" appear, and the next problem comes up; the numpad, Shift + number row and the number row with Caps Lock on work too, while the numpad's + key types nothing
- Last tested: never

### New digits always go at the end
- Start: the app open with "25" typed (a wrong answer)
- Steps: click between 2 and 5 (or press Left once), then press the 3 key; then press Backspace twice
- Expected: there is no caret to move, and the 3 goes at the end, giving "253"; each Backspace removes the last digit, leaving "2"
- Last tested: never

### Correct answer moves on without Enter
- Start: the app open with a problem showing, e.g. 8 × 2
- Steps: type the correct answer digit by digit (1, then 6)
- Expected: after the first digit the answer box shows "1" with a normal border; right after the last digit a new problem appears and the answer box is empty and still highlighted; no Enter needed
- Last tested: never

### Wrong digit turns the digits red right away
- Start: the app open with a problem showing, e.g. 7 × 9 (= 63)
- Steps: type 5
- Expected: the typed digit turns red at once, without waiting for a second digit, while the answer box's border stays grey; typing 6 instead keeps the digit black, and 64 turns the digits red
- Last tested: never

### Enter clears the answer
- Start: the app open with some digits typed, red or not
- Steps: press Enter
- Expected: the answer box is empty; the same problem stays, and the next digit typed is black again unless it's wrong
- Last tested: never

### At most 3 digits
- Start: the app open with a problem showing
- Steps: type 9999
- Expected: the answer box shows "999" in red
- Last tested: never

### The same problem never comes twice in a row
- Start: the app open with a problem showing, e.g. 3 × 4
- Steps: answer correctly many times in a row, watching each next problem
- Expected: the next problem is never the same as the previous one, also not with the numbers swapped (4 × 3 never follows 3 × 4); a problem may come back later
- Last tested: never

## Keypad
### Keypad starts shown only on touch devices
- Start: a browser where the keypad was never shown or hidden (or after clearing the site's data); open Malá násobilka and press Start, once on a computer with only a mouse, once on a phone or tablet, and once on a laptop with a touch screen
- Steps: just look below the problem
- Expected: on the mouse-only computer only a "Zobrazit klávesnici" button shows under the answer; on the phone, tablet and touch-screen laptop a "Skrýt klávesnici" button with a keypad 1 2 3 / 4 5 6 / 7 8 9 / ⌫ 0 ↵ below it appears, and the phone's own keyboard doesn't open
- Last tested: never

### Until a choice, the keypad follows the device
- Start: a laptop with a detachable or connectable touch screen (or the browser's device emulation), the site's data cleared, Rovnice open with no keypad
- Steps: connect the touch screen (or switch the emulation to a phone); then press "Skrýt klávesnici" and disconnect and reconnect it
- Expected: the keypad appears by itself when the touch screen arrives; after hiding it, connecting the touch screen again no longer shows it
- Last tested: never

### Showing and hiding the keypad is remembered
- Start: a computer, Malá násobilka running with the keypad hidden
- Steps: press "Zobrazit klávesnici", tap 9 and 0 on the keypad for 10 × 9; reload the page and open Rovnice; press "Skrýt klávesnici"; open Slovní úlohy
- Expected: the keypad appears and the button reads "Skrýt klávesnici"; the tapped digits go into the answer, which keeps its highlight; after the reload Rovnice shows the keypad (with − ␣ /); after hiding, Slovní úlohy shows only "Zobrazit klávesnici"; the same holds on a phone, where a hidden keypad means nothing can be typed until it's shown again
- Last tested: never

### Keypad types the answer
- Start: a phone or tablet with a problem showing, e.g. 3 × 5
- Steps: tap 2; tap ⌫; tap 1, then ↵; tap 1, then 5
- Expected: "2" appears in red; ⌫ removes it; ↵ clears the "1"; after 1 and 5 the next problem appears with an empty answer box and the counter goes up
- Last tested: never

### Tapping the keypad keeps focus on the answer
- Start: a phone or tablet with a problem showing
- Steps: tap several keypad keys, then type on a connected physical keyboard if there is one
- Expected: the tapped key never stays highlighted as focused, the answer box keeps its highlight, and physical typing still goes into it
- Last tested: never

### Switching straight to another exercise mid-round
- Start: Malá násobilka running at "5 / 10"
- Steps: change the address to #/deleni (type it, or jump there in the browser history)
- Expected: Dělení shows its Start button; nothing from the násobilka round carries over
- Last tested: never

## Theme
### The first visit follows the system
- Start: a browser that never opened the app, with the system set to dark (then again set to light)
- Steps: open the app
- Expected: the app is dark (or light) like the system, with no flash of the other theme; the button in the top-right corner shows a sun in the dark theme and a moon in the light one
- Last tested: never

### Switching the theme and remembering it
- Start: any screen
- Steps: click the button in the top-right corner; reload the page
- Expected: the whole page switches theme at once, answer boxes and keypad included; after the reload the chosen theme stays
- Last tested: never

### The theme button doesn't take the focus
- Start: an exercise with a problem showing
- Steps: click the theme button, then type a digit
- Expected: the digit goes into the answer, which stays highlighted
- Last tested: never

### Following the system and other tabs
- Start: a browser where no theme was chosen yet, with the app open in two tabs
- Steps: switch the system between light and dark; then click the theme button in one tab and look at the other
- Expected: while nothing is chosen, both tabs follow the system right away; after the click, the other tab switches to the chosen theme too, and from then on the system no longer changes it
- Last tested: never

