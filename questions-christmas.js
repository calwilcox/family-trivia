// Christmas edition question bank. Same four kinds as questions.js:
//   q(...)     multiple choice: category, question, correct answer, three wrong answers
//   quote(...) "who said it?": category, prompt, the quote, correct answer, three wrong answers
//   num(...)   closest number wins: category, question, answer, scale, unit
//   order(...) put them in order: category, question, direction, four [item, detail] pairs in the CORRECT order

export const CATEGORIES = ['Stories', 'Films', 'Songs', 'Traditions', 'Around the World', 'History'];

// With "Weighted mix" on, at 4 per category: 5 each of stories, films and songs, 4 traditions, 3 each of the rest.
export const WEIGHTS = { 'Stories': 1.25, 'Films': 1.25, 'Songs': 1.25, 'Traditions': 1, 'Around the World': 0.75, 'History': 0.75 };

const q = (c, question, answer, ...wrong) => ({ c, type: 'choice', q: question, a: answer, w: wrong });
const quote = (c, prompt, text, answer, ...wrong) => ({ c, type: 'choice', q: prompt, quote: text, a: answer, w: wrong });
const num = (c, question, answer, scale, unit = '') => ({ c, type: 'number', q: question, a: answer, scale, unit });
const order = (c, question, dir, ...items) => ({ c, type: 'order', q: question, dir, items });

export const QUESTIONS = [
  // ── Stories ─────────────────────────────────────────────────
  q('Stories', 'In "A Christmas Carol," what was the name of Scrooge\'s late business partner?', 'Jacob Marley', 'Bob Cratchit', 'Mr. Fezziwig', 'Fred'),
  q('Stories', 'In "A Christmas Carol," which of the three spirits visits Scrooge first?', 'The Ghost of Christmas Past', 'The Ghost of Christmas Present', 'The Ghost of Christmas Yet to Come', 'The Ghost of Christmas Eve'),
  q('Stories', 'In "A Christmas Carol," what is Tiny Tim\'s father\'s name?', 'Bob Cratchit', 'Fred Cratchit', 'Jacob Cratchit', 'Peter Cratchit'),
  q('Stories', 'In O. Henry\'s "The Gift of the Magi," what does Della sell to buy Jim\'s present?', 'Her hair', 'Her watch', 'Her wedding ring', 'Her winter coat'),
  q('Stories', 'In "How the Grinch Stole Christmas!," what is the name of the Grinch\'s dog?', 'Max', 'Rex', 'Spot', 'Buster'),
  q('Stories', 'What was the original title of the poem now known as "\'Twas the Night Before Christmas"?', 'A Visit from St. Nicholas', 'The Night Before Christmas', 'Santa\'s Midnight Ride', 'A Christmas Eve Visitor'),
  q('Stories', 'In "The Polar Express," what is the first gift of Christmas the boy receives?', 'A silver bell from the sleigh', 'A golden ticket', 'A toy train', 'A snow globe'),
  q('Stories', 'Under the White Witch in "The Lion, the Witch and the Wardrobe," Narnia is "always winter and never" what?', 'Christmas', 'Spring', 'Summer', 'Morning'),
  q('Stories', 'Who wrote "The Nutcracker and the Mouse King," the story behind the ballet?', 'E. T. A. Hoffmann', 'Hans Christian Andersen', 'The Brothers Grimm', 'Charles Perrault'),
  q('Stories', 'In Hans Christian Andersen\'s "The Fir Tree," what becomes of the tree after Christmas?', 'It is put in the attic and later burned', 'It is replanted in the forest', 'It becomes a ship\'s mast', 'It is carved into toys'),
  quote('Stories', 'Which novel opens with this line?', '"Christmas won\'t be Christmas without any presents," grumbled Jo, lying on the rug.', 'Little Women', 'Anne of Green Gables', 'A Christmas Carol', 'Heidi'),
  quote('Stories', 'Who says it in "A Christmas Carol"?', 'God bless Us, Every One!', 'Tiny Tim', 'Bob Cratchit', 'Ebenezer Scrooge', 'Scrooge\'s nephew Fred'),
  quote('Stories', 'Who wrote it?', 'Marley was dead: to begin with.', 'Charles Dickens', 'William Makepeace Thackeray', 'Anthony Trollope', 'Wilkie Collins'),
  quote('Stories', 'Who wrote it?', 'Maybe Christmas, he thought, doesn\'t come from a store.', 'Dr. Seuss', 'Charles M. Schulz', 'Shel Silverstein', 'E. B. White'),
  num('Stories', 'In what year was "A Christmas Carol" published?', 1843, 40),
  order('Stories', 'Put these Christmas stories in order of publication.', 'Earliest first',
    ['A Visit from St. Nicholas', '1823'], ['A Christmas Carol', '1843'], ['The Gift of the Magi', '1905'], ['How the Grinch Stole Christmas!', '1957']),

  // ── Films ───────────────────────────────────────────────────
  q('Films', 'In "It\'s a Wonderful Life," what is the name of George Bailey\'s guardian angel?', 'Clarence', 'Gabriel', 'Harry', 'Joseph'),
  q('Films', 'In "Home Alone," where is the McCallister family flying when they leave Kevin behind?', 'Paris', 'London', 'Rome', 'Florida'),
  q('Films', 'In "Elf," Buddy names the four main food groups. Which list is right?', 'Candy, candy canes, candy corn and syrup', 'Cookies, candy canes, cocoa and syrup', 'Candy, cookies, fudge and syrup', 'Candy canes, gumdrops, pie and syrup'),
  q('Films', 'In "A Christmas Story," what does Ralphie want for Christmas?', 'A Red Ryder BB gun', 'A Radio Flyer wagon', 'A Lionel train set', 'A Daisy fishing rod'),
  q('Films', 'In "Miracle on 34th Street" (1947), which department store hires Kris Kringle?', 'Macy\'s', 'Gimbels', 'Bloomingdale\'s', 'Saks Fifth Avenue'),
  q('Films', 'In "The Muppet Christmas Carol," who plays Bob Cratchit?', 'Kermit the Frog', 'Fozzie Bear', 'Gonzo', 'Rizzo the Rat'),
  q('Films', 'What is the family\'s last name in "National Lampoon\'s Christmas Vacation"?', 'Griswold', 'McCallister', 'Bailey', 'Parker'),
  q('Films', 'Which 1942 film introduced the song "White Christmas"?', 'Holiday Inn', 'White Christmas', 'Going My Way', 'Meet Me in St. Louis'),
  q('Films', 'Judy Garland introduced "Have Yourself a Merry Little Christmas" in which film?', 'Meet Me in St. Louis', 'The Wizard of Oz', 'Easter Parade', 'A Star Is Born'),
  q('Films', 'In "A Charlie Brown Christmas," what kind of tree does Charlie Brown choose?', 'A scrawny little real tree', 'A pink aluminum tree', 'A giant blue spruce', 'A tree made of tinsel'),
  q('Films', 'Who played the Grinch in the 2000 live-action "How the Grinch Stole Christmas"?', 'Jim Carrey', 'Robin Williams', 'Mike Myers', 'Steve Martin'),
  quote('Films', 'Which film is it from?', 'Every time a bell rings, an angel gets his wings.', 'It\'s a Wonderful Life', 'Miracle on 34th Street', 'The Bishop\'s Wife', 'White Christmas'),
  quote('Films', 'Which film is it from?', 'You\'ll shoot your eye out!', 'A Christmas Story', 'Home Alone', 'Christmas Vacation', 'Jingle All the Way'),
  quote('Films', 'Which film is it from?', 'Keep the change, ya filthy animal.', 'Home Alone', 'Home Alone 2: Lost in New York', 'Elf', 'The Santa Clause'),
  quote('Films', 'Which film is it from?', 'Son of a nutcracker!', 'Elf', 'The Santa Clause', 'Fred Claus', 'The Polar Express'),
  num('Films', 'In what year was "It\'s a Wonderful Life" released?', 1946, 30),
  num('Films', 'In what year was "Home Alone" released?', 1990, 25),
  order('Films', 'Put these Christmas films in order of release.', 'Earliest first',
    ['Holiday Inn', '1942'], ['White Christmas', '1954'], ['National Lampoon\'s Christmas Vacation', '1989'], ['The Holiday', '2006']),
  order('Films', 'Put these in order of release.', 'Earliest first',
    ['Miracle on 34th Street', '1947'], ['A Charlie Brown Christmas', '1965'], ['A Christmas Story', '1983'], ['Elf', '2003']),

  // ── Songs ───────────────────────────────────────────────────
  q('Songs', 'In the usual modern version of "The Twelve Days of Christmas," what is given on the twelfth day?', 'Twelve drummers drumming', 'Twelve pipers piping', 'Twelve lords a-leaping', 'Twelve ladies dancing'),
  q('Songs', '"Silent Night" was first performed in 1818 in which country?', 'Austria', 'Germany', 'Switzerland', 'England'),
  q('Songs', 'The Feast of Stephen, in "Good King Wenceslas," falls on which day?', 'December 26', 'December 24', 'January 6', 'December 6'),
  q('Songs', 'Who had the first hit recording of "Rudolph the Red-Nosed Reindeer," in 1949?', 'Gene Autry', 'Bing Crosby', 'Burl Ives', 'Perry Como'),
  q('Songs', 'Which singer co-wrote "The Christmas Song" ("Chestnuts roasting on an open fire")?', 'Mel Tormé', 'Nat King Cole', 'Bing Crosby', 'Frank Sinatra'),
  q('Songs', 'Which carol did Phillips Brooks write after a visit to the Holy Land?', 'O Little Town of Bethlehem', 'O Come, All Ye Faithful', 'Hark! The Herald Angels Sing', 'It Came Upon the Midnight Clear'),
  q('Songs', 'Which chorus of Handel\'s "Messiah" famously brings audiences to their feet?', 'Hallelujah', 'For unto Us a Child Is Born', 'Glory to God', 'Worthy Is the Lamb'),
  q('Songs', 'According to Guinness World Records, which is the best-selling single of all time?', 'White Christmas, by Bing Crosby', 'All I Want for Christmas Is You, by Mariah Carey', 'Candle in the Wind 1997, by Elton John', 'Jingle Bell Rock, by Bobby Helms'),
  q('Songs', 'The tune of "Deck the Halls" comes from which country?', 'Wales', 'Scotland', 'Ireland', 'Germany'),
  q('Songs', 'What is "O Tannenbaum" about?', 'A fir tree', 'A snowy mountain', 'A church bell', 'A sleigh ride'),
  quote('Songs', 'Which song are these lyrics from?', 'Later on, we\'ll conspire, as we dream by the fire', 'Winter Wonderland', 'Let It Snow! Let It Snow! Let It Snow!', 'Baby, It\'s Cold Outside', 'Sleigh Ride'),
  quote('Songs', 'Which song are these lyrics from?', 'Hark how the bells, sweet silver bells, all seem to say, throw cares away', 'Carol of the Bells', 'Silver Bells', 'Jingle Bells', 'I Heard the Bells on Christmas Day'),
  quote('Songs', 'Which song are these lyrics from?', 'Said the night wind to the little lamb, "Do you see what I see?"', 'Do You Hear What I Hear?', 'The Little Drummer Boy', 'Away in a Manger', 'Mary\'s Boy Child'),
  num('Songs', 'Add up every gift in all twelve verses of "The Twelve Days of Christmas." How many gifts is that?', 364, 300, 'gifts'),
  num('Songs', 'In what year did Mariah Carey release "All I Want for Christmas Is You"?', 1994, 20),
  order('Songs', 'Put these songs in order of when they were written.', 'Earliest first',
    ['Silent Night', '1818'], ['Jingle Bells', '1857'], ['White Christmas', '1942'], ['All I Want for Christmas Is You', '1994']),

  // ── Traditions ──────────────────────────────────────────────
  q('Traditions', 'Decorated Christmas trees in the home began in which country?', 'Germany', 'England', 'Sweden', 'France'),
  q('Traditions', 'Poinsettias are native to which country?', 'Mexico', 'Brazil', 'Spain', 'Egypt'),
  q('Traditions', 'Who commissioned the first commercial Christmas card, in 1843?', 'Sir Henry Cole', 'Charles Dickens', 'Prince Albert', 'Queen Victoria'),
  q('Traditions', 'Saint Nicholas, who inspired Santa Claus, was bishop of Myra, in what is now which country?', 'Turkey', 'Greece', 'Italy', 'The Netherlands'),
  q('Traditions', 'The Twelve Days of Christmas end on the eve of which feast?', 'Epiphany', 'Candlemas', 'New Year\'s Day', 'St. Stephen\'s Day'),
  q('Traditions', 'Which newspaper printed "Yes, Virginia, there is a Santa Claus" in 1897?', 'The Sun, of New York', 'The New York Times', 'The New York Herald', 'The Boston Globe'),
  q('Traditions', 'Which of Santa\'s reindeer is named for the German word for thunder?', 'Donner', 'Blitzen', 'Comet', 'Vixen'),
  q('Traditions', 'Whose drawings in Harper\'s Weekly, from the 1860s on, helped fix the modern picture of Santa?', 'Thomas Nast', 'Norman Rockwell', 'Haddon Sundblom', 'Winslow Homer'),
  q('Traditions', 'What is wassail?', 'A hot spiced drink', 'A kind of fruitcake', 'A Christmas wreath', 'A one-horse sleigh'),
  q('Traditions', 'What is the day after Christmas called in Britain?', 'Boxing Day', 'Plum Day', 'Stocking Day', 'Holly Day'),
  num('Traditions', 'In what year did Christmas become a U.S. federal holiday?', 1870, 40),
  num('Traditions', 'In what year did construction workers put up the first Christmas tree at Rockefeller Center?', 1931, 30),
  order('Traditions', 'Put these reindeer in the order they are named in "A Visit from St. Nicholas."', 'First named first',
    ['Dasher', '1st'], ['Prancer', '3rd'], ['Comet', '5th'], ['Cupid', '6th']),

  // ── Around the World ────────────────────────────────────────
  q('Around the World', 'In which country is a bucket of KFC a popular Christmas dinner?', 'Japan', 'South Korea', 'Australia', 'Brazil'),
  q('Around the World', 'In Icelandic folklore, how many Yule Lads visit in the nights before Christmas?', '13', '12', '9', '24'),
  q('Around the World', 'The Feast of the Seven Fishes on Christmas Eve has its roots in which country?', 'Italy', 'Spain', 'Portugal', 'Greece'),
  q('Around the World', 'What are the nine nights of processions before Christmas called in Mexico?', 'Las Posadas', 'Las Mañanitas', 'La Quinceañera', 'Día de Reyes'),
  q('Around the World', 'Which horned figure of Alpine folklore comes for naughty children in early December?', 'Krampus', 'La Befana', 'Père Noël', 'Sinterklaas'),
  q('Around the World', 'In Italy, who brings children gifts on the eve of Epiphany?', 'La Befana', 'Babbo Natale', 'Krampus', 'Saint Lucy'),
  q('Around the World', 'Sinterklaas is said to arrive in the Netherlands by steamboat from which country?', 'Spain', 'Finland', 'Turkey', 'Norway'),
  q('Around the World', 'Which city sends London a Christmas tree for Trafalgar Square every year?', 'Oslo', 'Stockholm', 'Copenhagen', 'Helsinki'),
  q('Around the World', 'In Sweden, whose feast day on December 13 features girls in white with crowns of candles?', 'Saint Lucy', 'Saint Bridget', 'Saint Agnes', 'Saint Cecilia'),
  q('Around the World', 'What is the traditional French Christmas cake shaped like a log?', 'Bûche de Noël', 'Galette des Rois', 'Croquembouche', 'Kouign-amann'),
  q('Around the World', 'Stollen, the fruit bread dusted with sugar, comes from which country?', 'Germany', 'Austria', 'Italy', 'Denmark'),
  num('Around the World', 'Christmas Island, in the Indian Ocean, was named on Christmas Day in what year?', 1643, 100),
  order('Around the World', 'Which of these places reaches Christmas morning first?', 'First to celebrate first',
    ['Kiritimati, Kiribati', 'UTC+14'], ['Auckland, New Zealand', 'UTC+13'], ['Tokyo, Japan', 'UTC+9'], ['London, England', 'UTC+0']),

  // ── History ─────────────────────────────────────────────────
  q('History', 'What was the unofficial ceasefire between British and German soldiers in December 1914 called?', 'The Christmas Truce', 'The Peace of Flanders', 'The Silent Night Accord', 'The Yuletide Armistice'),
  q('History', 'Christmas was banned in England in the 1640s and 1650s under which government?', 'Oliver Cromwell\'s Puritans', 'Henry VIII', 'Queen Elizabeth I', 'King John'),
  q('History', 'Whose German-born husband helped make Christmas trees fashionable in Britain?', 'Queen Victoria\'s', 'Queen Anne\'s', 'Queen Mary I\'s', 'Queen Elizabeth II\'s'),
  q('History', 'Which American colony banned celebrating Christmas from 1659 to 1681?', 'Massachusetts Bay', 'Virginia', 'Pennsylvania', 'New Amsterdam'),
  q('History', 'On Christmas Eve 1968, the Apollo 8 crew read from which book while orbiting the moon?', 'Genesis', 'Psalms', 'The Gospel of Luke', 'Exodus'),
  q('History', 'George Washington crossed which river on Christmas night, 1776?', 'The Delaware', 'The Hudson', 'The Potomac', 'The Susquehanna'),
  q('History', 'Who was crowned emperor in Rome on Christmas Day in the year 800?', 'Charlemagne', 'Constantine', 'Justinian', 'Otto the Great'),
  q('History', 'The first electric Christmas tree lights were made in 1882 by a partner of which inventor?', 'Thomas Edison', 'Nikola Tesla', 'Alexander Graham Bell', 'George Westinghouse'),
  q('History', 'Where does the X in "Xmas" come from?', 'The Greek letter chi, the first letter of "Christ"', 'The Roman numeral for ten', 'A cross drawn by medieval monks', 'A newspaper abbreviation from the 1900s'),
  num('History', 'William the Conqueror was crowned king of England on Christmas Day in what year?', 1066, 150),
  order('History', 'Put these Christmas Day events in order.', 'Earliest first',
    ['Charlemagne is crowned emperor', '800'], ['William the Conqueror is crowned', '1066'], ['Washington crosses the Delaware', '1776'], ['The Christmas Truce', '1914']),
  order('History', 'Put these Christmas firsts in order.', 'Earliest first',
    ['First commercial Christmas card', '1843'], ['First electric tree lights', '1882'], ['First Rockefeller Center tree', '1931'], ['Apollo 8 orbits the moon at Christmas', '1968']),
];
