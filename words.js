// Word bank for Sketchbook, the drawing game. General and family-friendly.
// The drawer picks one word from each level. Harder words score more for everyone:
// easy ×1, medium ×1.25, hard ×1.5. A word that's been drawn in a real game is saved
// to played.json and won't come back.

export const LEVELS = ['easy', 'medium', 'hard'];
export const MULTIPLIER = { easy: 1, medium: 1.25, hard: 1.5 };

const list = s => s.split(',').map(w => w.trim()).filter(Boolean);

export const WORDS = {
  // Things you can draw in a few strokes.
  easy: list(`
    apple, banana, cat, dog, fish, house, tree, sun, moon, star, car, boat, train, airplane,
    bicycle, ball, book, chair, table, bed, cup, hat, shoe, sock, glasses, key, clock, umbrella,
    flower, snake, spider, bird, duck, frog, pig, cow, horse, rabbit, mouse, bee, butterfly,
    snail, turtle, elephant, giraffe, lion, monkey, penguin, whale, octopus, crab, snowman,
    cloud, rainbow, mountain, island, tent, door, window, ladder, bridge, candle, cake, pizza,
    ice cream, egg, carrot, pumpkin, cookie, sandwich, guitar, drum, bell, balloon, kite, robot,
    rocket, crown, sword, ghost, heart, eye, nose, hand, foot, tooth, ring, leaf, mushroom,
    cactus, ant, owl, bone, broom, pencil, scissors, lollipop, hamburger, worm, snowflake,
    fence, bucket, shark, dinosaur, watermelon, cheese
  `),
  // Takes some detail, or a little scene.
  medium: list(`
    lighthouse, waterfall, volcano, igloo, castle, windmill, skyscraper, campfire,
    treasure chest, pirate ship, hot air balloon, roller coaster, ferris wheel, parachute,
    submarine, helicopter, tractor, fire truck, traffic light, mailbox, toothbrush, toaster,
    vacuum cleaner, refrigerator, washing machine, telescope, magnifying glass, compass,
    anchor, backpack, suitcase, headphones, light bulb, magnet, hammer, wheelbarrow, shovel,
    watering can, scarecrow, birdhouse, spiderweb, beehive, nest, jellyfish, seahorse,
    dolphin, kangaroo, flamingo, peacock, porcupine, skunk, raccoon, squirrel, bat, dragon,
    unicorn, mermaid, wizard, astronaut, pirate, knight, cowboy, chef, firefighter, juggler,
    skateboard, surfboard, sled, trampoline, swing set, hopscotch, birthday party, wedding,
    picnic, sandcastle, snowball fight, fishing, camping, thunderstorm, tornado, shadow,
    bowling, haunted house, carousel, cuckoo clock, chess, piggy bank, typewriter,
    lawn mower, lemonade stand, mustache, scuba diver, tightrope, waffle, popcorn, sushi,
    fireworks, ice skating, yo-yo
  `),
  // Ideas, actions and sayings: a real challenge in 25 seconds.
  hard: list(`
    procrastinate, gravity, echo, nightmare, daydream, jealousy, homesick, invisible,
    time travel, hibernation, sleepwalking, hiccups, sneeze, yawn, brainstorm, traffic jam,
    black hole, solar eclipse, recycling, wifi, password, selfie, autocorrect, bucket list,
    couch potato, night owl, early bird, piece of cake, raining cats and dogs, break the ice,
    spill the beans, under the weather, once in a blue moon, on cloud nine, cliffhanger,
    plot twist, writer's block, stage fright, white lie, small talk, inside joke, deadline,
    multitasking, vacation, retirement, allergy, karaoke, marathon, tug of war,
    hide and seek, musical chairs, sleepover, garage sale, jet lag, lullaby, applause,
    standing ovation, high five, haircut, sunscreen, family tree, bedtime story,
    tooth fairy, wishing well, fortune cookie, message in a bottle, time capsule,
    scavenger hunt, treasure map, shooting star, northern lights, quicksand, avalanche,
    mirage, blind date, brain freeze, butterfly effect, comfort food, cold feet,
    dream big, first impression, hot potato, lost and found, love at first sight,
    midlife crisis, nest egg, out of the box, red carpet, second guess, sweet tooth,
    tip of the iceberg, upside down, wild goose chase, wake-up call
  `),
};

// Christmas edition words, by the same three levels.
export const CHRISTMAS_WORDS = {
  easy: list(`
    Christmas tree, star, candy cane, snowman, stocking, present, bell, ornament, reindeer,
    sleigh, Santa, elf, snowflake, wreath, gingerbread man, candle, angel, holly, mistletoe,
    mitten, scarf, chimney, cookie, hot chocolate, penguin, polar bear, sled, icicle, bow,
    Christmas lights, fireplace, nutcracker, drum, teddy bear, snowball, earmuffs, pine cone,
    toy train, cocoa, North Star
  `),
  medium: list(`
    ugly sweater, gingerbread house, nativity scene, North Pole, Santa's workshop, eggnog,
    fruitcake, tinsel, advent calendar, Christmas cracker, snow globe, ice skating, sleigh ride,
    elf on the shelf, yule log, mall Santa, wise men, manger, shepherd, Rudolph,
    Frosty the Snowman, the Grinch, stocking stuffer, toy soldier, music box, cookies for Santa,
    carolers, snow angel, poinsettia, sugarplum, sleigh bells, Christmas morning,
    wrapping presents, Christmas card, Christmas dinner, roast turkey, chestnuts, star topper,
    candy cane stripes, snowplow
  `),
  hard: list(`
    Christmas spirit, naughty list, regifting, white Christmas, silent night, Boxing Day,
    twelve days of Christmas, partridge in a pear tree, Christmas Eve, Secret Santa,
    last-minute shopping, family photo, Ghost of Christmas Past, Scrooge, deck the halls,
    peace on earth, figgy pudding, frankincense, tangled lights, holiday party,
    New Year's resolution, home for the holidays, Christmas miracle, under the mistletoe,
    gift receipt, sugar rush, holiday traffic, Santa's sleigh is overloaded, jingle all the way,
    chestnuts roasting on an open fire, waiting up for Santa, wrapping paper avalanche,
    burnt cookies, power outage on Christmas Eve, the night before Christmas
  `),
};

// Kids' Sketchbook: simple things a young child can draw, each with a picture so
// nobody needs to read. The drawer sees the picture; guessers tap one of six pictures.
// Write each as  word = picture,  separated by commas. Stick to emoji that most phones
// show (older phones show a box for the newest ones).
const pairs = s => s.split(',').map(x => x.trim()).filter(Boolean).map(x => {
  const [word, pic] = x.split('=').map(y => y.trim());
  return { word, pic };
});

export const KIDS_WORDS = pairs(`
  cat = 🐱, dog = 🐶, fish = 🐟, house = 🏠, tree = 🌳, sun = ☀️, moon = 🌙, star = ⭐,
  car = 🚗, boat = ⛵, train = 🚂, airplane = ✈️, bicycle = 🚲, ball = ⚽, book = 📖,
  hat = 🎩, shoe = 👟, sock = 🧦, glasses = 👓, key = 🔑, clock = ⏰, umbrella = ☂️,
  flower = 🌸, snake = 🐍, spider = 🕷️, bird = 🐦, duck = 🦆, frog = 🐸, pig = 🐷,
  cow = 🐮, horse = 🐴, rabbit = 🐰, mouse = 🐭, bee = 🐝, butterfly = 🦋, snail = 🐌,
  turtle = 🐢, elephant = 🐘, giraffe = 🦒, lion = 🦁, monkey = 🐵, penguin = 🐧,
  whale = 🐳, octopus = 🐙, crab = 🦀, snowman = ⛄, cloud = ☁️, rainbow = 🌈,
  mountain = ⛰️, tent = ⛺, cake = 🎂, pizza = 🍕, ice cream = 🍦, egg = 🥚,
  carrot = 🥕, pumpkin = 🎃, cookie = 🍪, banana = 🍌, apple = 🍎, guitar = 🎸,
  drum = 🥁, bell = 🔔, balloon = 🎈, robot = 🤖, rocket = 🚀, crown = 👑, ghost = 👻,
  heart = ❤️, hand = ✋, foot = 🦶, tooth = 🦷, mushroom = 🍄, cactus = 🌵, ant = 🐜,
  owl = 🦉, bone = 🦴, pencil = ✏️, scissors = ✂️, lollipop = 🍭, hamburger = 🍔,
  snowflake = ❄️, shark = 🦈, dinosaur = 🦕, watermelon = 🍉, cheese = 🧀, bus = 🚌,
  truck = 🚚, sheep = 🐑, bear = 🐻, dragon = 🐉, unicorn = 🦄, castle = 🏰,
  strawberry = 🍓, grapes = 🍇, cherries = 🍒, corn = 🌽, donut = 🍩, cupcake = 🧁,
  volcano = 🌋, fire = 🔥, lightning = ⚡, zebra = 🦓, chicken = 🐔, dolphin = 🐬,
  ladybug = 🐞, hammer = 🔨, teddy bear = 🧸, sunflower = 🌻, fox = 🦊, panda = 🐼,
  helicopter = 🚁, tractor = 🚜, fire truck = 🚒, ship = 🚢, hedgehog = 🦔, bat = 🦇
`);

export const CHRISTMAS_KIDS_WORDS = pairs(`
  Christmas tree = 🎄, Santa = 🎅, snowman = ⛄, present = 🎁, bell = 🔔, star = ⭐,
  reindeer = 🦌, snowflake = ❄️, stocking = 🧦, candle = 🕯️, angel = 👼, cookie = 🍪,
  gloves = 🧤, scarf = 🧣, hot chocolate = ☕, penguin = 🐧, sled = 🛷, elf = 🧝,
  drum = 🥁, teddy bear = 🧸, toy train = 🚂, ice skate = ⛸️, candy = 🍬, milk = 🥛,
  bow = 🎀, carrot = 🥕, moon = 🌙, fire = 🔥, house = 🏠, church = ⛪
`);
