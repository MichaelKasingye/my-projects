// Murmur: a week of mood check-ins, two saved thought records, and an empty conversation.
import { day } from '../../assets/js/core/seed.js';

export const EXERCISES = [
  { id: '478', name: '4-7-8 breathing', minutes: 2, kind: 'breath', for: 'When your body feels wound up',
    phases: [['Breathe in through your nose', 4], ['Hold', 7], ['Breathe out slowly through your mouth', 8]], cycles: 4 },
  { id: 'box', name: 'Box breathing', minutes: 2, kind: 'breath', for: 'Before something stressful',
    phases: [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]], cycles: 6 },
  { id: 'ground', name: '5-4-3-2-1 grounding', minutes: 3, kind: 'steps', for: 'When thoughts are racing',
    steps: ['Name 5 things you can see.', 'Notice 4 things you can feel, like your feet on the floor.', 'Listen for 3 sounds.', 'Find 2 things you can smell, or two smells you like.', 'Notice 1 thing you can taste, or take a sip of water.'] },
  { id: 'step', name: 'One small step', minutes: 5, kind: 'steps', for: 'When you feel low and flat',
    steps: ['Pick one thing that takes under 5 minutes: a glass of water, opening a window, a short walk.', 'Do just that one thing now.', 'Notice how you feel afterwards, even if it is only a little different.'] },
];

export const FEELINGS = ['Anxious', 'Settled', 'Tired', 'Hopeful', 'Low', 'Restless', 'Irritable', 'Content'];

export function seed() {
  return {
    chat: [],
    chatStage: 'start',
    moods: [
      { id: 'MD-101', at: day(-6, 21, 10), score: 6, feelings: ['Tired'], note: 'Busy day', exercise: 'ground' },
      { id: 'MD-102', at: day(-5, 23, 40), score: 4, feelings: ['Anxious', 'Restless'], note: 'Slept badly', exercise: '478' },
      { id: 'MD-103', at: day(-4, 20, 5), score: 7, feelings: ['Content'], note: 'Walk at lunch', exercise: '' },
      { id: 'MD-104', at: day(-3, 22, 15), score: 5, feelings: ['Anxious'], note: 'Presentation prep', exercise: 'record' },
      { id: 'MD-105', at: day(-2, 21, 50), score: 6, feelings: ['Settled', 'Tired'], note: '', exercise: 'box' },
      { id: 'MD-106', at: day(-1, 19, 30), score: 5, feelings: ['Low'], note: 'Rainy, stayed in', exercise: '' },
    ],
    saved: [
      { id: 'TR-21', kind: 'Thought record', at: day(-3, 22, 30), title: 'They will notice I am out of my depth',
        thought: 'They will notice I am out of my depth.', traps: 'Mind-reading', belief: 80, reframe: 'I was hired for this. Not knowing one answer is normal.', beliefAfter: 45 },
      { id: 'NT-08', kind: 'Note', at: day(-5, 23, 55), title: 'What helped tonight',
        thought: 'Putting the phone in the kitchen and doing breathing in bed.', traps: '', belief: null, reframe: '', beliefAfter: null },
    ],
    completed: [],
    __seq: 300,
    activity: [],
  };
}
