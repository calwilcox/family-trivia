// Question bank, second edition (2026-11-27). The first bank, played on Thanksgiving,
// is retired in archive/; nothing here reuses a fact from it.
//
// Four kinds:
//   q(...)     multiple choice: category, question, correct answer, three wrong answers
//   quote(...) "who said it?": category, prompt, the quote, correct answer, three wrong answers
//   num(...)   closest number wins: category, question, answer, scale, unit
//              (scale = how far off earns zero points; closer earns more)
//   order(...) put them in order: category, question, direction label, then four
//              [item, detail] pairs listed in the CORRECT order (detail shows at the reveal)
// Answer and item order are shuffled at game time.

export const CATEGORIES = ['Literature', 'Film', 'Pop Culture', 'History', 'Geography', 'Sports'];

// With "Weighted mix" on, each category's share of a round, relative to "questions per category".
// At 4 per category: 6 literature, 5 film, 5 pop culture, 3 each of the rest.
export const WEIGHTS = { 'Literature': 1.5, 'Film': 1.25, 'Pop Culture': 1.25, 'History': 0.75, 'Geography': 0.75, 'Sports': 0.75 };

const q = (c, question, answer, ...wrong) => ({ c, type: 'choice', q: question, a: answer, w: wrong });
const quote = (c, prompt, text, answer, ...wrong) => ({ c, type: 'choice', q: prompt, quote: text, a: answer, w: wrong });
const num = (c, question, answer, scale, unit = '') => ({ c, type: 'number', q: question, a: answer, scale, unit });
const order = (c, question, dir, ...items) => ({ c, type: 'order', q: question, dir, items });

export const QUESTIONS = [
  // ── Literature ──────────────────────────────────────────────
  q('Literature', 'In "Pride and Prejudice," what is the name of Mr. Darcy\'s estate?', 'Pemberley', 'Netherfield', 'Rosings', 'Longbourn'),
  q('Literature', 'In "Jane Eyre," what is the name of Mr. Rochester\'s house, where Jane comes to work as a governess?', 'Thornfield Hall', 'Ferndean Manor', 'Lowood', 'Moor House'),
  q('Literature', 'Who narrates "The Great Gatsby"?', 'Nick Carraway', 'Tom Buchanan', 'Jordan Baker', 'Jay Gatsby'),
  q('Literature', 'What is the name of Captain Ahab\'s ship in "Moby-Dick"?', 'The Pequod', 'The Rachel', 'The Essex', 'The Nautilus'),
  q('Literature', 'In "To Kill a Mockingbird," what is Scout\'s real first name?', 'Jean Louise', 'Mary Louise', 'Caroline', 'Harper'),
  q('Literature', 'In Orwell\'s "1984," where is Winston made to face his worst fear?', 'Room 101', 'Room 237', 'The Chestnut Tree Café', 'The Ministry of Plenty'),
  q('Literature', 'Which Thomas Hardy novel follows Bathsheba Everdene and her three suitors?', 'Far from the Madding Crowd', 'Tess of the d\'Urbervilles', 'Jude the Obscure', 'The Mayor of Casterbridge'),
  q('Literature', 'In "Les Misérables," what crime first sends Jean Valjean to prison?', 'Stealing a loaf of bread', 'Stealing silver candlesticks', 'Poaching a deer', 'Striking a soldier'),
  q('Literature', 'In "The Count of Monte Cristo," Edmond Dantès is imprisoned in which island fortress?', 'Château d\'If', 'The Bastille', 'Mont-Saint-Michel', 'Fort Boyard'),
  q('Literature', 'Mary Shelley began "Frankenstein" during a ghost-story contest at a villa on which lake?', 'Lake Geneva', 'Lake Como', 'Lake Lucerne', 'Lake Windermere'),
  q('Literature', 'Pierre Bezukhov and Natasha Rostova are characters in which novel?', 'War and Peace', 'Anna Karenina', 'Fathers and Sons', 'Doctor Zhivago'),
  q('Literature', 'In "Treasure Island," what is the name of Long John Silver\'s parrot?', 'Captain Flint', 'Polly', 'Billy Bones', 'Ben Gunn'),
  q('Literature', 'In "The Picture of Dorian Gray," who paints the portrait?', 'Basil Hallward', 'Lord Henry Wotton', 'Alan Campbell', 'Sibyl Vane'),
  q('Literature', 'William Faulkner set many of his novels in which fictional Mississippi county?', 'Yoknapatawpha', 'Maycomb', 'Winesburg', 'Gilead'),
  q('Literature', 'In "The Adventures of Tom Sawyer," what chore does Tom trick his friends into doing for him?', 'Whitewashing a fence', 'Painting a barn', 'Chopping firewood', 'Hoeing the garden'),
  q('Literature', 'Which Tolkien book was published after his death, edited by his son Christopher?', 'The Silmarillion', 'Farmer Giles of Ham', 'The Adventures of Tom Bombadil', 'Smith of Wootton Major'),
  q('Literature', 'In "The Silver Chair," which gloomy Marsh-wiggle guides Jill and Eustace?', 'Puddleglum', 'Trumpkin', 'Glimfeather', 'Reepicheep'),
  q('Literature', 'Charles Dickens died leaving which novel unfinished?', 'The Mystery of Edwin Drood', 'Our Mutual Friend', 'Little Dorrit', 'Hard Times'),
  q('Literature', 'At the end of Steinbeck\'s "The Pearl," what do Kino and Juana do with the great pearl?', 'Throw it back into the sea', 'Sell it in the capital', 'Give it to the church', 'Bury it with their son'),
  q('Literature', 'Hemingway\'s memoir "A Moveable Feast" recalls his young years in which city?', 'Paris', 'Madrid', 'Havana', 'Venice'),
  q('Literature', 'Dostoevsky\'s "The House of the Dead" draws on his years in a prison camp where?', 'Siberia', 'The Crimea', 'The Caucasus', 'Finland'),
  q('Literature', 'Which Brontë sister wrote "The Tenant of Wildfell Hall"?', 'Anne', 'Charlotte', 'Emily', 'Their brother, Branwell'),
  q('Literature', 'Anne Elliot is the heroine of which Jane Austen novel?', 'Persuasion', 'Emma', 'Mansfield Park', 'Northanger Abbey'),
  q('Literature', 'In "The Scarlet Letter," who is the father of Hester Prynne\'s daughter, Pearl?', 'Arthur Dimmesdale', 'Roger Chillingworth', 'Governor Bellingham', 'John Wilson'),

  quote('Literature', 'Who wrote it?', 'Reader, I married him.', 'Charlotte Brontë', 'Emily Brontë', 'Jane Austen', 'George Eliot'),
  quote('Literature', 'Who wrote it?', 'So we beat on, boats against the current, borne back ceaselessly into the past.', 'F. Scott Fitzgerald', 'Ernest Hemingway', 'William Faulkner', 'John Steinbeck'),
  quote('Literature', 'Who wrote it?', 'The past is never dead. It\'s not even past.', 'William Faulkner', 'F. Scott Fitzgerald', 'Mark Twain', 'Cormac McCarthy'),
  quote('Literature', 'Who wrote it?', 'I would prefer not to.', 'Herman Melville', 'Franz Kafka', 'Nikolai Gogol', 'Charles Dickens'),
  quote('Literature', 'Who wrote it?', 'It was a bright cold day in April, and the clocks were striking thirteen.', 'George Orwell', 'Aldous Huxley', 'H.G. Wells', 'Ray Bradbury'),
  quote('Literature', 'Who wrote it?', 'Last night I dreamt I went to Manderley again.', 'Daphne du Maurier', 'Charlotte Brontë', 'Agatha Christie', 'Virginia Woolf'),
  quote('Literature', 'Who wrote it?', 'It\'s when you know you\'re licked before you begin but you begin anyway and you see it through no matter what.', 'Harper Lee', 'John Steinbeck', 'Mark Twain', 'William Faulkner'),

  num('Literature', 'In what year was "Moby-Dick" published?', 1851, 40),
  num('Literature', 'In what year was "Frankenstein" published?', 1818, 40),
  num('Literature', 'In "Les Misérables," how many years does Jean Valjean spend in prison before the story begins?', 19, 15, 'years'),
  num('Literature', 'In what year was "To Kill a Mockingbird" published?', 1960, 40),
  num('Literature', 'In what year was Orwell\'s "1984" published?', 1949, 30),

  order('Literature', 'Put these novels in order of publication.', 'Earliest first',
    ['Jane Eyre', '1847'], ['Madame Bovary', '1857'], ['War and Peace', '1869'], ['Adventures of Huckleberry Finn', '1884']),
  order('Literature', 'Put these authors in order of birth.', 'Earliest first',
    ['Jane Austen', '1775'], ['Charles Dickens', '1812'], ['Mark Twain', '1835'], ['Virginia Woolf', '1882']),
  order('Literature', 'Put these American novels in order of publication.', 'Earliest first',
    ['The Age of Innocence', '1920'], ['The Sound and the Fury', '1929'], ['The Catcher in the Rye', '1951'], ['On the Road', '1957']),
  order('Literature', 'Put these Russian novels in order of publication.', 'Earliest first',
    ['Eugene Onegin', '1833'], ['Dead Souls', '1842'], ['Fathers and Sons', '1862'], ['Anna Karenina', '1878']),
  order('Literature', 'Put these events from "The Lord of the Rings" in story order.', 'Earliest first',
    ['Bilbo\'s farewell party', 'The Fellowship of the Ring'], ['The Council of Elrond', 'The Fellowship of the Ring'], ['The Battle of Helm\'s Deep', 'The Two Towers'], ['The One Ring is destroyed', 'The Return of the King']),

  // ── Film ────────────────────────────────────────────────────
  q('Film', 'What is the name of the hotel in "The Shining"?', 'The Overlook', 'The Stanley', 'The Grand Budapest', 'The Bates Motel'),
  q('Film', 'Which film won the very first Academy Award for Best Picture?', 'Wings', 'The Jazz Singer', 'Sunrise', 'All Quiet on the Western Front'),
  q('Film', 'Who played Vito Corleone in "The Godfather"?', 'Marlon Brando', 'Robert De Niro', 'Al Pacino', 'James Caan'),
  q('Film', 'Who played Atticus Finch in the 1962 film of "To Kill a Mockingbird"?', 'Gregory Peck', 'James Stewart', 'Henry Fonda', 'Spencer Tracy'),
  q('Film', 'Who directed "Vertigo," "Rear Window," and "North by Northwest"?', 'Alfred Hitchcock', 'Billy Wilder', 'John Ford', 'Orson Welles'),
  q('Film', 'In "Citizen Kane," what turns out to be "Rosebud"?', 'A childhood sled', 'His first newspaper', 'A racehorse', 'His mother\'s locket'),
  q('Film', 'In "The Sound of Music," the von Trapp family flees which country?', 'Austria', 'Germany', 'Switzerland', 'Czechoslovakia'),
  q('Film', 'Who played Indiana Jones\'s father in "Indiana Jones and the Last Crusade"?', 'Sean Connery', 'Peter O\'Toole', 'Michael Caine', 'Richard Harris'),
  q('Film', 'Peter Jackson\'s "Lord of the Rings" trilogy was filmed in which country?', 'New Zealand', 'Ireland', 'Scotland', 'Iceland'),
  q('Film', 'In "Ratatouille," what is the name of the rat who longs to cook?', 'Remy', 'Emile', 'Gusteau', 'Linguini'),
  q('Film', 'In "The Matrix," which pill does Neo take?', 'The red pill', 'The blue pill', 'The green pill', 'Both pills'),
  q('Film', 'Andy Dufresne and Red are the main characters in which film?', 'The Shawshank Redemption', 'The Green Mile', 'Cool Hand Luke', 'Escape from Alcatraz'),
  q('Film', 'Audrey Hepburn won her Oscar for which film?', 'Roman Holiday', 'Breakfast at Tiffany\'s', 'Sabrina', 'My Fair Lady'),
  q('Film', '"Chariots of Fire" follows two British runners at which Olympic Games?', 'Paris, 1924', 'Stockholm, 1912', 'Berlin, 1936', 'London, 1948'),
  q('Film', 'In "It\'s a Wonderful Life," what happens every time a bell rings?', 'An angel gets his wings', 'A wish comes true', 'A soul goes to heaven', 'Someone falls in love'),
  q('Film', 'In "Groundhog Day," in which town is Phil Connors stuck reliving the same day?', 'Punxsutawney', 'Bedford Falls', 'Hill Valley', 'Amity Island'),
  q('Film', 'Which studio made "Spirited Away" and "My Neighbor Totoro"?', 'Studio Ghibli', 'Toei Animation', 'Madhouse', 'Aardman'),
  q('Film', 'Who composed the scores for "Star Wars," "Jaws," and the first "Harry Potter" films?', 'John Williams', 'Hans Zimmer', 'Howard Shore', 'Jerry Goldsmith'),
  q('Film', 'In which holiday film does Ralphie want a Red Ryder BB gun?', 'A Christmas Story', 'Home Alone', 'Elf', 'Miracle on 34th Street'),

  quote('Film', 'Which film?', 'I\'m gonna make him an offer he can\'t refuse.', 'The Godfather', 'Goodfellas', 'Scarface', 'The Untouchables'),
  quote('Film', 'Which film?', 'Fasten your seatbelts. It\'s going to be a bumpy night.', 'All About Eve', 'Sunset Boulevard', 'The Philadelphia Story', 'Double Indemnity'),
  quote('Film', 'Which film?', 'I\'ll have what she\'s having.', 'When Harry Met Sally…', 'Sleepless in Seattle', 'You\'ve Got Mail', 'Annie Hall'),
  quote('Film', 'Which film?', 'You can\'t handle the truth!', 'A Few Good Men', 'Jerry Maguire', 'The Firm', 'Top Gun'),
  quote('Film', 'Which film?', 'Houston, we have a problem.', 'Apollo 13', 'The Right Stuff', 'Armageddon', 'Gravity'),
  quote('Film', 'Which film?', 'Nobody puts Baby in a corner.', 'Dirty Dancing', 'Footloose', 'Grease', 'Flashdance'),
  quote('Film', 'Which film?', 'Mrs. Robinson, you\'re trying to seduce me. Aren\'t you?', 'The Graduate', 'The Apartment', 'Annie Hall', 'Tootsie'),

  num('Film', 'In "Back to the Future," how fast must the DeLorean go to travel through time?', 88, 60, 'mph'),
  num('Film', 'In what year was Disney\'s animated "The Lion King" released?', 1994, 25),
  num('Film', 'How many films are in the main "Harry Potter" series?', 8, 6, 'films'),
  num('Film', 'How many official James Bond films did Sean Connery make for Eon Productions?', 6, 5, 'films'),

  order('Film', 'Put these Best Picture winners in order.', 'Earliest first',
    ['The Sound of Music', '1965'], ['Annie Hall', '1977'], ['Schindler\'s List', '1993'], ['Gladiator', '2000']),
  order('Film', 'Put these Pixar films in order of release.', 'Earliest first',
    ['Finding Nemo', '2003'], ['The Incredibles', '2004'], ['WALL-E', '2008'], ['Inside Out', '2015']),
  order('Film', 'Put these James Bond actors in order of their first Bond film.', 'Earliest first',
    ['Roger Moore', 'Live and Let Die, 1973'], ['Timothy Dalton', 'The Living Daylights, 1987'], ['Pierce Brosnan', 'GoldenEye, 1995'], ['Daniel Craig', 'Casino Royale, 2006']),
  order('Film', 'Put these Hitchcock films in order of release.', 'Earliest first',
    ['Rear Window', '1954'], ['Vertigo', '1958'], ['North by Northwest', '1959'], ['The Birds', '1963']),

  // ── Pop Culture ─────────────────────────────────────────────
  q('Pop Culture', 'In "The Office," what does Dwight Schrute grow on his family farm?', 'Beets', 'Potatoes', 'Turnips', 'Pumpkins'),
  q('Pop Culture', 'In "Parks and Recreation," which rival town does Pawnee despise?', 'Eagleton', 'Hawkins', 'Scranton', 'Springfield'),
  q('Pop Culture', 'Which Queen song gave its name to the 2018 Freddie Mercury biopic?', 'Bohemian Rhapsody', 'We Are the Champions', 'Somebody to Love', 'Don\'t Stop Me Now'),
  q('Pop Culture', 'Which Beatle wrote and sang "Here Comes the Sun"?', 'George Harrison', 'John Lennon', 'Paul McCartney', 'Ringo Starr'),
  q('Pop Culture', 'In "Gilmore Girls," what is the name of Lorelai and Rory\'s town?', 'Stars Hollow', 'Cabot Cove', 'Mystic Falls', 'Sunnydale'),
  q('Pop Culture', 'In "SpongeBob SquarePants," which state is Sandy Cheeks from?', 'Texas', 'Oklahoma', 'Alaska', 'Florida'),
  q('Pop Culture', 'Mario first appeared in which 1981 arcade game?', 'Donkey Kong', 'Pac-Man', 'Galaga', 'Space Invaders'),
  q('Pop Culture', 'Tetris was invented in which country?', 'The Soviet Union', 'Japan', 'Finland', 'Hungary'),
  q('Pop Culture', 'What does the "J" stand for in Homer J. Simpson?', 'Jay', 'Joseph', 'James', 'Jebediah'),
  q('Pop Culture', 'Which singer is known as the "Queen of Soul"?', 'Aretha Franklin', 'Diana Ross', 'Gladys Knight', 'Tina Turner'),
  q('Pop Culture', 'What did Fred Rogers change into at the start of every episode of "Mister Rogers\' Neighborhood"?', 'A cardigan and sneakers', 'A bow tie and loafers', 'A flannel shirt and boots', 'A bathrobe and slippers'),
  q('Pop Culture', 'In "Downton Abbey," what title does Robert Crawley hold?', 'Earl of Grantham', 'Duke of Downton', 'Marquess of Yorkshire', 'Baron Crawley'),
  q('Pop Culture', '"Rolling in the Deep" is from which artist\'s album "21"?', 'Adele', 'Amy Winehouse', 'Florence + the Machine', 'Duffy'),
  q('Pop Culture', 'Which of these was one of the six weapons in the original game of Clue?', 'The lead pipe', 'A crossbow', 'A hatchet', 'A shovel'),
  q('Pop Culture', 'Which South Korean series has players compete in deadly versions of children\'s games for a cash prize?', 'Squid Game', 'Kingdom', 'Black Mirror', 'Sweet Home'),
  q('Pop Culture', 'In which city is the bar in "Cheers"?', 'Boston', 'Chicago', 'Philadelphia', 'Baltimore'),
  q('Pop Culture', '"M*A*S*H" follows a surgical unit during which war?', 'The Korean War', 'World War II', 'The Vietnam War', 'World War I'),
  q('Pop Culture', 'Which musician is nicknamed "The Boss"?', 'Bruce Springsteen', 'Bob Seger', 'Tom Petty', 'John Mellencamp'),
  q('Pop Culture', 'Which newspaper bought the word game Wordle in 2022?', 'The New York Times', 'The Washington Post', 'The Guardian', 'The Wall Street Journal'),
  q('Pop Culture', 'In "Ted Lasso," an American college football coach moves to England to coach which club?', 'AFC Richmond', 'Brentford', 'Wimbledon', 'Crystal Palace'),
  q('Pop Culture', 'LEGO comes from which country?', 'Denmark', 'Sweden', 'Germany', 'The Netherlands'),

  quote('Pop Culture', 'Which TV show?', 'Winter is coming.', 'Game of Thrones', 'The Witcher', 'Vikings', 'The Last Kingdom'),
  quote('Pop Culture', 'Which TV show?', 'Bazinga!', 'The Big Bang Theory', 'Community', 'How I Met Your Mother', 'New Girl'),
  quote('Pop Culture', 'Which TV show?', 'Did I do that?', 'Family Matters', 'Full House', 'Saved by the Bell', 'Step by Step'),
  quote('Pop Culture', 'Which TV show?', 'Live long and prosper.', 'Star Trek', 'Battlestar Galactica', 'Doctor Who', 'The Twilight Zone'),

  num('Pop Culture', 'How many seasons did "Friends" run?', 10, 6, 'seasons'),
  num('Pop Culture', 'In what year did the first iPhone go on sale?', 2007, 15),
  num('Pop Culture', 'How many Pokémon were in the original Red and Blue games?', 151, 100, 'Pokémon'),
  num('Pop Culture', 'In what year did "The Simpsons" premiere as its own half-hour series?', 1989, 20),

  order('Pop Culture', 'Put these game consoles in order of their U.S. release.', 'Earliest first',
    ['Nintendo Entertainment System', '1985'], ['PlayStation', '1995'], ['Xbox', '2001'], ['Wii', '2006']),
  order('Pop Culture', 'Put these sitcoms in order of their premiere.', 'Earliest first',
    ['I Love Lucy', '1951'], ['The Brady Bunch', '1969'], ['Cheers', '1982'], ['Seinfeld', '1989']),
  order('Pop Culture', 'Put these websites in order of launch.', 'Earliest first',
    ['Facebook', '2004'], ['YouTube', '2005'], ['Twitter', '2006'], ['Instagram', '2010']),

  // ── History ─────────────────────────────────────────────────
  q('History', 'Who was the first emperor of Rome?', 'Augustus', 'Julius Caesar', 'Tiberius', 'Nero'),
  q('History', 'Which treaty formally ended World War I between the Allies and Germany?', 'The Treaty of Versailles', 'The Treaty of Paris', 'The Treaty of Ghent', 'The Peace of Westphalia'),
  q('History', 'Which was the first state to ratify the U.S. Constitution?', 'Delaware', 'Pennsylvania', 'Virginia', 'Massachusetts'),
  q('History', 'In 1922, Howard Carter found the nearly intact tomb of which pharaoh?', 'Tutankhamun', 'Ramesses II', 'Khufu', 'Akhenaten'),
  q('History', 'Who was the first person in space?', 'Yuri Gagarin', 'Alan Shepard', 'John Glenn', 'Valentina Tereshkova'),
  q('History', 'Who was U.S. president during the War of 1812?', 'James Madison', 'Thomas Jefferson', 'James Monroe', 'John Adams'),
  q('History', 'Suleiman the Magnificent ruled which empire?', 'The Ottoman Empire', 'The Mughal Empire', 'The Persian Empire', 'The Byzantine Empire'),
  q('History', 'Who was the first U.S. Secretary of the Treasury?', 'Alexander Hamilton', 'Albert Gallatin', 'John Jay', 'Robert Morris'),
  q('History', 'Before Elizabeth II, who was Britain\'s longest-reigning monarch?', 'Queen Victoria', 'George III', 'Elizabeth I', 'Henry VIII'),
  q('History', 'Which Shoshone woman helped guide the Lewis and Clark expedition?', 'Sacagawea', 'Pocahontas', 'Winnemucca', 'Nampeyo'),
  q('History', 'The D-Day landings of June 1944 took place in which region of France?', 'Normandy', 'Brittany', 'Provence', 'Picardy'),
  q('History', 'Who was the first president to live in the White House?', 'John Adams', 'George Washington', 'Thomas Jefferson', 'James Madison'),

  num('History', 'The "Hundred Years\' War" actually lasted how many years?', 116, 60, 'years'),
  num('History', 'In what year was the Battle of Waterloo?', 1815, 60),
  num('History', 'How many people signed the Declaration of Independence?', 56, 40, 'signers'),
  num('History', 'In what year did the Wright brothers make their first powered flight?', 1903, 30),

  order('History', 'Put these events in order.', 'Earliest first',
    ['Julius Caesar assassinated', '44 BC'], ['Fall of the Western Roman Empire', 'AD 476'], ['Charlemagne crowned emperor', '800'], ['First Crusade begins', '1096']),
  order('History', 'Put these presidents in the order they took office.', 'Earliest first',
    ['Abraham Lincoln', '1861'], ['Theodore Roosevelt', '1901'], ['Franklin D. Roosevelt', '1933'], ['John F. Kennedy', '1961']),
  order('History', 'Put these inventions in order.', 'Earliest first',
    ['Gutenberg\'s printing press', 'c. 1440'], ['The telescope', '1608'], ['Watt\'s steam engine', '1769'], ['The telephone', '1876']),

  // ── Geography ───────────────────────────────────────────────
  q('Geography', 'What is the capital of Canada?', 'Ottawa', 'Toronto', 'Montreal', 'Vancouver'),
  q('Geography', 'What is the largest desert in the world, counting cold deserts?', 'Antarctica', 'The Sahara', 'The Arctic', 'The Gobi'),
  q('Geography', 'Which river flows through Vienna, Budapest, and Belgrade?', 'The Danube', 'The Rhine', 'The Elbe', 'The Vistula'),
  q('Geography', 'Counting its overseas territories, which country spans the most time zones?', 'France', 'Russia', 'The United States', 'The United Kingdom'),
  q('Geography', 'What is the capital of Brazil?', 'Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'),
  q('Geography', 'Crater Lake, the deepest lake in the U.S., is in which state?', 'Oregon', 'Washington', 'Idaho', 'California'),
  q('Geography', 'Mount Everest sits on the border of Nepal and which other country?', 'China', 'India', 'Bhutan', 'Pakistan'),
  q('Geography', 'What is the largest country that lies entirely within Europe?', 'Ukraine', 'France', 'Spain', 'Germany'),
  q('Geography', 'The Great Barrier Reef lies off the coast of which Australian state?', 'Queensland', 'New South Wales', 'Western Australia', 'Victoria'),
  q('Geography', 'Which is the only Great Lake entirely within the United States?', 'Lake Michigan', 'Lake Superior', 'Lake Erie', 'Lake Ontario'),
  q('Geography', 'What is the capital of Morocco?', 'Rabat', 'Casablanca', 'Marrakesh', 'Fez'),
  q('Geography', 'Which mountain range forms the border between France and Spain?', 'The Pyrenees', 'The Alps', 'The Apennines', 'The Cantabrian Mountains'),
  q('Geography', 'Which country is completely surrounded by South Africa?', 'Lesotho', 'Eswatini', 'Botswana', 'Malawi'),
  q('Geography', 'Which canal links the Mediterranean Sea and the Red Sea?', 'The Suez Canal', 'The Panama Canal', 'The Kiel Canal', 'The Corinth Canal'),

  num('Geography', 'How long is the Grand Canyon, in miles?', 277, 200, 'miles'),
  num('Geography', 'How many independent countries are in South America?', 12, 8, 'countries'),
  num('Geography', 'About how deep is the deepest point of the Mariana Trench, in feet?', 36000, 15000, 'feet'),

  order('Geography', 'Put these U.S. states in order by area.', 'Largest first',
    ['Alaska', '665,000 sq mi'], ['Texas', '269,000 sq mi'], ['California', '164,000 sq mi'], ['Montana', '147,000 sq mi']),
  order('Geography', 'Put these mountains in order by height.', 'Tallest first',
    ['Aconcagua', '22,838 ft'], ['Denali', '20,310 ft'], ['Kilimanjaro', '19,341 ft'], ['Mont Blanc', '15,774 ft']),
  order('Geography', 'Put these cities in order from west to east.', 'Westernmost first',
    ['San Francisco', '122.4° W'], ['Salt Lake City', '111.9° W'], ['Chicago', '87.6° W'], ['Boston', '71.1° W']),

  // ── Sports (basketball & football only) ─────────────────────
  q('Sports', 'Which team drafted Kobe Bryant in 1996, then traded him to the Lakers?', 'Charlotte Hornets', 'Philadelphia 76ers', 'New Jersey Nets', 'Boston Celtics'),
  q('Sports', 'Michael Jordan played college basketball for which school?', 'North Carolina', 'Duke', 'Kentucky', 'Georgetown'),
  q('Sports', 'How many personal fouls disqualify a player in an NBA game?', 'Six', 'Five', 'Four', 'Seven'),
  q('Sports', 'Which NFL team plays its home games at Lambeau Field?', 'Green Bay Packers', 'Chicago Bears', 'Minnesota Vikings', 'Detroit Lions'),
  q('Sports', 'Who was the first pick in the 1984 NBA Draft, two spots ahead of Michael Jordan?', 'Hakeem Olajuwon', 'Sam Bowie', 'Patrick Ewing', 'Charles Barkley'),
  q('Sports', 'Who holds the NFL record for career rushing yards?', 'Emmitt Smith', 'Walter Payton', 'Barry Sanders', 'Frank Gore'),
  q('Sports', 'How many points is a safety worth in football?', 'Two', 'One', 'Three', 'Six'),
  q('Sports', 'What is Magic Johnson\'s real first name?', 'Earvin', 'Marvin', 'Ervin', 'Melvin'),
  q('Sports', 'Bevo the longhorn is the mascot of which college?', 'Texas', 'Texas A&M', 'Oklahoma State', 'TCU'),
  q('Sports', 'Who coached the Chicago Bulls to six NBA titles in the 1990s?', 'Phil Jackson', 'Pat Riley', 'Chuck Daly', 'Red Auerbach'),
  q('Sports', 'Which NBA star was nicknamed "The Mailman"?', 'Karl Malone', 'Charles Barkley', 'Dominique Wilkins', 'Patrick Ewing'),
  q('Sports', 'Which team won the first College Football Playoff championship, in January 2015?', 'Ohio State', 'Oregon', 'Alabama', 'Florida State'),
  q('Sports', 'Which coach has won the most games in NFL history?', 'Don Shula', 'Bill Belichick', 'George Halas', 'Tom Landry'),
  q('Sports', 'Which quarterback started 297 straight regular-season games, an NFL record?', 'Brett Favre', 'Peyton Manning', 'Philip Rivers', 'Eli Manning'),

  num('Sports', 'What was Michael Jordan\'s career scoring average, in points per game?', 30.1, 15, 'points per game'),
  num('Sports', 'In what year was the first NCAA men\'s basketball tournament?', 1939, 40),

  order('Sports', 'Put these players in order of when they were drafted.', 'Earliest first',
    ['Shaquille O\'Neal', '1992'], ['Tim Duncan', '1997'], ['LeBron James', '2003'], ['Stephen Curry', '2009']),
  order('Sports', 'Put these quarterbacks in order of their first Super Bowl win.', 'Earliest first',
    ['Terry Bradshaw', 'Super Bowl IX'], ['Joe Montana', 'Super Bowl XVI'], ['John Elway', 'Super Bowl XXXII'], ['Peyton Manning', 'Super Bowl XLI']),
];
