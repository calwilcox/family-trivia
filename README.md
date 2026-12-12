# Family Trivia

Games for family game night. One shared screen (TV or laptop) shows the game, and everyone plays on their own phone. Pick the game in the lobby:

- **Trivia:** questions on the TV, answers on your phone.
- **Sketchbook:** one person draws on their phone, the drawing appears on the TV, and everyone else types guesses. [More below.](#sketchbook-the-drawing-game)
- **Kids' Sketchbook:** the same game for young children. Every word comes with a picture, and guessers tap a picture instead of typing. [More below.](#kids-sketchbook-drawing-for-little-ones)
- **Repartee:** everyone writes funny answers to fill-in-the-blank prompts, the answers face off on the TV, and the room votes. [More below.](#repartee-the-funny-answers-game)
- **Ledger:** an escape room the whole room plays together. Locked in Scrooge's counting house on Christmas Eve, you open five locks with clues split across everyone's phones. Christmas edition only, for now. [More below.](#ledger-the-escape-room)

Under the chosen game, choose an **edition**: your family's own (named in `config.js`; *Whitney* here), **General** or **❄ Christmas**. [More below.](#general-edition)

Categories: Literature, Film, Pop Culture, History, Geography, and Sports (basketball and football). There are 164 questions, aimed at a smart crowd: not trivial, not obscure. Literature runs from Dickens, Tolkien and Dostoevsky to Austen, the Brontës, Fitzgerald, Faulkner, Orwell and Hugo.

**A round** has 25 questions by default: 6 literature, 5 film, 5 pop culture, and 3 each of history, geography and sports. They're spread so no category comes up twice in a row, and a round takes about 19 minutes. Turn off **Weighted mix** in the lobby for an even 4 per category.

**Questions never repeat.** Every question shown in a real game is saved to `played.json`, so it won't come back in later rounds, even after you restart the server. The lobby shows how many unplayed questions are left in each category. The bank holds about 5 rounds. Delete `played.json` to start fresh. Games with simulated players (test mode) aren't recorded. The first bank, played on Thanksgiving 2026, is retired in `archive/`; no question here reuses a fact from it.

Four kinds of question, mixed together (about a third of each game is one of the last three):

- **Multiple choice:** pick one of four.
- **Who wrote it?:** a famous line, and you name the author (or the film).
- **Closest number wins:** type a number on your phone, such as a year, a height, or a count.
- **Put them in order:** drag four items into order on your phone, such as earliest first or largest first, then tap **Lock in order**.

The look is editorial and literary: Garamond type on white, with deliberate pops of color. Each category has its own jewel tone, answers have colored letter tiles, and the lobby is a crimson title page. Questions are numbered in roman numerals, and the standings are set like a table of contents.

## Run it

Sharing this with friends? Point them to [SETUP.md](SETUP.md): Claude does the setup for them, and `CLAUDE.md` tells it how to run and customize the game.

```bash
npm install
npm start
```

The terminal prints three addresses:

- **TV / host screen:** `http://localhost:3030/host`. Open this on the laptop and mirror or cast it to the TV.
- **Phones join at:** `http://<your-mac's-ip>:3030`. The lobby shows a QR code, so people just scan it. The lobby keeps to the essentials: the QR code, who has joined, the list of games (the chosen one opens to show its editions), and **Begin**. The game's settings (categories, timers, turns) are under **Options**.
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
3. Each question reveals once everyone has answered or time runs out. The answer stays up for 6 seconds (8 for number and order questions, which have more to read), then the standings, then the next question, all without a click. Press **Space** (or →, or **Next question**) to skip ahead. Number and order questions get 10 extra seconds to answer. If time runs out after you've typed a number or rearranged the list but before you lock it in, your phone submits it for you.
4. Scoring:
   - **Multiple choice and quotes:** 500 for a right answer, plus up to 500 more for answering fast.
   - **Closest number:** up to 1,000 points, more the closer you are. An exact answer earns 1,250, and the closest guess in the room gets +200.
   - **Order:** 250 for each item in the right place, so a perfect order earns 1,000.
   - Three right in a row earns a ✦ by your name.
5. At the end, **Another round** keeps the same players and uses questions nobody has played yet.

**Standings between turns.** After each trivia question, each Sketchbook drawing, and each of the first two Repartee rounds, the TV shows the standings. The board starts in the old order, shows each player's points, then re-sorts while the scores count up, with ▲/▼ for anyone who moved. Each phone shows that player's place, how far they moved, and who is just ahead or behind. Trivia standings move on after 6 seconds, Sketchbook after 9, and Repartee after 15. Space skips ahead. After the last question, drawing or round, the game goes straight to the podium.

Other details:

- People can join partway through.
- If a phone sleeps, it reconnects without losing its score.
- Click a name in the lobby to remove that player.
- **Pause** (top right of the TV, or the **P** key) stops every clock: the question timer, the countdown to the next screen, and the simulated players. The TV and every phone say *Paused* until you press **Resume**, **P** or **Space**, and the game picks up exactly where it stopped. Answers can't be sent while paused.
- **End game** jumps straight to the podium.

## Sketchbook: the drawing game

Choose **Sketchbook** in the lobby, then pick **Turns each** (1, 2 or 3) and **Seconds to draw** (25 by default).

1. Each turn, one player is the drawer. Everyone draws once per pass, in a shuffled order, and people who join partway through are added to the end.
2. The drawer's phone offers three words, one **easy**, one **medium** and one **hard**. They have 15 seconds to choose, or they get the medium word. The TV says who's choosing, and **Skip this turn** moves on if the drawer has stepped away.
3. The drawer draws on their phone with 8 colors, an eraser, 3 brush sizes, **Undo** and **Clear**. The drawing appears on the TV as they draw, and the drawer's phone shows who has guessed it so far.
4. Everyone else types guesses on their phone. The TV shows:
   - blanks for the word's letters. A letter fills in halfway through, and a second one at three quarters for longer words.
   - a feed of wrong guesses.
   - "✓ *name* got it!" for right guesses, never the word itself.
   - "*name* is close…" when someone is a letter or two off. Only that person sees "So close!" and their guess.
5. The turn ends when time runs out or everyone has guessed it. Press **Space** (or →) to end it early. The TV then shows the word and who got it for 8 seconds, then the standings, then the next drawer starts on their own. Press **Space** to skip ahead.

Guesses ignore capitals, punctuation, spaces, a leading "a" or "the", and plurals, so "Penguins" counts for *penguin*.

**Scoring:**

- **Guessers:** 500 for getting it, plus up to 500 more for guessing fast.
- **The drawer:** 200 for each person who gets it, plus 200 more if everyone does.
- **Harder words multiply both:** medium ×1.25, hard ×1.5.

Words never repeat. Like questions, every word drawn in a real game is saved to `played.json`. There are about 300 words, around 100 at each level, in `words.js`. To add more, put them in the right list there, separated by commas.

**In test mode**, simulated players never draw: they skip their turns, and on your turns they make a few wrong guesses and usually the right one. So you draw every turn on the test page's phone and watch it appear on the TV beside it. Use **Add a second phone** to try guessing too.

## Kids' Sketchbook: drawing for little ones

Choose **Kids' Sketchbook** in the lobby for players as young as five. It works like Sketchbook, but nobody needs to read or type, so a young child can play on a parent's phone.

1. The drawer's phone offers three simple things to draw, each with a picture (🐱 cat, 🚀 rocket, 🍕 pizza). Tapping one reads it aloud ("Draw cat!"), and a 🔊 button above the drawing pad says it again.
2. Everyone else sees six pictures on their phone, and the same six on the TV, and taps the one they think is being drawn.
3. A wrong tap fades that picture and makes the phone wait two seconds, so tapping everything doesn't pay. Wrong taps never appear on the TV.
4. Instead of letters, the hints take away wrong pictures: two at halfway and one more at three quarters.

**Scoring:** the same as Sketchbook (500 plus up to 500 for speed; the drawer earns 200 for each person who gets it, plus 200 if everyone does), less 150 for each wrong tap. A right answer always earns at least 100. There are no difficulty levels.

**Seconds to draw** is 45 by default (30, 45, 60 or 90), and the drawer has 20 seconds to choose. The words are `KIDS_WORDS` (116) and, for the ❄ Christmas edition, `CHRISTMAS_KIDS_WORDS` (30), both in `words.js`. Each is written as `word = picture`, like `cat = 🐱`. The family and General editions share `KIDS_WORDS`. Kids' words are tracked in `played.json` apart from the grown-up words, so the two games don't use up each other's.

## Repartee: the funny-answers game

Choose **Repartee** in the lobby. It needs at least 3 players. **Seconds to write** sets the writing time (45, 60 or 90; 60 by default). A game takes about 10 minutes for six people.

1. **Round I:** everyone gets two fill-in-the-blank prompts on their phone, such as "A rejected title for a Jane Austen novel: ___". Each prompt goes to exactly two players, so everyone faces two different opponents. Writing ends when time is up or everyone has answered. To end it early, press **Everyone's done? Start the voting** on the TV.
2. **Voting:** each prompt comes up on the TV with its two answers, unsigned. Everyone except the two authors votes on their phone. The authors' phones just say "This one's yours." Then the TV shows who wrote what and how the votes split, and moves to the next matchup after a few seconds. Press **Space** to skip ahead.
3. Between rounds the TV shows the standings for 15 seconds, then the next round starts (Space starts it sooner).
4. **Round II** works the same way, with double points.
5. **The Last Word:** everyone answers the same prompt, sees all the answers, and votes for any answer but their own. Voting time grows with the number of answers (24 seconds for 4, 56 for 20), and so does how long the results stay up (7 to 15 seconds). Voting ends early once everyone has voted.

**Scoring:**

- **A head-to-head matchup** is worth 1,000 points (2,000 in Round II), split by share of the vote. Winning every vote (with at least 2 voters) adds a **clean sweep** bonus of 250 (500 in Round II). If one player didn't answer, the other gets all the points.
- **The Last Word:** 300 points for each vote you get, plus 500 for the most votes. A tie for most votes gives the 500 to each tied player.

Prompts never repeat. Like questions and words, prompts used in a real game are saved to `played.json`. There are about 150, some of them bookish, in `prompts.js`. To add your own, write each as one line with `___` where the answer goes.

**In test mode**, simulated players write stock answers ("A very confused goose") and vote at random.

## Ledger: the escape room

Choose **Ledger** in the lobby. It's a Christmas game (the lobby switches to the ❄ Christmas edition when you pick it), and it works with any number of players, from one upward. A game takes about half an hour.

It's Christmas Eve, 1843, and everyone is locked in Scrooge's counting house. There's one lock for each stave of *A Christmas Carol*, and the last one is the front door. **Each phone holds different clues**, so nobody can open a lock alone: read your clues out loud and work it out together. Anyone can try a lock from their phone.

The TV shows each lock as a dark, candle-lit room filling the screen, with the puzzle in it: the counting house at night, Belle's writing table at dusk, the Cratchits' kitchen, Scrooge's bedchamber, and the front hall on Christmas morning. Candles and fires flicker, and the lock's details sit on a panel at the right.

1. **Marley's Chain.** Four links (a cash-box, a key, a ledger…) are the combination. Each phone holds a rule about their order, such as *"The purse comes somewhere before the deed."* Tap the links into order on your phone.
2. **Belle's Letter.** Belle's letter to young Scrooge is torn into strips, one or two to each phone. Read them aloud and put the letter back in order; it hides a word.
3. **The Cratchits' Table.** The Cratchits' kitchen, with Christmas dinner on the table, is on the TV. Each clue says what to count (the lit candles, the chestnuts by the fire, the apples in the bowl…), and each count is one number of a four-number lock. Kids are good at this one.
4. **The Silent Ghost.** No words. The ghost stands in Scrooge's bedchamber and points to signs about the room (the bed, the candle, the grave outside the window…), one after another. Each phone holds one or more signs, and whoever holds each sign taps it in turn. The pattern gets longer each time: three, then four, then five.
5. **The Door.** Each lock leaves a keepsake (a link of chain, Belle's locket, a sprig of holly, a stone from the churchyard), and each keepsake is engraved with letters of the word on the door.

**No points and no losing.** A candle burns on the TV while you work and burns down over half an hour; then another is lit. A wrong try shakes the room and adds ten seconds to the clock. When the door opens, the TV shows how long it took and who opened each lock. The best time is kept.

**Hints.** Each lock has one hint. Anyone can ask for it on their phone, and it opens once half the room agrees. The host can also press **Give the hint** on the TV.

**For the host:** **Skip this lock** opens the current lock (its keepsake still counts), and **Pause** and **End game** work as in the other games. After a lock opens, the TV shows the keepsake and a line from Dickens for 9 seconds; press **Space** to go on sooner.

**Every game is different:** the links and their order, which of Belle's three letters, the counts on the table, the ghost's pattern and the word on the door are drawn fresh each time, and letters and door words you haven't played come first. The room's words live in `counting-house.js`.

**In test mode**, the simulated players read their clues aloud: they appear under *Read aloud* on the TV, so you can solve each lock from the test page. In the ghost's lock, they tap their own signs.

## General edition

Switch the lobby's edition to **General** for a crowd that isn't your family, such as high school or college friends. The title reads *Game Night Trivia* (or Sketchbook, Repartee); the main edition shows just the game's name.

- **Trivia:** 119 questions in seven categories: Music, Movies & TV, Games & Tech, Science, Sports, Geography, and History. They're pitched at high school and college-age players and use the same four kinds of question as the other banks. A weighted round has 5 each of music and movies & TV, 4 each of games & tech and science, and 3 each of the rest. The bank is in `questions-general.js`.
- **Sketchbook:** uses the main edition's words, which were already general.
- **Repartee:** uses the main edition's prompts, less the ones about family (parents, grandparents, kids).

## Christmas edition

Switch the lobby's edition to **❄ Christmas** and every game uses Christmas content. The TV and phones also turn evergreen, gold and holly red, with a little snow on the title page.

- **Trivia:** 89 Christmas questions in six categories: Stories (Dickens, O. Henry, Seuss…), Films, Songs, Traditions, Around the World, and History. They use the same four kinds of question as the classic bank. A weighted round has 5 each of stories, films and songs, 4 traditions, and 3 each of the rest. The bank is in `questions-christmas.js`.
- **Sketchbook:** 115 Christmas words, from *candy cane* (easy) to *partridge in a pear tree* (hard). They're in `CHRISTMAS_WORDS` in `words.js`.
- **Repartee:** 50 Christmas prompts, such as "What Santa really does on December 26: ___". They're in `CHRISTMAS_PROMPTS` in `prompts.js`.

The Christmas content never repeats either, and it's tracked in the same `played.json`. Trivia keeps separate settings for each edition, since the categories differ.

## How the code is organized

`server.js` holds what all games share: players, phone connections, the lobby, scores, and the played history. Each game is its own module in `games/` (`trivia.js`, `sketch.js`, `repartee.js`, `ledger.js`), with its own phases, scoring, and what the TV and phones see. The browser side of Sketchbook, Repartee and Ledger is in `public/sketch-*.js`, `public/repartee-*.js` and `public/ledger-*.js`; Ledger's rooms on the TV are painted in code in `public/ledger-scenes.js` (each is drawn once into an image, with only the flames, the ghost and the words live on top), and the phones' small icons are in `public/ledger-art.js`. A game that only has some editions lists them in its `editions`, as Ledger does. To add a game, write a module with the same shape as these and register it in `MODES` in `server.js`.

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
