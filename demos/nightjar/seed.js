// Nightjar: sleep stories, soundscape layers, and two weeks of evening check-ins.
import { day } from '../../assets/js/core/seed.js';

export const MOODS = [
  { id: 'gentle', label: 'Gentle', hint: 'An easy day' },
  { id: 'tired', label: 'Tired', hint: 'Worn out' },
  { id: 'restless', label: 'Restless', hint: 'Mind still going' },
  { id: 'wired', label: 'Wired', hint: 'Buzzing, hard to stop' },
  { id: 'low', label: 'Low', hint: 'Heavy or sad' },
];

export const LAYERS = [
  { id: 'rain', label: 'Rain', icon: 'cloud-rain' },
  { id: 'fire', label: 'Fire', icon: 'flame' },
  { id: 'wind', label: 'Wind', icon: 'wind' },
  { id: 'train', label: 'Distant train', icon: 'train-front' },
  { id: 'ocean', label: 'Ocean', icon: 'waves' },
  { id: 'birds', label: 'Night birds', icon: 'bird' },
];

export const PRESETS = [
  { id: 'rain-fire', name: 'Rain and fire', levels: { rain: 70, fire: 45 } },
  { id: 'coast', name: 'Coastal night', levels: { ocean: 65, wind: 25, birds: 15 } },
  { id: 'sleeper', name: 'Sleeper carriage', levels: { train: 60, rain: 30 } },
];

const st = (id, title, narrator, minutes, mood, setting, blurb) => ({ id, title, narrator, minutes, length: minutes < 30 ? 'Under 30 min' : minutes <= 40 ? '30–40 min' : 'Over 40 min', mood, setting, blurb });

export const STORIES = [
  st('lighthouse', 'The Lighthouse Keeper', 'Ruth', 32, 'Gentle', 'Coast', 'A keeper climbs the stairs, trims the wick, and counts the ships that do not come.'),
  st('tromso', 'Night Train to Tromsø', 'Idris', 41, 'Tired', 'Train', 'The sleeper rocks north through birch forest. The conductor dims the lights.'),
  st('tea-garden', 'Tea Garden Rain', 'Mei', 25, 'Restless', 'Garden', 'Rain on broad leaves, steam from a cup, and nothing at all to do.'),
  st('slow-river', 'The Slow River', 'Ruth', 38, 'Gentle', 'River', 'A flat-bottomed boat drifts past reeds and sleeping herons.'),
  st('library', 'The Night Library', 'Idris', 35, 'Wired', 'Town', 'Returning books to their shelves, one quiet aisle at a time.'),
  st('bakery', 'Before the Bakery Opens', 'Mei', 28, 'Low', 'Town', 'Warm ovens, flour on the bench, the first loaves rising.'),
  st('snowfield', 'Snowfield', 'Ruth', 45, 'Wired', 'Mountain', 'Walking across fresh snow, counting footsteps under a pale moon.'),
  st('glasshouse', 'The Glasshouse', 'Idris', 30, 'Restless', 'Garden', 'Watering tomatoes as rain starts on the glass roof.'),
  st('ferry', 'Last Ferry', 'Mei', 33, 'Tired', 'Coast', 'An empty deck, a thermos, and the island lights getting smaller.'),
  st('orchard', 'Autumn Orchard', 'Ruth', 22, 'Low', 'Countryside', 'Picking apples slowly into a basket that never fills.'),
];

export const SUGGEST = { gentle: 'lighthouse', tired: 'tromso', restless: 'tea-garden', wired: 'library', low: 'bakery' };

export function seed() {
  // 14 evenings; two skipped
  const pattern = ['restless', 'tired', 'gentle', null, 'wired', 'restless', 'tired', 'gentle', 'gentle', null, 'low', 'tired', 'restless'];
  const mins = [34, 41, 22, 0, 46, 30, 38, 25, 32, 0, 28, 41, 25];
  const checkins = pattern.map((m, i) => (m ? { id: `CI-${300 + i}`, at: day(-(13 - i), 22, 10), mood: m, minutes: mins[i] } : null)).filter(Boolean);
  return {
    checkins,
    mix: { levels: { rain: 0, fire: 0, wind: 0, train: 0, ocean: 0, birds: 0 }, timer: 30 },
    savedMixes: [{ id: 'MX-11', name: 'Rainy attic', levels: { rain: 55, wind: 20 } }],
    nowPlaying: null,
    stories: STORIES.map((x) => ({ ...x })),
    __seq: 400,
    activity: [],
  };
}
