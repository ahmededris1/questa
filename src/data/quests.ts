import type { Question } from '@/lib/types';

// Question sets. Used to seed the demo and by Snap-to-Quest until a real AI
// service is connected (see README: "Next: real AI").

export const FRICTION: Question[] = [
  {
    text: 'Which surface creates the most friction for a rolling ball?',
    options: ['Ice rink', 'Polished wood floor', 'Thick carpet', 'Glass table'],
    answer: 2,
    hints: [
      'Think about how each surface would feel under your hand.',
      'Rough surfaces grip things more than smooth ones.',
      'Carpet or glass: which one would stop a ball first?',
    ],
    explain: 'Carpet is rough, so it grips the ball and slows it down fastest.',
  },
  {
    text: 'A ball rolls further on ice than on carpet. Why?',
    options: ['Ice has more friction', 'Ice has less friction', 'Ice has more gravity', 'Carpet is magnetic'],
    answer: 1,
    hints: ['What did you learn about smooth surfaces?', 'Less grip means the ball keeps going.', 'Smooth surface, less…?'],
    explain: 'Smooth ice has less friction, so less force slows the ball down.',
  },
  {
    text: 'True or false: friction always pushes against the way something is moving.',
    options: ['True', 'False'],
    answer: 0,
    hints: ['Imagine sliding on the floor in socks.', 'Does friction help you speed up or slow down?', 'It works against the motion.'],
    explain: "Friction acts against motion. That's why moving things slow down and stop.",
  },
];

export const GRAVITY: Question[] = [
  {
    text: 'What pulls a dropped apple toward the ground?',
    options: ['Magnetism', 'Gravity', 'Friction', 'Wind'],
    answer: 1,
    hints: ['It works on everything with mass.', 'It keeps the Moon near Earth too.', 'Starts with G.'],
    explain: 'Gravity pulls objects with mass toward each other, so the apple falls to Earth.',
  },
  {
    text: 'On the Moon you would weigh…',
    options: ['More than on Earth', 'The same', 'Less than on Earth', 'Nothing at all'],
    answer: 2,
    hints: ['The Moon is much smaller than Earth.', 'Smaller mass means weaker pull.', 'Astronauts bounce there.'],
    explain: "The Moon's gravity is about one sixth of Earth's, so you weigh less.",
  },
  {
    text: 'True or false: heavy and light balls dropped together (no air) land at the same time.',
    options: ['True', 'False'],
    answer: 0,
    hints: ['Galileo tested this idea.', 'Without air, nothing slows the light one down.', 'Gravity speeds them up equally.'],
    explain: 'Without air resistance, all objects fall at the same rate.',
  },
];

export const SNAP_SUBJECTS = {
  Science: { title: 'Unit 3 · Friction', questions: FRICTION },
  Math: {
    title: 'Adding fractions',
    questions: [
      {
        text: 'What is ½ + ¼?',
        options: ['²⁄₆', '¾', '⅔', '1'],
        answer: 1,
        hints: ['Make the bottom numbers the same.', '½ is the same as ²⁄₄.', '²⁄₄ + ¼ = ?'],
        explain: '½ = ²⁄₄, and ²⁄₄ + ¼ = ¾.',
      },
      {
        text: 'Which fraction is the smallest?',
        options: ['½', '⅓', '¼', '⅕'],
        answer: 3,
        hints: ['Cut a pizza into more slices…', 'More slices means each slice is…', 'The biggest bottom number wins here.'],
        explain: 'Splitting into 5 parts makes each part smaller than splitting into 2, 3 or 4.',
      },
      {
        text: 'True or false: ⅓ + ⅓ = ⅔',
        options: ['True', 'False'],
        answer: 0,
        hints: ['The bottom numbers already match.', 'Add only the top numbers.', '1 + 1 = ?'],
        explain: 'Same bottom number, so add the tops: 1 + 1 = 2, giving ⅔.',
      },
    ] as Question[],
  },
  Reading: {
    title: 'The Fox and the Crow',
    questions: [
      {
        text: 'Why did the fox praise the crow?',
        options: ['To make friends', 'To get the cheese', 'Because it was true', 'To hear it sing well'],
        answer: 1,
        hints: ['What did the crow have?', 'What did the fox want?', 'He wanted her to open her beak.'],
        explain: 'The fox flattered the crow so she would sing and drop the cheese.',
      },
      {
        text: 'What happened when the crow sang?',
        options: ['She flew away', 'The cheese fell', 'The fox clapped', 'It started raining'],
        answer: 1,
        hints: ['To sing, you open your…', 'What was in her beak?', 'Gravity did the rest.'],
        explain: 'Opening her beak to sing made the cheese fall to the fox.',
      },
      {
        text: 'What lesson does the story teach?',
        options: ['Always share food', "Don't trust flattery", 'Birds sing best', 'Foxes are kind'],
        answer: 1,
        hints: ['Was the fox honest?', 'Nice words can hide a plan.', 'Be careful of people who praise you to get something.'],
        explain: 'The moral: be careful of people who flatter you to get what they want.',
      },
    ] as Question[],
  },
} as const;

export type SnapSubject = keyof typeof SNAP_SUBJECTS;

/** Shown in Insights before any student has played. */
export const SAMPLE_INSIGHTS = [
  { q: 'What is friction?', pct: 92 },
  { q: 'Which surface creates the most friction?', pct: 84 },
  { q: 'Put the experiment steps in order', pct: 71 },
  { q: 'A box slides 4 m on carpet and 9 m on ice. Why?', pct: 41 },
  { q: 'Which way does friction push?', pct: 66 },
];
