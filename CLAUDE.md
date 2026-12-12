# Family Trivia: guide for Claude

This is a party game for a living room. The game shows on a TV or laptop, and everyone plays on their own phone. It has five games (Trivia, Sketchbook for drawing, Kids' Sketchbook for young children, Repartee for funny answers, and Ledger, a Christmas escape room everyone plays together) and three editions (the family's own edition, General and Christmas). `README.md` covers how the games play; `SETUP.md` is the one-page guide for people.

## Who you're helping

The person running this is probably **not technical**. They got the game from a friend and want to play it and make it their own. So:

- Do the work yourself: run the commands, edit the files, start the server. Don't hand them commands to type unless something needs their password or a click only they can make.
- Explain in plain language. Say "the game is running; open this link on the TV" rather than "the server is listening on port 3030".
- After any change, try it in test mode (below) before telling them it's done, and tell them what you checked.
- Before game night, make sure the real game (`npm start`) is running, not test mode.

## First-time setup

1. **Node.js 18 or newer** is the only requirement. Check with `node -v`.
   - If it's missing on a Mac with Homebrew, run `brew install node`. Otherwise have them download the LTS installer from https://nodejs.org and double-click it. It asks for their computer password; they type it, not you.
   - On Windows, the same installer from nodejs.org works.
2. In this folder, run `npm install`.
3. Start it with `npm start`. Run it in a way that keeps going after your turn ends, such as a terminal tab they can see, so the game doesn't stop mid-party.
4. Open `http://localhost:3030/host` in their browser. That is the TV screen. Phones join by scanning the QR code on it.

**If phones can't connect:**
- On macOS, the first run may ask whether `node` can accept incoming connections. They must click **Allow**.
- Phones must be on the same Wi-Fi as the computer. Guest networks often block devices from seeing each other.
- The computer's network address can change between restarts. Re-scanning the QR code fixes that.

## Making it their own

All the content is in plain JavaScript files at the top of the folder. Keep the exact format of the entries already there.

| What | File | Notes |
|---|---|---|
| Name of the main edition | `config.js` | `editionName`, e.g. `'The Johnsons'`. Restart the server after changing it. |
| Main edition trivia | `questions.js` | Categories in `CATEGORIES`; round mix in `WEIGHTS`. |
| General edition trivia | `questions-general.js` | Aimed at teens and adults outside the family. |
| Christmas trivia | `questions-christmas.js` | |
| Sketchbook words | `words.js` | `WORDS` (main and General) and `CHRISTMAS_WORDS`, each split into `easy`, `medium` and `hard`. |
| Kids' Sketchbook words | `words.js` | `KIDS_WORDS` and `CHRISTMAS_KIDS_WORDS`, written `word = picture` (an emoji). Pick things a five-year-old can draw, with an emoji that's clearly that thing; avoid the newest emoji, which older phones can't show. |
| Repartee prompts | `prompts.js` | `PROMPTS` (main) and `CHRISTMAS_PROMPTS`. Each has a `___` blank. General uses `PROMPTS` minus any that mention family, mom, dad, grandma, grandpa or kids. |
| Ledger (the escape room) | `counting-house.js` | Belle's letters (`BELLE_LETTERS`: the first letters of the lines must spell `code`; the server warns at start-up if they don't), the words on the door (`DOOR_WORDS`, 6 to 10 letters), and the quotes. The puzzles themselves are in `games/ledger.js`. |

**Trivia questions come in four kinds** (the comment at the top of `questions.js` has the details):

```js
q('Film', 'Question?', 'Right answer', 'Wrong', 'Wrong', 'Wrong'),
quote('Film', 'Who said it?', 'The quote', 'Right answer', 'Wrong', 'Wrong', 'Wrong'),
num('History', 'In what year…?', 1969, 30),   // the last number: how far off still scores a little
order('History', 'Put these in order.', 'Earliest first', ['First', '1901'], ['Second', '1920'], ['Third', '1945'], ['Fourth', '1969']),
```

- List the right answer first; the game shuffles them. For `order`, list the items in the correct order.
- The category must be one of that file's `CATEGORIES`.
- **A new category** goes in `CATEGORIES`, gets a share in `WEIGHTS`, and gets a color in `CAT_COLORS` in **both** `public/host.html` and `public/play.html`. Without the color it shows up black.
- **Questions about their own family** ("What year did Grandpa buy the cabin?") are a favorite. Ask them for the facts. Never invent family facts.
- **When you write general questions,** be sure each answer is right and the wrong answers are clearly wrong. Avoid anything that changes often, such as records or "current" holders.
- After editing, run `node --check <file>` to catch typos, then try it in test mode.

**Played history:** every question, word and prompt used in a real game is saved to `played.json` so it won't come back. When a bank runs low, the lobby counts show it. Write more, or delete `played.json` to start over. Test-mode games aren't recorded.

**Bigger changes** (a new edition, a fourth game, a different look) are fine to make. Read `README.md` and `server.js` first. Each game lives in `games/`, and the TV and phone screens live in `public/`. Keep the house style: Garamond, white pages, roman numerals and quiet animation. Ledger is the one exception: its TV screen is dark, painted rooms (`public/ledger-scenes.js`).

## Test mode

`npm test` starts the game with simulated players and opens `/test`, which shows the TV and a phone side by side, so one person can play a whole game. Use it to check every change. Stop it before starting the real game; both use port 3030.

## Don't

- **Don't put the game on the internet** (a tunnel such as ngrok or Cloudflare Tunnel, port forwarding, or a cloud host) without adding a real password first. The server treats requests from the computer it runs on as the host, and through a tunnel every visitor looks like they come from that computer, so anyone with the link would get the host controls. It's built for one living room on one Wi-Fi. If the family wants to include relatives far away, explain this. They can share the TV screen on a video call so relatives can watch, but playing from a phone needs the same Wi-Fi.
- Don't commit or share `played.json`. It's personal play history and is git-ignored.
- Don't push to the original GitHub repository. If they want their own online copy, help them make their own (a fork, or a new repository).
- Don't remove the TV screen's pause, skip or End game controls. Hosts rely on them.
