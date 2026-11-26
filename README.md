# Family Trivia

Trivia for family game night. One shared screen (TV or laptop) shows the questions, and everyone answers on their own phone.

Categories: Literature, History, Geography, Pop Culture, and Sports (basketball and football). That's 104 questions, aimed at a smart crowd: not trivial, not obscure.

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
- reset everything: players, scores, and the full question pool

**Open TV screen ↗** opens the host view in its own tab. While a normal `npm start` game is running, `/test` also works, but only on the Mac running the server.

Tip: in the lobby, set **Seconds to answer** to 8 to move through questions quickly.

## Playing

1. Everyone scans the QR code and enters a name.
2. On the host screen, pick the categories, the number of questions per category, and the seconds to answer. Then press **Begin**.
3. Each question reveals once everyone has answered or time runs out. Press **Space** (or →, or **Next question**) to continue.
4. Scoring: a correct answer earns 500 to 1,000 points. The faster you answer, the more you get. Three right in a row earns a ✦ by your name.
5. At the end, **Another round** keeps the same players and uses questions you haven't seen yet.

Other details:

- People can join partway through.
- If a phone sleeps, it reconnects without losing its score.
- Click a name in the lobby to remove that player.
- **End game** jumps straight to the podium.

## Adding questions

Edit `questions.js`. Each line is a category, the question, the correct answer, and three wrong answers:

```js
q('History', 'Which city was the first U.S. capital under the Constitution?', 'New York City', 'Philadelphia', 'Boston', 'Baltimore'),
```

Answer order is shuffled on screen. To add a new category, add its name to `CATEGORIES`.

## Troubleshooting

- **Phones can't load the page:** check that they're on the same Wi-Fi network. Guest networks often block devices from reaching each other, so use the main network.
- **Port in use:** run `PORT=4000 npm start`.
- **Wrong IP in the QR code** (for example, with a VPN on): run `JOIN_URL=http://192.168.1.50:3030 npm start`.
