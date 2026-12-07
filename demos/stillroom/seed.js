// Stillroom: three ten-day courses, a library of single sessions, and two weeks of practice history.
import { day } from '../../assets/js/core/seed.js';

const cues = (...lines) => lines;

const STD = cues('Find a position that lets you be both relaxed and alert.', 'Let your eyes close, or rest them on one spot.',
  'Notice the breath without changing it.', 'When the mind wanders, notice where it went, and come back.', 'Widen your attention to the whole body.',
  'Take one deeper breath, and when you are ready, open your eyes.');

const course = (id, title, theme, blurb, days) => ({ id, title, theme, blurb, days: days.map(([t, m, focus], i) => ({ n: i + 1, title: t, minutes: m, focus, cues: STD })) });

export const COURSES = [
  course('stress', 'Stress', 'Stress', 'Ten sessions on meeting pressure with a steadier body and a wider view.', [
    ['Arriving', 6, 'Landing in the body before doing anything else.'], ['Body scan', 8, 'Noticing where stress sits in the body.'],
    ['Noticing thoughts', 10, 'Watching thoughts come and go without following them.'], ['Letting be', 10, 'Allowing what is here, for a moment.'],
    ['The breath as anchor', 10, 'A place to come back to.'], ['Difficult moments', 10, 'Turning towards something hard, gently.'],
    ['Kind attention', 10, 'Speaking to yourself as to a friend.'], ['Stress in motion', 10, 'A walking practice.'],
    ['Wider view', 12, 'Seeing the stress as one part of the day.'], ['Keeping it', 12, 'Making a small daily practice of your own.']]),
  course('sleep', 'Sleep', 'Sleep', 'Wind down the body, quiet the replay, and let sleep come.', [
    ['Winding down', 8], ['Heavy body', 10], ['Counting down', 10], ['The replay', 10], ['Night waking', 8],
    ['Soft breath', 10], ['Letting the day go', 12], ['Rest without sleep', 12], ['Morning light', 6], ['Your routine', 10]].map(([t, m]) => [t, m, ''])),
  course('focus', 'Focus', 'Focus', 'Short sessions that train attention to stay with one thing.', [
    ['One thing', 5, ''], ['Counting breaths', 5, ''], ['Noticing pull', 6, ''], ['Returning', 6, ''], ['Single-tasking', 8, ''],
    ['Open focus', 8, ''], ['Before deep work', 6, ''], ['After interruptions', 5, ''], ['Long sit', 12, ''], ['Your anchor', 8, '']]),
];

const S = (id, title, theme, minutes, guide, kind, description) => ({ id, title, theme, minutes, guide, kind, description, cues: STD });

export const SESSIONS = [
  S('s-01', 'Three breaths', 'Basics', 3, 'Maren', 'Guided', 'A reset between meetings.'),
  S('s-02', 'Desk reset', 'Focus', 3, 'Tobi', 'Guided', 'Shoulders down, jaw loose, eyes soft.'),
  S('s-03', 'Before the call', 'Stress', 5, 'Maren', 'Guided', 'Arrive in your body before you speak.'),
  S('s-04', 'Five-minute body scan', 'Basics', 5, 'Tobi', 'Guided', 'A quick sweep from feet to head.'),
  S('s-05', 'Rain on the window', 'Sleep', 5, 'None', 'Soundscape', 'Steady rain, no voice.'),
  S('s-06', 'Counting to ten', 'Focus', 5, 'Tobi', 'Guided', 'Count breaths, start again when you lose count.'),
  S('s-07', 'Kind wishes', 'Kindness', 10, 'Maren', 'Guided', 'Wishing yourself and others well.'),
  S('s-08', 'Noting', 'Stress', 10, 'Tobi', 'Guided', 'Label thoughts as "planning" or "worrying" and let them pass.'),
  S('s-09', 'Silent timer', 'Basics', 10, 'None', 'Unguided', 'A bell at the start and the end.'),
  S('s-10', 'Heavy and warm', 'Sleep', 10, 'Maren', 'Guided', 'Progressive relaxation for bedtime.'),
  S('s-11', 'Walking slowly', 'Stress', 10, 'Tobi', 'Guided', 'For a corridor, a park or a kitchen.'),
  S('s-12', 'Open awareness', 'Focus', 20, 'Maren', 'Guided', 'Resting in whatever appears.'),
  S('s-13', 'Long body scan', 'Sleep', 20, 'Tobi', 'Guided', 'Slow, detailed, often sleep-inducing.'),
  S('s-14', 'Forest at dusk', 'Sleep', 20, 'None', 'Soundscape', 'Birds settling, wind, a far stream.'),
  S('s-15', 'Difficult conversation', 'Kindness', 10, 'Maren', 'Guided', 'Before or after one.'),
  S('s-16', 'Morning arrival', 'Basics', 5, 'Tobi', 'Guided', 'Start the day on purpose.'),
];

export function seed() {
  // practice history: rest days at -3 and -11 keep the streak (one allowed per 7 days)
  const done = [-1, -2, -4, -5, -6, -7, -8, -9, -10, -12, -13];
  const titles = ['Body scan', 'Arriving', 'Desk reset', 'Before the call', 'Silent timer', 'Three breaths', 'Noting', 'Counting to ten', 'Kind wishes', 'Morning arrival', 'Five-minute body scan'];
  const mins = [8, 6, 3, 5, 10, 3, 10, 5, 10, 5, 5];
  return {
    history: done.map((d, i) => ({ id: `H-${100 + i}`, at: day(d, 7, 40), title: titles[i], minutes: mins[i] })),
    progress: { stress: 2, sleep: 0, focus: 4 },
    current: 'stress',
    library: SESSIONS.map(({ cues, ...x }) => ({ ...x, length: `${x.minutes} min` })),
    favourites: ['s-03'],
    __seq: 200,
    activity: [],
  };
}
