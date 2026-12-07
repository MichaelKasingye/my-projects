// Clarion Notes state and actions: open an encounter, draft the note (scripted), review sections, sign.
import { createStore } from '../../assets/js/core/store.js';
import { seed, DRAFT, CODES, CLINICIAN } from './seed.js';

export const SECTION_STATES = ['pending', 'accepted', 'edited', 'rejected'];
export const sectionText = (sec) => (sec.edited ?? sec.sentences.map((x) => x.text).join(' '));
export const readyToSign = (note) => note && note.sections.every((x) => x.state !== 'pending') && note.sections.some((x) => x.state !== 'rejected');

export const store = createStore({
  key: 'demo:clarion-notes',
  seed,
  actions: {
    'encounter:open': (s, { id }) => { s.activeId = id; return { log: false, event: `encounter:open:${id}` }; },
    'note:generate': (s, { id }) => {
      const e = s.encounters.find((x) => x.id === id);
      s.notes[id] = {
        generatedAt: new Date().toISOString(),
        sections: DRAFT.map((d) => ({ key: d.key, title: d.title, state: 'pending', sentences: d.sentences.map(([text, ev]) => ({ text, ev })) })),
        codes: CODES.map((c) => ({ ...c, confirmed: false })),
        meds: [{ name: 'Ibuprofen 400 mg', how: 'most days, sometimes twice daily', ev: ['L10'] }],
        allergies: [{ name: 'Penicillin', reaction: 'rash', ev: ['L12'] }],
      };
      e.status = 'Draft';
      return { log: `Drafted note for ${e.patient} (${e.id}) from the transcript` };
    },
    'section:set': (s, { id, key, state, text }) => {
      const sec = s.notes[id].sections.find((x) => x.key === key);
      sec.state = state;
      if (state === 'edited') sec.edited = text;
      if (state === 'pending') delete sec.edited;
      return { log: false, event: `section:${state}:${key}` };
    },
    'code:toggle': (s, { id, code }) => { const c = s.notes[id].codes.find((x) => x.code === code); c.confirmed = !c.confirmed; return { log: false }; },
    'note:sign': (s, { id }) => {
      const e = s.encounters.find((x) => x.id === id);
      const n = s.notes[id];
      n.signedAt = new Date().toISOString();
      n.signedBy = CLINICIAN;
      e.status = 'Signed';
      // review time from draft to signature, floored at a realistic minimum for the demo
      e.docMinutes = Math.max(1.2, Math.round(((Date.now() - new Date(n.generatedAt).getTime()) / 60e3) * 10) / 10);
      return { log: `Signed note for ${e.patient} (${e.id}) in ${e.docMinutes} min` };
    },
  },
});
