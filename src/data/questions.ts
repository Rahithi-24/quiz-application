export type CategoryId = "gk" | "fun" | "science" | "geo" | "sports" | "tech";
export type ArenaId = CategoryId | "mix";
export type DifficultyId = "easy" | "normal" | "hard";

export interface Question {
  q: string;
  options: [string, string, string, string];
  answer: number;
}

export interface RoundQuestion extends Question {
  category: CategoryId;
}

export const ROUND_SIZE = 10;
export const EXTRA_TIME_MS = 10_000;

/* ---------- Difficulty ---------- */

export interface DifficultyMeta {
  id: DifficultyId;
  label: string;
  timeMs: number;
  multiplier: number;
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyMeta> = {
  easy: { id: "easy", label: "Chill", timeMs: 22_000, multiplier: 0.75 },
  normal: { id: "normal", label: "Classic", timeMs: 15_000, multiplier: 1 },
  hard: { id: "hard", label: "Blitz", timeMs: 8_000, multiplier: 1.5 },
};

export const DIFFICULTY_ORDER: DifficultyId[] = ["easy", "normal", "hard"];

/* ---------- Arenas ---------- */

export interface ArenaMeta {
  id: ArenaId;
  name: string;
  tagline: string;
  tile: string;
  hoverBorder: string;
  textAccent: string;
  glow: string;
  chip: string;
  bar: string;
}

export const ARENAS: Record<ArenaId, ArenaMeta> = {
  mix: {
    id: "mix",
    name: "All-Star Mix",
    tagline: "Every arena shuffled into one unpredictable round.",
    tile: "from-fuchsia-500 via-amber-400 to-cyan-400",
    hoverBorder: "hover:border-white/50",
    textAccent: "text-white/70",
    glow: "bg-white/10",
    chip: "border-white/25 bg-white/10 text-white/80",
    bar: "bg-white/70",
  },
  gk: {
    id: "gk",
    name: "General Knowledge",
    tagline: "World facts and classics that never age.",
    tile: "from-fuchsia-500 to-violet-600",
    hoverBorder: "hover:border-fuchsia-400/60",
    textAccent: "text-fuchsia-300",
    glow: "bg-fuchsia-500/25",
    chip: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-200",
    bar: "bg-fuchsia-400",
  },
  fun: {
    id: "fun",
    name: "Fun & Entertainment",
    tagline: "Movies, cartoons and pop-culture chaos.",
    tile: "from-cyan-400 to-sky-600",
    hoverBorder: "hover:border-cyan-300/60",
    textAccent: "text-cyan-300",
    glow: "bg-cyan-400/20",
    chip: "border-cyan-300/30 bg-cyan-300/10 text-cyan-200",
    bar: "bg-cyan-400",
  },
  science: {
    id: "science",
    name: "Science & Nature",
    tagline: "Atoms, animals and everything in orbit.",
    tile: "from-emerald-400 to-teal-600",
    hoverBorder: "hover:border-emerald-300/60",
    textAccent: "text-emerald-300",
    glow: "bg-emerald-400/20",
    chip: "border-emerald-300/30 bg-emerald-300/10 text-emerald-200",
    bar: "bg-emerald-400",
  },
  geo: {
    id: "geo",
    name: "Geography",
    tagline: "Capitals, rivers, peaks and borders.",
    tile: "from-amber-400 to-orange-600",
    hoverBorder: "hover:border-amber-300/60",
    textAccent: "text-amber-300",
    glow: "bg-amber-400/20",
    chip: "border-amber-300/30 bg-amber-300/10 text-amber-200",
    bar: "bg-amber-400",
  },
  sports: {
    id: "sports",
    name: "Sports",
    tagline: "Rules, records and legendary tournaments.",
    tile: "from-rose-400 to-pink-600",
    hoverBorder: "hover:border-rose-300/60",
    textAccent: "text-rose-300",
    glow: "bg-rose-400/20",
    chip: "border-rose-300/30 bg-rose-300/10 text-rose-200",
    bar: "bg-rose-400",
  },
  tech: {
    id: "tech",
    name: "Technology",
    tagline: "Gadgets, code and the people behind them.",
    tile: "from-indigo-400 to-blue-600",
    hoverBorder: "hover:border-indigo-300/60",
    textAccent: "text-indigo-300",
    glow: "bg-indigo-400/25",
    chip: "border-indigo-300/30 bg-indigo-300/10 text-indigo-200",
    bar: "bg-indigo-400",
  },
};

export const CATEGORY_ORDER: CategoryId[] = ["gk", "fun", "science", "geo", "sports", "tech"];
export const ARENA_ORDER: ArenaId[] = ["mix", ...CATEGORY_ORDER];

export function isArenaId(value: unknown): value is ArenaId {
  return typeof value === "string" && value in ARENAS;
}

/** Resolves an arena from its display name (used for scores saved by older versions). */
export function arenaIdByName(name: string): ArenaId | null {
  return ARENA_ORDER.find((id) => ARENAS[id].name === name) ?? null;
}

/* ---------- Question bank ---------- */

export const BANK: Record<CategoryId, Question[]> = {
  gk: [
    { q: "What is the capital of India?", options: ["Mumbai", "New Delhi", "Kolkata", "Chennai"], answer: 1 },
    { q: "Who invented the telephone?", options: ["Thomas Edison", "Nikola Tesla", "Alexander Graham Bell", "Isaac Newton"], answer: 2 },
    { q: "Which planet is known as the Red Planet?", options: ["Venus", "Jupiter", "Mars", "Saturn"], answer: 2 },
    { q: "What is the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3 },
    { q: "How many continents are there?", options: ["5", "6", "7", "8"], answer: 2 },
    { q: "Who painted the Mona Lisa?", options: ["Pablo Picasso", "Leonardo da Vinci", "Vincent van Gogh", "Claude Monet"], answer: 1 },
    { q: "Which country has the largest population?", options: ["USA", "India", "China", "Brazil"], answer: 1 },
    { q: "What does H₂O represent?", options: ["Oxygen", "Hydrogen", "Water", "Carbon"], answer: 2 },
    { q: "Who wrote Romeo and Juliet?", options: ["Charles Dickens", "William Shakespeare", "Mark Twain", "Jane Austen"], answer: 1 },
    { q: "Which is the smallest country in the world?", options: ["Monaco", "Vatican City", "Malta", "Nauru"], answer: 1 },
    { q: "What is the currency of Japan?", options: ["Won", "Yuan", "Yen", "Ringgit"], answer: 2 },
    { q: "Which gas do plants absorb from the atmosphere?", options: ["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"], answer: 1 },
    { q: "What is the hardest natural substance on Earth?", options: ["Gold", "Iron", "Diamond", "Quartz"], answer: 2 },
    { q: "Which organ pumps blood through the human body?", options: ["Brain", "Liver", "Heart", "Lungs"], answer: 2 },
    { q: "The Great Barrier Reef is located near which country?", options: ["Australia", "Brazil", "Japan", "Egypt"], answer: 0 },
    { q: "Which is the longest river in the world?", options: ["Nile", "Amazon", "Yangtze", "Danube"], answer: 0 },
  ],
  fun: [
    { q: "What color is a Smurf?", options: ["Red", "Green", "Blue", "Yellow"], answer: 2 },
    { q: "How many legs does a spider have?", options: ["6", "8", "10", "12"], answer: 1 },
    { q: "What color is Pikachu?", options: ["Red", "Blue", "Yellow", "Green"], answer: 2 },
    { q: "Which superhero carries a vibranium shield?", options: ["Iron Man", "Thor", "Captain America", "Hulk"], answer: 2 },
    { q: "Which fruit do the Minions love the most?", options: ["Apple", "Banana", "Mango", "Grape"], answer: 1 },
    { q: "How many Harry Potter movies are there?", options: ["6", "7", "8", "9"], answer: 2 },
    { q: "What is Batman's real name?", options: ["Clark Kent", "Bruce Wayne", "Tony Stark", "Peter Parker"], answer: 1 },
    { q: "Simba from The Lion King is which animal?", options: ["Tiger", "Bear", "Lion", "Elephant"], answer: 2 },
    { q: "What does DNA stand for?", options: ["Do Not Ask", "Deoxyribonucleic Acid", "Digital Network Access", "None of these"], answer: 1 },
    { q: "How many zeros are in one million?", options: ["5", "6", "7", "8"], answer: 1 },
    { q: "What is the name of Mickey Mouse's pet dog?", options: ["Goofy", "Pluto", "Snoopy", "Bolt"], answer: 1 },
    { q: "Which movie features a clownfish named Nemo?", options: ["Shark Tale", "Finding Nemo", "The Little Mermaid", "Moana"], answer: 1 },
    { q: "What is SpongeBob's pet snail called?", options: ["Gary", "Jerry", "Larry", "Barry"], answer: 0 },
    { q: "Which company creates the iPhone?", options: ["Samsung", "Google", "Apple", "Sony"], answer: 2 },
    { q: "What is the name of the cowboy in Toy Story?", options: ["Buzz", "Woody", "Jessie", "Rex"], answer: 1 },
    { q: "How many days are there in a leap year?", options: ["364", "365", "366", "367"], answer: 2 },
  ],
  science: [
    { q: "What is the chemical symbol for gold?", options: ["Ag", "Au", "Gd", "Go"], answer: 1 },
    { q: "How many bones are in the adult human body?", options: ["186", "206", "226", "246"], answer: 1 },
    { q: "Which is the largest planet in our solar system?", options: ["Saturn", "Neptune", "Jupiter", "Earth"], answer: 2 },
    { q: "Roughly how fast does light travel in a vacuum?", options: ["30,000 km/s", "150,000 km/s", "300,000 km/s", "1,000,000 km/s"], answer: 2 },
    { q: "Which part of the blood fights infection?", options: ["Red blood cells", "White blood cells", "Platelets", "Plasma"], answer: 1 },
    { q: "Which part of a cell is known as its powerhouse?", options: ["Nucleus", "Ribosome", "Mitochondria", "Cell wall"], answer: 2 },
    { q: "Which gas makes up most of Earth's atmosphere?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Argon"], answer: 1 },
    { q: "Which force pulls objects toward the centre of the Earth?", options: ["Magnetism", "Friction", "Gravity", "Inertia"], answer: 2 },
    { q: "At sea level, water boils at what temperature?", options: ["90 °C", "100 °C", "110 °C", "120 °C"], answer: 1 },
    { q: "Which is the largest animal on Earth?", options: ["African elephant", "Blue whale", "Giraffe", "Great white shark"], answer: 1 },
    { q: "How many planets are in our solar system?", options: ["7", "8", "9", "10"], answer: 1 },
    { q: "What is the closest star to Earth?", options: ["Sirius", "Proxima Centauri", "The Sun", "Polaris"], answer: 2 },
    { q: "What do bees collect from flowers to make honey?", options: ["Nectar", "Sap", "Dew", "Wax"], answer: 0 },
    { q: "Which element has the atomic number 1?", options: ["Helium", "Hydrogen", "Oxygen", "Carbon"], answer: 1 },
  ],
  geo: [
    { q: "What is the capital of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Perth"], answer: 2 },
    { q: "Which is the largest hot desert in the world?", options: ["Gobi", "Sahara", "Kalahari", "Mojave"], answer: 1 },
    { q: "Mount Everest is part of which mountain range?", options: ["Andes", "Alps", "Himalayas", "Rockies"], answer: 2 },
    { q: "Which is the largest country in the world by area?", options: ["Canada", "China", "Russia", "United States"], answer: 2 },
    { q: "What is the capital of Canada?", options: ["Toronto", "Vancouver", "Ottawa", "Montreal"], answer: 2 },
    { q: "On which continent is the Sahara Desert?", options: ["Asia", "Africa", "Australia", "South America"], answer: 1 },
    { q: "Which river flows through London?", options: ["Seine", "Thames", "Danube", "Rhine"], answer: 1 },
    { q: "Which country is known as the Land of the Rising Sun?", options: ["China", "Thailand", "Japan", "South Korea"], answer: 2 },
    { q: "Which is the smallest continent by land area?", options: ["Europe", "Antarctica", "Australia", "South America"], answer: 2 },
    { q: "Which ocean lies between Africa and Australia?", options: ["Atlantic Ocean", "Pacific Ocean", "Indian Ocean", "Arctic Ocean"], answer: 2 },
    { q: "In which city is the Eiffel Tower?", options: ["Rome", "Paris", "Berlin", "Madrid"], answer: 1 },
    { q: "Cairo is the capital of which country?", options: ["Morocco", "Turkey", "Egypt", "Jordan"], answer: 2 },
    { q: "Which is the tallest waterfall in the world?", options: ["Niagara Falls", "Victoria Falls", "Angel Falls", "Iguazu Falls"], answer: 2 },
    { q: "Which U.S. state is the largest by area?", options: ["Texas", "California", "Alaska", "Montana"], answer: 2 },
  ],
  sports: [
    { q: "How many players does each football (soccer) team have on the pitch?", options: ["9", "10", "11", "12"], answer: 2 },
    { q: "Which sport is played with a shuttlecock?", options: ["Tennis", "Badminton", "Squash", "Table tennis"], answer: 1 },
    { q: "How often are the Summer Olympic Games held?", options: ["Every 2 years", "Every 3 years", "Every 4 years", "Every 5 years"], answer: 2 },
    { q: "In which sport can you score a slam dunk?", options: ["Volleyball", "Basketball", "Handball", "Rugby"], answer: 1 },
    { q: "How many rings are on the Olympic flag?", options: ["4", "5", "6", "7"], answer: 1 },
    { q: "Which country won the 2022 FIFA World Cup?", options: ["France", "Brazil", "Argentina", "Germany"], answer: 2 },
    { q: "What is a perfect score in ten-pin bowling?", options: ["200", "250", "300", "350"], answer: 2 },
    { q: "In tennis, what is a score of zero called?", options: ["Nil", "Love", "Duck", "Blank"], answer: 1 },
    { q: "Roughly how long is a marathon?", options: ["21.1 km", "30 km", "42.2 km", "50 km"], answer: 2 },
    { q: "Which sport is played at Wimbledon?", options: ["Cricket", "Golf", "Tennis", "Polo"], answer: 2 },
    { q: "In cricket, how many runs is a ball hit over the boundary without bouncing worth?", options: ["4", "5", "6", "8"], answer: 2 },
    { q: "Which of these sports awards a black belt?", options: ["Karate", "Fencing", "Archery", "Rowing"], answer: 0 },
    { q: "How many holes are played in a standard round of golf?", options: ["9", "12", "18", "24"], answer: 2 },
    { q: "Which country hosted the 2016 Summer Olympics?", options: ["China", "United Kingdom", "Brazil", "Japan"], answer: 2 },
  ],
  tech: [
    { q: "What does CPU stand for?", options: ["Central Processing Unit", "Computer Personal Unit", "Central Program Utility", "Core Power Unit"], answer: 0 },
    { q: "Who co-founded Microsoft with Paul Allen?", options: ["Steve Jobs", "Bill Gates", "Mark Zuckerberg", "Larry Page"], answer: 1 },
    { q: "What does “WWW” stand for?", options: ["World Wide Web", "Wide World Web", "Web World Wide", "World Web Works"], answer: 0 },
    { q: "Which company owns the Android operating system?", options: ["Apple", "Microsoft", "Google", "Amazon"], answer: 2 },
    { q: "What does HTML stand for?", options: ["HyperText Markup Language", "HighText Machine Language", "Hyperlink Text Mode Language", "Home Tool Markup Language"], answer: 0 },
    { q: "How many bits are in one byte?", options: ["4", "8", "16", "32"], answer: 1 },
    { q: "Which symbol appears in every email address?", options: ["#", "&", "@", "%"], answer: 2 },
    { q: "What does USB stand for?", options: ["Universal Serial Bus", "United System Board", "Universal Signal Bridge", "Unified Storage Bus"], answer: 0 },
    { q: "Who invented the World Wide Web?", options: ["Bill Gates", "Tim Berners-Lee", "Steve Wozniak", "Linus Torvalds"], answer: 1 },
    { q: "Which language is used to style web pages?", options: ["HTML", "CSS", "SQL", "Python"], answer: 1 },
    { q: "Which company makes the PlayStation?", options: ["Nintendo", "Microsoft", "Sony", "Sega"], answer: 2 },
    { q: "Which of these is a web browser?", options: ["Firefox", "Photoshop", "Excel", "Spotify"], answer: 0 },
    { q: "In computing, what does RAM stand for?", options: ["Random Access Memory", "Rapid Action Module", "Read And Modify", "Remote Access Mode"], answer: 0 },
    { q: "In which year was the first iPhone released?", options: ["2005", "2007", "2009", "2010"], answer: 1 },
  ],
};

export const TOTAL_QUESTIONS = CATEGORY_ORDER.reduce((sum, id) => sum + BANK[id].length, 0);

export function questionCount(arena: ArenaId): number {
  return arena === "mix" ? TOTAL_QUESTIONS : BANK[arena].length;
}

export function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface Round {
  questions: RoundQuestion[];
  /** Spare question swapped in when the Skip lifeline is used. */
  reserve: RoundQuestion;
}

/** Picks ROUND_SIZE random questions (+1 reserve) and shuffles each question's options. */
export function buildRound(arena: ArenaId): Round {
  const source: RoundQuestion[] =
    arena === "mix"
      ? CATEGORY_ORDER.flatMap((id) => BANK[id].map((question) => ({ ...question, category: id })))
      : BANK[arena].map((question) => ({ ...question, category: arena }));

  const picked = shuffle(source)
    .slice(0, ROUND_SIZE + 1)
    .map((question): RoundQuestion => {
      const order = shuffle([0, 1, 2, 3]);
      return {
        q: question.q,
        category: question.category,
        options: order.map((i) => question.options[i]) as Question["options"],
        answer: order.indexOf(question.answer),
      };
    });

  return { questions: picked.slice(0, ROUND_SIZE), reserve: picked[ROUND_SIZE] };
}
