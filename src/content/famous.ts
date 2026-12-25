// Famous dyslexic thinkers: 20 people from history and today.
// Everyone here has said in public that they are dyslexic (or, for people who have died, it is
// in their own words or their life story). We leave out the "maybe" names you often see on
// lists, such as Einstein or Leonardo da Vinci, because there is no proof they were dyslexic.
// The short stories are written for FocusForge in our own words. No photos are used.

export type FamousField = 'Technology' | 'AI' | 'Culinary' | 'Business' | 'Science' | 'Film and TV' | 'Writing' | 'Sports' | 'Exploring'

export interface FamousPerson {
  id: string
  name: string
  field: FamousField
  emoji: string
  years?: string // only for people who have died
  oneLine: string
  story: string
}

export const FIELD_EMOJI: Record<FamousField, string> = {
  Technology: '💻', AI: '🤖', Culinary: '🍳', Business: '🚀', Science: '🔬',
  'Film and TV': '🎬', Writing: '📚', Sports: '🏆', Exploring: '🧭',
}

export const FAMOUS: FamousPerson[] = [
  {
    id: 'branson', name: 'Richard Branson', field: 'Business', emoji: '🚀',
    oneLine: 'Started Virgin, from music to space flights',
    story: 'Richard Branson struggled in school and left at sixteen. He started a magazine, then a music shop, then an airline. His company Virgin has even flown people to the edge of space. He calls dyslexic thinking a superpower and says AI tools are a great match for it.',
  },
  {
    id: 'mccaw', name: 'Craig McCaw', field: 'Technology', emoji: '📱',
    oneLine: 'A pioneer of cell phones',
    story: 'Craig McCaw is dyslexic. He says it helped him see the big picture when others were stuck on details. He built one of the first big cell phone networks in America. He saw early that people would want to carry a phone everywhere.',
  },
  {
    id: 'rello', name: 'Luz Rello', field: 'AI', emoji: '🤖',
    oneLine: 'Uses AI to spot dyslexia early',
    story: 'Luz Rello is a computer scientist from Spain who is dyslexic. She failed classes as a kid, but she did not give up. She built a game that uses artificial intelligence to find kids who may have dyslexia. Now kids can get help sooner, so they do not feel lost like she did.',
  },
  {
    id: 'karp', name: 'Alex Karp', field: 'AI', emoji: '🧠',
    oneLine: 'Leads Palantir, an AI and data company',
    story: 'Alex Karp is dyslexic, and he says school was a real struggle for him. He believes dyslexia taught him to think in his own way instead of following the crowd. He went on to study big ideas in college and helped start Palantir. Palantir builds AI software that helps people make sense of huge amounts of information.',
  },
  {
    id: 'schwab', name: 'Charles Schwab', field: 'Business', emoji: '📈',
    oneLine: 'Built a huge investing company',
    story: 'Charles Schwab found reading very slow and hard in school. He was great at numbers and at seeing patterns. He built a company that helps millions of people save and invest money. Later he started a group to help kids who learn differently.',
  },
  {
    id: 'kamprad', name: 'Ingvar Kamprad', field: 'Business', emoji: '🛋️', years: '1926 to 2018',
    oneLine: 'Founded IKEA at age seventeen',
    story: 'Ingvar Kamprad started IKEA in Sweden when he was just seventeen. He was dyslexic, and long product numbers were hard for him to remember. So he gave every product a name instead, like a chair named after a town. That is why IKEA furniture has fun names today.',
  },
  {
    id: 'corcoran', name: 'Barbara Corcoran', field: 'Business', emoji: '🏙️',
    oneLine: 'Built a real estate business and stars on Shark Tank',
    story: 'Barbara Corcoran got low grades in school and was called slow. She was dyslexic, but she was great with people and ideas. She borrowed one thousand dollars and built a big real estate company in New York. Now she helps new business owners on the TV show Shark Tank.',
  },
  {
    id: 'daymond', name: 'Daymond John', field: 'Business', emoji: '👕',
    oneLine: 'Created the FUBU clothing brand',
    story: 'Daymond John is dyslexic. He started making hats and shirts in his mom\'s house in New York. His brand FUBU grew into a company worth billions of dollars. He is also a shark on Shark Tank, where he helps people grow their ideas.',
  },
  {
    id: 'oliver', name: 'Jamie Oliver', field: 'Culinary', emoji: '🍳',
    oneLine: 'Famous chef who changed school lunches',
    story: 'Jamie Oliver is a chef from England who is dyslexic. He did not read a whole book until he was an adult. He says his cookbooks are spoken out loud and then written down. He has written many best selling cookbooks and worked to make school lunches healthier.',
  },
  {
    id: 'mpw', name: 'Marco Pierre White', field: 'Culinary', emoji: '👨‍🍳',
    oneLine: 'Youngest chef ever to win three Michelin stars',
    story: 'Marco Pierre White left school with no qualifications and is dyslexic. He learned to cook by working hard in busy kitchens. At age thirty three he became the youngest chef to earn three Michelin stars, a top prize for restaurants. Many famous chefs once trained in his kitchen.',
  },
  {
    id: 'greider', name: 'Carol Greider', field: 'Science', emoji: '🔬',
    oneLine: 'Won a Nobel Prize for science',
    story: 'Carol Greider is dyslexic and found spelling very hard. She thought she was not smart. She became a scientist who studies the tips of our chromosomes, the tiny packages that hold our genes. In 2009 she won the Nobel Prize, one of the biggest prizes in the world.',
  },
  {
    id: 'horner', name: 'Jack Horner', field: 'Science', emoji: '🦖',
    oneLine: 'Dinosaur hunter who helped with Jurassic Park',
    story: 'Jack Horner is dyslexic and did not finish college. He still became one of the most famous dinosaur scientists in the world. He found the first dinosaur eggs and nests in North America. He was also a science helper for the Jurassic Park movies.',
  },
  {
    id: 'spielberg', name: 'Steven Spielberg', field: 'Film and TV', emoji: '🎬',
    oneLine: 'Director of E.T. and Jurassic Park',
    story: 'Steven Spielberg was teased at school because he read slowly. He found out he was dyslexic when he was sixty years old. Making movies helped him feel proud. He has directed some of the most loved movies ever, like E.T., Jaws and Jurassic Park.',
  },
  {
    id: 'goldberg', name: 'Whoopi Goldberg', field: 'Film and TV', emoji: '🌟',
    oneLine: 'Won an Emmy, a Grammy, an Oscar and a Tony',
    story: 'Whoopi Goldberg is dyslexic. As a kid, people told her she was not trying hard enough. She became an actor and comedian. She is one of very few people to win all four top awards for TV, music, movies and theater.',
  },
  {
    id: 'holland', name: 'Tom Holland', field: 'Film and TV', emoji: '🕷️',
    oneLine: 'Plays Spider-Man in the movies',
    story: 'Tom Holland found out he was dyslexic when he was seven. He loved dance and gymnastics, and he was great at moving his body. He started acting on stage as a kid. Now he is famous for playing Spider-Man in the movies.',
  },
  {
    id: 'winkler', name: 'Henry Winkler', field: 'Writing', emoji: '📚',
    oneLine: 'Actor who writes books about a dyslexic kid',
    story: 'Henry Winkler was called lazy in school. He did not learn he was dyslexic until he was thirty one. He became a famous TV actor. Then he wrote a book series about Hank Zipzer, a funny kid with dyslexia, so kids like him would feel seen.',
  },
  {
    id: 'butler', name: 'Octavia E. Butler', field: 'Writing', emoji: '🪐', years: '1947 to 2006',
    oneLine: 'Award winning science fiction author',
    story: 'Octavia Butler was dyslexic and very shy as a kid. She loved the library and wrote stories every day. She became a famous science fiction writer and won the top awards in her field. She was the first science fiction writer to win a MacArthur genius grant.',
  },
  {
    id: 'tebow', name: 'Tim Tebow', field: 'Sports', emoji: '🏈',
    oneLine: 'Heisman Trophy winner for the Florida Gators',
    story: 'Tim Tebow is dyslexic. He learns best by listening and by doing. He played quarterback for the Florida Gators and won the Heisman Trophy in 2007. He played in the NFL and now helps kids and families through his foundation.',
  },
  {
    id: 'stewart', name: 'Jackie Stewart', field: 'Sports', emoji: '🏎️',
    oneLine: 'Three time Formula One world champion',
    story: 'Jackie Stewart from Scotland struggled in school and was called dumb. He did not learn he was dyslexic until he was forty one. He became a Formula One race car driver and won the world championship three times. He also worked hard to make racing safer.',
  },
  {
    id: 'bancroft', name: 'Ann Bancroft', field: 'Exploring', emoji: '🧭',
    oneLine: 'First woman to cross the ice to the North Pole',
    story: 'Ann Bancroft is dyslexic and had a hard time in school. She loved the outdoors and adventure. In 1986 she became the first woman to reach the North Pole across the ice, by dog sled and on foot. Later she crossed Antarctica on skis.',
  },
]

export const FIELDS: FamousField[] = [...new Set(FAMOUS.map(p => p.field))]

// Splits a story into sentences so a reader can practice one at a time.
export function sentences(text: string): string[] {
  // Break after . ! or ? followed by a space, but not inside short initials like "E.T.,".
  return text.split(/(?<=[a-z0-9][.!?])\s+(?=[A-Z])/).map(s => s.trim()).filter(Boolean)
}

// Normalizes a word for comparing what was read with what was heard.
export function normWord(w: string): string {
  return w.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9']/g, '')
}

// Which words of the target sentence were heard, in reading order (lenient: each heard word can
// match the next few target words, so a skipped word does not throw off the rest).
export function matchHeard(target: string, heard: string): boolean[] {
  const t = target.split(/\s+/).filter(Boolean).map(normWord)
  const h = heard.split(/\s+/).filter(Boolean).map(normWord)
  const hit = t.map(() => false)
  let ti = 0
  for (const w of h) {
    for (let k = ti; k < Math.min(t.length, ti + 4); k++) {
      if (t[k] && (t[k] === w || numberWords(t[k]) === w)) { hit[k] = true; ti = k + 1; break }
    }
  }
  t.forEach((w, i) => { if (!w) hit[i] = true }) // punctuation-only tokens
  return hit
}

// Speech engines often write numbers as digits ("2009" for "2009", "17" for "seventeen").
const NUM: Record<string, string> = {
  one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  sixteen: '16', seventeen: '17', twenty: '20', sixty: '60', thousand: '1000',
}
function numberWords(w: string): string { return NUM[w] ?? w }
