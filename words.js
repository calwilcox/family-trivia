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
