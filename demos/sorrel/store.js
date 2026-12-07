// Sorrel state and actions: one-question-at-a-time assessment, scripted triage, history and profile.
import { createStore } from '../../assets/js/core/store.js';
import { seed, SYMPTOMS, LEVELS, questionsFor, triage } from './seed.js';

export const symptomLabel = (id) => SYMPTOMS.find((x) => x.id === id)?.label || id;
export { LEVELS, questionsFor, triage };

export const store = createStore({
  key: 'demo:sorrel',
  seed,
  actions: {
    'assess:start': (s, { symptom }) => {
      s.session = { symptom, answers: {}, step: 0, startedAt: new Date().toISOString() };
      return { log: false, event: `assess:start:${symptom}` };
    },
    'assess:answer': (s, { key, value }) => { s.session.answers[key] = value; s.session.step += 1; return { log: false }; },
    'assess:back': (s) => { s.session.step = Math.max(0, s.session.step - 1); return { log: false }; },
    'assess:cancel': (s) => { s.session = null; return { log: false }; },
    'assess:finish': (s, _, api) => {
      const { symptom, answers, startedAt } = s.session;
      const r = triage(symptom, answers, s.profile);
      const id = api.nextId('SR');
      const minutes = Math.max(0.5, Math.round(((Date.now() - new Date(startedAt).getTime()) / 60e3) * 10) / 10);
      s.assessments.unshift({ id, at: new Date().toISOString(), symptom, level: r.level, shared: false, answers: { ...answers }, minutes, why: r.why, causes: r.causes });
      s.lastId = id;
      s.session = null;
      return { log: `Assessment ${id}: ${symptomLabel(symptom)} → ${LEVELS[r.level].label}` };
    },
    'assessment:share': (s, { id }) => {
      const a = s.assessments.find((x) => x.id === id);
      a.shared = true;
      a.shareCode = `${id.replace('-', '')}-${String(Math.abs([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % 9000 + 1000)}`;
      return { log: `Shared summary ${a.shareCode} (simulated)` };
    },
    'profile:save': (s, { profile }) => { s.profile = { ...s.profile, ...profile }; return { log: 'Updated profile used in assessments' }; },
  },
});
