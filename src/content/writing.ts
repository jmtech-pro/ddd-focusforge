import type { GradeBand } from '../lib/settings'

// Writing Studio prompts. Younger writers trace letters and words; older writers plan and write.
export interface WritingPrompt { title: string; prompt: string; plan?: string[] }

export const TRACE_SETS: Record<'letters' | 'lower' | 'numbers' | 'words', string[]> = {
  letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  lower: 'abcdefghijklmnopqrstuvwxyz'.split(''),
  numbers: '0123456789'.split(''),
  words: ['cat', 'dog', 'sun', 'win', 'hero', 'jump', 'ship', 'team', 'goal', 'focus'],
}

// Letters often reversed by young writers get an extra tip.
export const LETTER_TIPS: Record<string, string> = {
  b: 'b starts with a tall line, then the bump goes to the right, like a bat then a ball.',
  d: 'd starts with the curve, then the tall line, like a drum then a stick.',
  p: 'p drops below the line, then the bump goes to the right.',
  q: 'q makes the curve first, then the line drops below with a little tail.',
}

export const PROMPTS: Record<GradeBand, WritingPrompt[]> = {
  'K-2': [
    { title: 'My superhero', prompt: 'Draw your own superhero. Then write their name and one power.' },
    { title: 'I like', prompt: 'Write: I like ... Then finish it with something you love.' },
    { title: 'My best day', prompt: 'Write or draw one thing that happened on a great day.' },
  ],
  '3-5': [
    { title: 'A new power', prompt: 'If you had one superpower for a day, what would it be? Write 3 sentences about it.', plan: ['The power', 'What you would do first', 'How it would help someone'] },
    { title: 'How to', prompt: 'Teach someone how to do something you are good at, in 4 steps.', plan: ['First', 'Next', 'Then', 'Last'] },
    { title: 'Big match story', prompt: 'Write a short story about a big game or match. Who is in it, what goes wrong, and how does it end?', plan: ['Who and where', 'The problem', 'The ending'] },
  ],
  '6-8': [
    { title: 'Hyperfocus moment', prompt: 'Describe a time you were so focused that time flew by. What were you doing and how did it feel?', plan: ['Hook: grab the reader', 'What happened', 'How it felt', 'What you learned'] },
    { title: 'Make your case', prompt: 'Should schools give more time for movement breaks? Pick a side and give two reasons.', plan: ['Claim: your side', 'Reason 1 with an example', 'Reason 2 with an example', 'Wrap it up'] },
    { title: 'Explain it', prompt: 'Explain how something works, like a video game level, a wrestling move or a recipe, so a younger kid could follow it.', plan: ['What it is', 'The steps', 'A tip to do it well'] },
  ],
  '9-12': [
    { title: 'Argument essay', prompt: 'Is ADHD a disability, a different way of thinking, or both? Make a claim and support it.', plan: ['Claim (thesis)', 'Evidence 1 and why it matters', 'Evidence 2 and why it matters', 'Counterclaim and your response', 'Conclusion'] },
    { title: 'Personal essay', prompt: 'Write about a challenge that shaped who you are. This can become a college or job essay later.', plan: ['Hook', 'The challenge', 'What you did', 'Who you are now'] },
    { title: 'Analyze a song', prompt: 'Pick a song you love. What is its message, and how do the words and music get it across?', plan: ['The song and its message', 'Lyrics that show it', 'How the music adds to it', 'Why it matters to you'] },
  ],
}
