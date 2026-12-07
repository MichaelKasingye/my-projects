// Nightjar state and actions: one thing plays at a time, with a timer that fades out over the last two minutes.
import { createStore } from '../../assets/js/core/store.js';
import { seed, MOODS, LAYERS, PRESETS, STORIES, SUGGEST } from './seed.js';

export { MOODS, LAYERS, PRESETS, STORIES, SUGGEST };
export const FADE_MIN = 2;
export const mixName = (levels) => {
  const on = LAYERS.filter((l) => levels[l.id] > 0).sort((a, b) => levels[b.id] - levels[a.id]).map((l) => l.label.toLowerCase());
  if (!on.length) return 'Silence';
  const s = on.length === 1 ? on[0] : `${on.slice(0, -1).join(', ')} and ${on[on.length - 1]}`;
  return s[0].toUpperCase() + s.slice(1);
};

/** An "evening" runs from 04:00 to 03:59 the next day, so a 1 a.m. check-in belongs to the evening before. */
export const eveningOf = (d) => new Date(new Date(d).getTime() - 4 * 3600e3).toDateString();
const today = () => eveningOf(new Date());

export const store = createStore({
  key: 'demo:nightjar',
  seed,
  actions: {
    'checkin:log': (s, { mood }, api) => {
      const existing = s.checkins.find((c) => eveningOf(c.at) === today());
      if (existing) existing.mood = mood;
      else s.checkins.push({ id: api.nextId('CI'), at: new Date().toISOString(), mood, minutes: 0 });
      return { log: `Checked in: ${MOODS.find((m) => m.id === mood).label}` };
    },
    'mix:level': (s, { layer, value }) => {
      const was = s.mix.levels[layer];
      s.mix.levels[layer] = value;
      return { log: false, event: was === 0 && value > 0 ? `mix:layer:${layer}` : 'mix:level' };
    },
    'mix:preset': (s, { levels }) => {
      Object.keys(s.mix.levels).forEach((k) => { s.mix.levels[k] = levels[k] || 0; });
      return { log: false, event: levels.rain ? 'mix:layer:rain' : 'mix:preset' };
    },
    'mix:timer': (s, { minutes }) => { s.mix.timer = minutes; return { log: false }; },
    'mix:save': (s, { name }, api) => {
      s.savedMixes.unshift({ id: api.nextId('MX'), name, levels: { ...s.mix.levels } });
      return { log: `Saved mix "${name}"` };
    },
    'play:mix': (s) => {
      const name = mixName(s.mix.levels);
      s.nowPlaying = { kind: 'Soundscape', title: name, timer: s.mix.timer, startedAt: new Date().toISOString(), levels: { ...s.mix.levels } };
      return { log: `Started soundscape: ${name}${s.mix.timer ? `, ${s.mix.timer}-minute timer` : ''}` };
    },
    'play:story': (s, { id }) => {
      const st = STORIES.find((x) => x.id === id);
      s.nowPlaying = { kind: 'Story', title: st.title, narrator: st.narrator, timer: st.minutes, startedAt: new Date().toISOString(), storyId: id };
      return { log: `Started "${st.title}" read by ${st.narrator}` };
    },
    'play:stop': (s) => {
      const n = s.nowPlaying;
      if (!n) return { log: false };
      const mins = Math.max(1, Math.round((Date.now() - new Date(n.startedAt).getTime()) / 60e3));
      const c = s.checkins.find((x) => eveningOf(x.at) === today());
      if (c) c.minutes += mins;
      s.nowPlaying = null;
      return { log: `Stopped ${n.title}` };
    },
  },
});
