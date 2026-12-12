// The room for Ledger, the escape-room game: Scrooge's counting house on Christmas Eve, 1843.
// Five locks, one for each stave of "A Christmas Carol". The game shuffles the answers each
// time (the order of the chain, which letter, the counts on the table, the ghost's pattern,
// the word on the door), so the room plays differently from one Christmas to the next.
//
// Dickens's text is in the public domain; the quotes below are his.

// The five staves, in order. `keepsake` is what the room takes from each lock to the last one.
export const STAVES = [
  {
    title: 'Marley’s Ghost',
    lock: 'Marley’s Chain',
    intro: 'Marley’s chain has come apart on the floor. Four of its links are the combination. Each of you knows something about their order.',
    quote: 'I wear the chain I forged in life.',
    by: 'Jacob Marley',
    keepsake: { icon: 'link', name: 'a link of Marley’s chain', short: 'chain link' },
  },
  {
    title: 'The First of the Three Spirits',
    lock: 'Belle’s Letter',
    intro: 'Long ago, Belle wrote to young Scrooge. Her letter is torn into strips, and you each hold some. Put it back in order. It hides a word.',
    quote: 'Another idol has displaced me… a golden one.',
    by: 'Belle',
    keepsake: { icon: 'locket', name: 'Belle’s locket', short: 'locket' },
  },
  {
    title: 'The Second of the Three Spirits',
    lock: 'The Cratchits’ Table',
    intro: 'Christmas dinner at the Cratchits’. Your clues say what to count. Each count is one number of the lock.',
    quote: 'God bless us, every one!',
    by: 'Tiny Tim',
    keepsake: { icon: 'holly', name: 'a sprig of the Cratchits’ holly', short: 'holly' },
  },
  {
    title: 'The Last of the Spirits',
    lock: 'The Silent Ghost',
    intro: 'The ghost does not speak. It points.',
    quote: 'I will honour Christmas in my heart, and try to keep it all the year.',
    by: 'Ebenezer Scrooge',
    keepsake: { icon: 'stone', name: 'a stone from the churchyard', short: 'stone' },
  },
  {
    title: 'The End of It',
    lock: 'The Door',
    intro: 'Christmas morning. The door is lettered in brass, and your keepsakes are engraved with its letters.',
    quote: 'I am as light as a feather, I am as happy as an angel, I am as merry as a school-boy.',
    by: 'Ebenezer Scrooge',
  },
];

// Lock I. Dickens: "cash-boxes, keys, padlocks, ledgers, deeds, and heavy purses wrought in steel."
// Four of these make each game's combination.
export const CHAIN_LINKS = [
  { id: 'cashbox', name: 'cash-box' },
  { id: 'key', name: 'key' },
  { id: 'padlock', name: 'padlock' },
  { id: 'ledger', name: 'ledger' },
  { id: 'deed', name: 'deed' },
  { id: 'purse', name: 'purse' },
];

// Lock II. Belle's letter, one strip per line. The first letters of the lines spell the code.
// Each line runs on into the next, so the strips can be put in order by reading them.
// To add a letter: keep the lines flowing, and make the first letters spell a word
// that no other order of the same lines would spell.
export const BELLE_LETTERS = [
  {
    code: 'GOLDEN',
    lines: [
      'Gently, Ebenezer, and without anger, I write to release you,',
      'only because another idol has displaced me in your heart:',
      'love of gain, a golden one. If it can cheer and comfort you',
      'during the years to come, as I would have tried to do,',
      'even then I have no just cause to grieve. I have seen your',
      'nobler hopes fall off one by one, until Gain alone engrosses you.',
    ],
  },
  {
    code: 'MASTER',
    lines: [
      'My dear Ebenezer, you fear the world too much. All your',
      'aspirations have merged into the hope of being beyond its',
      'sordid reproach. I have watched them fall off one by one,',
      'till the master passion, Gain, engrosses you. Our promise was made',
      'early, when we were both poor and content to be so.',
      'Release I give you, with a full heart, for the love of him you once were.',
    ],
  },
  {
    code: 'CHANGE',
    lines: [
      'Can you remember, Ebenezer, the promise we made when',
      'hope was all our fortune, and we were content to be poor?',
      'All that is altered now. Another idol has displaced me,',
      'nor can I compete with it, a golden one. I would not',
      'grieve, if it could cheer and comfort you as I hoped to.',
      'Even so, I release you. May you be happy in the life you have chosen.',
    ],
  },
];

// Lock III. Things to count in the Cratchits' kitchen. The game draws a different number of
// each every time, and picks four of them for the lock's four numbers.
export const TABLE_THINGS = [
  { id: 'stars', ask: 'how many stars shine in the window?', min: 2, max: 9 },
  { id: 'candles', ask: 'how many candles are lit on the mantelpiece?', min: 1, max: 6 },
  { id: 'chestnuts', ask: 'how many chestnuts are roasting by the fire?', min: 2, max: 9 },
  { id: 'apples', ask: 'how many apples are in the bowl?', min: 1, max: 6 },
  { id: 'oranges', ask: 'how many oranges are on the tablecloth?', min: 1, max: 6 },
  { id: 'plates', ask: 'how many plates are set at the table?', min: 2, max: 8 },
];

// Lock IV. What the last ghost points to. Each has its own note when it lights up.
export const GHOST_SIGNS = [
  { id: 'grave', name: 'the gravestone' },
  { id: 'bed', name: 'the bed-curtains' },
  { id: 'coins', name: 'the coins' },
  { id: 'clock', name: 'the clock' },
  { id: 'crutch', name: 'Tiny Tim’s crutch' },
  { id: 'candle', name: 'the candle' },
];

// Lock V. The word on the door. Its letters are shared out among the four keepsakes.
// Use words of 6 to 10 letters, so every keepsake carries at least one.
export const DOOR_WORDS = ['TURKEY', 'HUMBUG', 'PUDDING', 'FEZZIWIG', 'CRATCHIT', 'CHESTNUTS', 'MISTLETOE'];
