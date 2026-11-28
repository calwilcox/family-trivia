# Family Trivia

Trivia for family game night. One shared screen (TV or laptop) shows the questions, and everyone answers on their own phone.

Categories: Literature, Film, Pop Culture, History, Geography, and Sports (basketball and football). There are 164 questions, aimed at a smart crowd: not trivial, not obscure. Literature runs from Dickens, Tolkien and Dostoevsky to Austen, the Brontës, Fitzgerald, Faulkner, Orwell and Hugo.

**A round** has 25 questions by default: 6 literature, 5 film, 5 pop culture, and 3 each of history, geography and sports. They're spread so no category comes up twice in a row, and a round takes about 25 minutes. Turn off **Weighted mix** in the lobby for an even 4 per category.

**Questions never repeat.** Every question shown in a real game is saved to `played.json`, so it won't come back in later rounds, even after you restart the server. The lobby shows how many unplayed questions are left in each category. The bank holds about 5 rounds. Delete `played.json` to start fresh. Games with simulated players (test mode) aren't recorded. The first bank, played on Thanksgiving 2026, is retired in `archive/`; no question here reuses a fact from it.

Four kinds of question, mixed together (about a third of each game is one of the last three):

- **Multiple choice:** pick one of four.
- **Who wrote it?:** a famous line, and you name the author (or the film).
- **Closest number wins:** type a number on your phone, such as a year, a height, or a count.
- **Put them in order:** drag four items into order on your phone, such as earliest first or largest first, then tap **Lock in order**.

The look is editorial and literary: Garamond type on white, with deliberate pops of color. Each category has its own jewel tone, answers have colored letter tiles, and the lobby is a crimson title page. Questions are numbered in roman numerals, and the standings are set like a table of contents.

## Run it

```bash
npm install
npm start
```

The terminal prints three addresses:

- **TV / host screen:** `http://localhost:3030/host`. Open this on the laptop and mirror or cast it to the TV.
- **Phones join at:** `http://<your-mac's-ip>:3030`. The lobby shows a QR code, so people just scan it.
- **Host from another device:** a `/host?key=…` link, if the host screen runs somewhere other than the Mac running the server.

Phones must be on the **same Wi-Fi** as the Mac. The first time you run it, macOS may ask whether to allow incoming connections for `node`. Click **Allow**.

## Try it by yourself (test mode)

```bash
npm test
```

This starts the game with 5 simulated players (Austen, Brontë, Melville…) and opens `http://localhost:3030/test` in your browser. That page shows the TV screen and a phone side by side, so you can play a whole game alone. The simulated players answer at random times and get roughly half the questions right.

The test page has buttons to:

- add or remove simulated players
- add a second phone
- reset everything: players, scores, and the questions seen while testing (your real play history stays)

**Open TV screen ↗** opens the host view in its own tab. While a normal `npm start` game is running, `/test` also works, but only on the Mac running the server.

Tip: in the lobby, set **Seconds to answer** to 8 to move through questions quickly.

## Playing

1. Everyone scans the QR code and enters a name.
2. On the host screen, pick the categories, the number of questions per category, the seconds to answer, and whether to use the weighted mix. Then press **Begin**.
3. Each question reveals once everyone has answered or time runs out. Press **Space** (or →, or **Next question**) to continue. Number and order questions get 10 extra seconds. If time runs out after you've typed a number or rearranged the list but before you lock it in, your phone submits it for you.
4. Scoring:
   - **Multiple choice and quotes:** 500 for a right answer, plus up to 500 more for answering fast.
   - **Closest number:** up to 1,000 points, more the closer you are. An exact answer earns 1,250, and the closest guess in the room gets +200.
   - **Order:** 250 for each item in the right place, so a perfect order earns 1,000.
   - Three right in a row earns a ✦ by your name.
5. At the end, **Another round** keeps the same players and uses questions nobody has played yet.

Other details:

- People can join partway through.
- If a phone sleeps, it reconnects without losing its score.
- Click a name in the lobby to remove that player.
- **End game** jumps straight to the podium.

## Adding questions

Edit `questions.js`. There's one helper for each kind of question:

```js
// Multiple choice: category, question, right answer, three wrong answers
q('History', 'Which city was the first U.S. capital under the Constitution?', 'New York City', 'Philadelphia', 'Boston', 'Baltimore'),

// Who wrote it: category, prompt, the quote, right answer, three wrong answers
quote('Literature', 'Who wrote it?', 'Call me Ishmael.', 'Herman Melville', 'Nathaniel Hawthorne', 'Mark Twain', 'Jack London'),

// Closest number: category, question, answer, scale, unit
// (scale = how far off earns zero; leave the unit off for years)
num('History', 'In what year did the Titanic sink?', 1912, 30),
num('Geography', 'How tall is Mount Everest, in feet?', 29032, 8000, 'feet'),

// Order: category, question, direction, then four [item, detail] pairs in the CORRECT order
order('Pop Culture', 'Put these films in order of release.', 'Earliest first',
  ['The Wizard of Oz', '1939'], ['Psycho', '1960'], ['Jaws', '1975'], ['Titanic', '1997']),
```

Answer and item order are shuffled on screen. To add a new category, add its name to `CATEGORIES` and a weight to `WEIGHTS`, and give it a color in `CAT_COLORS` in `public/host.html` and `public/play.html`.

## Troubleshooting

- **Phones can't load the page:** check that they're on the same Wi-Fi network. Guest networks often block devices from reaching each other, so use the main network.
- **Port in use:** run `PORT=4000 npm start`.
- **Wrong IP in the QR code** (for example, with a VPN on): run `JOIN_URL=http://192.168.1.50:3030 npm start`.
