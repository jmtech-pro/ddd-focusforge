// Interest themes for hyperfocus quests. Heroes and characters are original to DDD.
export interface Theme {
  id: string
  name: string
  icon: string
  color: string
  hero: string // a themed character used in word problems
  things: [string, string] // plural nouns used in math problems
  action: string // verb phrase used in math problems
  words: string[] // themed words, split into chunks with "|"
}

export const THEMES: Theme[] = [
  {
    id: 'heroes', name: 'Superhero squad', icon: '🦸', color: '#d93b3b', hero: 'Captain Kinetic',
    things: ['shields', 'power cells'], action: 'saves',
    words: ['hero', 'shield', 'pow|er', 'team', 'res|cue', 'cape', 'mask', 'brave', 'vil|lain', 'cour|age', 'su|per', 'strong'],
  },
  {
    id: 'grappling', name: 'Jiu-jitsu and martial arts', icon: '🥋', color: '#2f6fd6', hero: 'Coach Rio',
    things: ['takedowns', 'belts'], action: 'drills',
    words: ['mat', 'grip', 'belt', 'flip', 'roll', 'guard', 'es|cape', 'sweep', 'bal|ance', 'cham|pi|on', 'tap', 'spar'],
  },
  {
    id: 'wrestling', name: 'Wrestling', icon: '🤼', color: '#7b4bc4', hero: 'Titan Tess',
    things: ['pins', 'points'], action: 'scores',
    words: ['pin', 'ring', 'slam', 'match', 'bout', 'head|lock', 'take|down', 're|vers|al', 'cham|pi|on|ship', 'grap|ple'],
  },
  {
    id: 'baseball', name: 'Baseball', icon: '⚾', color: '#2c8c5a', hero: 'Slugger Sam',
    things: ['home runs', 'baseballs'], action: 'hits',
    words: ['bat', 'base', 'pitch', 'catch', 'glove', 'strike', 'in|ning', 'dug|out', 'out|field', 'home|run'],
  },
  {
    id: 'football', name: 'Football', icon: '🏈', color: '#8a5a2b', hero: 'Quarterback Quinn',
    things: ['touchdowns', 'yards'], action: 'runs',
    words: ['kick', 'pass', 'snap', 'goal', 'block', 'tack|le', 'touch|down', 'end|zone', 'hud|dle', 'quar|ter|back'],
  },
  {
    id: 'games', name: 'Video games', icon: '🎮', color: '#e0732b', hero: 'Pixel',
    things: ['coins', 'gems'], action: 'collects',
    words: ['quest', 'boss', 'coin', 'gem', 'lev|el', 'pow|er|up', 'spawn', 'craft', 'pix|el', 'con|trol|ler', 'check|point'],
  },
  {
    id: 'space', name: 'Space', icon: '🚀', color: '#3a3f8f', hero: 'Commander Vega',
    things: ['rockets', 'moon rocks'], action: 'launches',
    words: ['star', 'moon', 'orb|it', 'rock|et', 'plan|et', 'com|et', 'gal|ax|y', 'as|tro|naut', 'launch|pad'],
  },
  {
    id: 'animals', name: 'Animals', icon: '🦈', color: '#1d8a99', hero: 'Ranger Kai',
    things: ['sharks', 'turtles'], action: 'spots',
    words: ['shark', 'whale', 'crab', 'fin', 'ti|ger', 'dol|phin', 'tur|tle', 'pen|guin', 'oc|to|pus', 'chee|tah'],
  },
]

export const themeById = (id: string) => THEMES.find(t => t.id === id) ?? THEMES[0]
