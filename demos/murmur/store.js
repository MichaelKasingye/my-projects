// Murmur state and actions: the conversation saves a thought record, exercises are logged, moods are charted.
import { createStore } from '../../assets/js/core/store.js';
import { seed, EXERCISES, FEELINGS } from './seed.js';

export { EXERCISES, FEELINGS };
export const exercise = (id) => EXERCISES.find((x) => x.id === id);

export const store = createStore({
  key: 'demo:murmur',
  seed,
  actions: {
    'chat:stage': (s, { stage, patch }) => {
      s.chatStage = stage;
      if (patch) s.draft = { ...(s.draft || {}), ...patch };
      return { log: false };
    },
    'thought:save': (s, _p, api) => {
      const d = s.draft || {};
      const id = api.nextId('TR');
      s.saved.unshift({ id, kind: 'Thought record', at: new Date().toISOString(), title: d.thought, thought: d.thought, traps: d.traps, belief: d.belief, reframe: d.reframe, beliefAfter: null });
      s.lastRecord = id;
      return { log: `Saved a thought record: "${d.thought}"` };
    },
    'exercise:complete': (s, { id, minutes }) => {
      s.completed.unshift({ id, at: new Date().toISOString(), minutes });
      s.justDid = id;
      return { log: `Finished ${exercise(id).name}`, event: `exercise:complete:${id}` };
    },
    'mood:log': (s, entry, api) => {
      const rec = { id: api.nextId('MD'), at: new Date().toISOString(), ...entry };
      s.moods.push(rec);
      // the most recent thought record gets the "after" rating when the mood is logged straight after an exercise
      const tr = s.saved.find((x) => x.id === s.lastRecord);
      if (tr && tr.beliefAfter == null && entry.beliefAfter != null) tr.beliefAfter = entry.beliefAfter;
      s.justDid = '';
      return { log: `Logged mood ${entry.score}/10` };
    },
  },
});
