import type { GradeBand } from '../lib/settings'
import { themeById } from './themes'

export interface WordItem {
  word: string
  tiles: string[] // correct tiles, in order
  extras: string[] // distractor tiles
  clue: string // read aloud to tell the learner what to build
  skill: string
  dictation?: boolean // true: the learner hears the word instead of a clue
}

export interface Lesson {
  skill: string
  title: string
  teach: string // explicit teaching, read aloud before practice
  example: string
  items: { parts: string; clue: string }[]
  pool: string[] // distractor tiles for this skill
}

// Structured-literacy sequence: one skill at a time, explicit teaching first.
export const LESSONS: Record<GradeBand, Lesson[]> = {
  'K-2': [
    {
      skill: 'Short a', title: 'Short a words',
      teach: 'The letter a can say "a", like at the start of apple. Listen for that sound in the middle of each word.',
      example: 'c a t',
      items: [
        { parts: 'c|a|t', clue: 'A pet that says meow.' },
        { parts: 'm|a|t', clue: 'You practice on it in the gym.' },
        { parts: 'b|a|t', clue: 'You hit a baseball with it.' },
        { parts: 'm|a|p', clue: 'It shows you where to go.' },
        { parts: 'c|a|p', clue: 'A hat you wear for a game.' },
        { parts: 'f|a|n', clue: 'Someone who cheers for a team.' },
        { parts: 'j|a|m', clue: 'Sweet stuff on toast.' },
        { parts: 's|a|d', clue: 'The opposite of happy.' },
      ],
      pool: ['e', 'i', 'o', 'u', 'p', 'g'],
    },
    {
      skill: 'Short i and o', title: 'Short i and short o',
      teach: 'The letter i can say "i", like in itch. The letter o can say "o", like in octopus.',
      example: 'p i n',
      items: [
        { parts: 'p|i|n', clue: 'A wrestler wins with this move.' },
        { parts: 'f|i|n', clue: 'A shark swims with it.' },
        { parts: 'k|i|d', clue: 'A young person.' },
        { parts: 'h|o|p', clue: 'Jump on one foot.' },
        { parts: 't|o|p', clue: 'The highest part.' },
        { parts: 'd|o|g', clue: 'A pet that barks.' },
        { parts: 'b|o|x', clue: 'You put things inside it.' },
        { parts: 'w|i|n', clue: 'What a champion does.' },
      ],
      pool: ['a', 'e', 'u', 't', 's'],
    },
    {
      skill: 'Digraphs sh ch th', title: 'Two letters, one sound',
      teach: 'Some letter pairs make one sound. s h says "sh", c h says "ch", and t h says "th".',
      example: 'sh i p',
      items: [
        { parts: 'sh|i|p', clue: 'A big boat.' },
        { parts: 'ch|i|p', clue: 'A crunchy snack.' },
        { parts: 'th|i|n', clue: 'The opposite of thick.' },
        { parts: 'f|i|sh', clue: 'It swims and has gills.' },
        { parts: 'ch|o|p', clue: 'A karate hand strike.' },
        { parts: 'b|a|th', clue: 'You wash in the tub.' },
        { parts: 'm|u|ch', clue: 'A lot.' },
        { parts: 'sh|o|t', clue: 'A try at the goal.' },
      ],
      pool: ['s', 'h', 'c', 't', 'a', 'o'],
    },
  ],
  '3-5': [
    {
      skill: 'Blends', title: 'Consonant blends',
      teach: 'In a blend, you hear both letters, quickly, like s t in star, or g r in grip.',
      example: 'gr i p',
      items: [
        { parts: 'gr|i|p', clue: 'How you hold on tight.' },
        { parts: 'st|a|r', clue: 'It shines at night.' },
        { parts: 'fl|i|p', clue: 'Turn over fast.' },
        { parts: 'tr|i|ck', clue: 'A clever move.' },
        { parts: 'sl|a|m', clue: 'Close a door hard.' },
        { parts: 'cl|a|sp', clue: 'Grip tightly with both hands.' },
        { parts: 'sw|ee|p', clue: 'A jiu-jitsu move that knocks someone over.' },
        { parts: 'spr|i|nt', clue: 'Run as fast as you can.' },
      ],
      pool: ['bl', 'cr', 'dr', 'sk', 'o', 'u'],
    },
    {
      skill: 'Vowel teams', title: 'Vowel teams',
      teach: 'When two vowels team up, the first one often says its name. a i says "ay" as in rain. e e says "ee" as in team. o a says "oh" as in goal.',
      example: 'g oa l',
      items: [
        { parts: 'g|oa|l', clue: 'Score one in soccer or hockey.' },
        { parts: 't|ea|m', clue: 'A group that plays together.' },
        { parts: 'tr|ai|n', clue: 'Practice to get better.' },
        { parts: 'sp|ee|d', clue: 'How fast you go.' },
        { parts: 'b|oa|t', clue: 'It floats on water.' },
        { parts: 'ch|ai|n', clue: 'Links joined together.' },
        { parts: 'f|ee|t', clue: 'You stand on them.' },
        { parts: 'b|ea|st', clue: 'A wild animal, or a strong player.' },
      ],
      pool: ['ie', 'oo', 'ou', 'ay'],
    },
    {
      skill: 'Prefixes', title: 'Prefixes change meaning',
      teach: 'A prefix goes at the front of a word and changes its meaning. un means not. re means again. pre means before.',
      example: 'un lock',
      items: [
        { parts: 'un|lock', clue: 'Open the lock.' },
        { parts: 're|play', clue: 'Play it again.' },
        { parts: 'pre|game', clue: 'Before the game.' },
        { parts: 'un|fair', clue: 'Not fair.' },
        { parts: 're|match', clue: 'A match played again.' },
        { parts: 're|spawn', clue: 'Come back again in a game.' },
        { parts: 'un|beat|en', clue: 'Never lost.' },
        { parts: 'pre|view', clue: 'See it before.' },
      ],
      pool: ['dis', 'mis', 'ing', 'ed'],
    },
  ],
  '6-8': [
    {
      skill: 'Latin roots', title: 'Latin roots',
      teach: 'Many big words are built from small parts. port means carry. rupt means break. struct means build. dict means say. spect means look.',
      example: 'trans port',
      items: [
        { parts: 'trans|port', clue: 'Carry across from one place to another.' },
        { parts: 'inter|rupt', clue: 'Break in while someone is talking.' },
        { parts: 'con|struct', clue: 'Build something.' },
        { parts: 'pre|dict', clue: 'Say what will happen before it happens.' },
        { parts: 'in|spect', clue: 'Look at closely.' },
        { parts: 'e|rupt', clue: 'Break out, like a volcano.' },
        { parts: 'spect|at|or', clue: 'A person who watches a match.' },
        { parts: 'de|struct|ion', clue: 'The act of tearing down.' },
        { parts: 'ex|port', clue: 'Carry goods out of a country.' },
        { parts: 'contra|dict', clue: 'Say the opposite.' },
      ],
      pool: ['sub', 'tion', 'ject', 'tract', 'ive'],
    },
    {
      skill: 'Greek roots', title: 'Greek roots',
      teach: 'Greek parts power science words. bio means life. graph means write. tele means far. phon means sound. auto means self.',
      example: 'tele scope',
      items: [
        { parts: 'tele|scope', clue: 'A tool to see far things.' },
        { parts: 'bio|graph|y', clue: 'A written story of a life.' },
        { parts: 'auto|graph', clue: 'Your own signature, written by you.' },
        { parts: 'micro|phone', clue: 'It makes small sounds louder.' },
        { parts: 'tele|phone', clue: 'Hear sound from far away.' },
        { parts: 'photo|graph', clue: 'A picture written with light.' },
        { parts: 'bio|logy', clue: 'The study of life.' },
        { parts: 'auto|bio|graph|y', clue: 'A life story you write about yourself.' },
      ],
      pool: ['geo', 'meter', 'scope', 'therm'],
    },
    {
      skill: 'Suffixes', title: 'Suffixes',
      teach: 'A suffix goes at the end. tion makes a noun. able means can be. ful means full of. less means without.',
      example: 'fear less',
      items: [
        { parts: 'fear|less', clue: 'Without fear.' },
        { parts: 'power|ful', clue: 'Full of power.' },
        { parts: 'unstopp|able', clue: 'Cannot be stopped.' },
        { parts: 'compet|ition', clue: 'A contest, like a tournament.' },
        { parts: 'focus|ed', clue: 'Paying close attention.' },
        { parts: 'champion|ship', clue: 'The final, biggest contest.' },
        { parts: 'help|ful', clue: 'Full of help.' },
        { parts: 'motiv|ation', clue: 'The reason you keep going.' },
      ],
      pool: ['ness', 'ment', 'ly', 'est'],
    },
  ],
  '9-12': [
    {
      skill: 'Advanced roots', title: 'Advanced Latin and Greek roots',
      teach: 'High school words stack roots. bene means good. mal means bad. cred means believe. chron means time. log means word or study. path means feeling.',
      example: 'bene fit',
      items: [
        { parts: 'bene|fit', clue: 'Something good you get from a choice.' },
        { parts: 'mal|function', clue: 'When a machine works badly.' },
        { parts: 'in|cred|ible', clue: 'So amazing it is hard to believe.' },
        { parts: 'chron|ic', clue: 'Lasting a long time, like a chronic injury.' },
        { parts: 'chrono|logic|al', clue: 'In time order, first to last.' },
        { parts: 'em|path|y', clue: 'Feeling what someone else feels.' },
        { parts: 'dia|logue', clue: 'Words spoken between two or more people.' },
        { parts: 'cred|ible', clue: 'Believable, like a trusted source.' },
        { parts: 'sym|path|y', clue: 'Feeling sorry for someone who is hurting.' },
        { parts: 'mal|ice', clue: 'Wanting to do harm.' },
      ],
      pool: ['bio', 'graph', 'tion', 'ous', 'pre'],
    },
    {
      skill: 'Academic words', title: 'Big words for essays and tests',
      teach: 'Long academic words are just prefix, root and suffix. Find the root first, then add the front and the back. For example, sig nif i cant has four chunks.',
      example: 'ana lyze',
      items: [
        { parts: 'ana|lyze', clue: 'Break something down to understand it.' },
        { parts: 'hypo|thesis', clue: 'A testable guess in science.' },
        { parts: 'sig|nif|i|cant', clue: 'Important, or big enough to matter.' },
        { parts: 'per|spect|ive', clue: 'A point of view.' },
        { parts: 'evid|ence', clue: 'Facts that prove a point.' },
        { parts: 'con|clu|sion', clue: 'The ending that sums things up.' },
        { parts: 'inter|pret', clue: 'Explain what something means.' },
        { parts: 'sum|mar|ize', clue: 'Say the main points in a short way.' },
        { parts: 'arg|u|ment', clue: 'A claim backed up with reasons.' },
        { parts: 'in|fer|ence', clue: 'A smart guess from clues in the text.' },
      ],
      pool: ['tion', 'ous', 'pre', 'able', 'dis'],
    },
  ],
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function lessonItems(lesson: Lesson, count: number): WordItem[] {
  return shuffle(lesson.items).slice(0, count).map(it => {
    const tiles = it.parts.split('|')
    const extras = shuffle(lesson.pool.filter(p => !tiles.includes(p))).slice(0, 2)
    return { word: tiles.join(''), tiles, extras, clue: it.clue, skill: lesson.skill }
  })
}

// Themed words for hyperfocus quests. Chunks are syllables, so any grade can play.
export function themedItems(themeId: string, count: number): WordItem[] {
  const theme = themeById(themeId)
  const all = theme.words.flatMap(w => w.split('|'))
  return shuffle(theme.words).slice(0, count).map(w => {
    const tiles = w.split('|')
    const word = tiles.join('')
    const pieces = tiles.length === 1 ? splitShort(word) : tiles
    const extras = shuffle(all.filter(p => !pieces.includes(p))).slice(0, 2)
    return { word, tiles: pieces, extras, clue: 'Listen, then build the word you hear.', skill: `Theme: ${theme.name}`, dictation: true }
  })
}

// Splits a one-syllable word into onset and rime, like gr + ip.
function splitShort(word: string): string[] {
  const m = word.match(/^([^aeiouy]*)(.+)$/)
  if (!m || !m[1]) return [word]
  return [m[1], m[2]]
}

// Spoken hint for a tile, so a learner hears the sound, not the letter names.
const SOUND_HINTS: Record<string, string> = {
  sh: 'sh, as in ship', ch: 'ch, as in chip', th: 'th, as in thin', ck: 'ck, as in kick',
  ai: 'ay, as in rain', ee: 'ee, as in team', ea: 'ee, as in team', oa: 'oh, as in goal',
  b: 'b, as in bat', c: 'c, as in cat', d: 'd, as in dog', f: 'f, as in fan', g: 'g, as in go',
  h: 'h, as in hat', j: 'j, as in jam', k: 'k, as in kick', l: 'l, as in lip', m: 'm, as in mat',
  n: 'n, as in net', p: 'p, as in pin', r: 'r, as in run', s: 's, as in sun', t: 't, as in top',
  v: 'v, as in van', w: 'w, as in win', x: 'x, as in box', y: 'y, as in yes', z: 'z, as in zip',
  a: 'a, as in apple', e: 'e, as in egg', i: 'i, as in itch', o: 'o, as in octopus', u: 'u, as in up',
}

export function tileSpeech(tile: string): string {
  return SOUND_HINTS[tile] ?? tile
}
