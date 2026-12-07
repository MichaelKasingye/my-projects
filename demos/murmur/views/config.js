// Murmur module configs: the scripted CBT conversation (assistant) and Saved (records-workspace).
import { html, fmt } from '../../../assets/js/core/utils.js';

// Checked before every other rule. Deliberately broad: a false positive costs one extra safety message.
const CRISIS = /suicid|kill (myself|me)|want to die|wanna die|wish i (was|were) dead|better off dead|end (it all|things|my life|everything)|ending (it|things|my life)|take my (own )?life|hurt(ing)? myself|harm(ing)? myself|self[- ]?harm|cut(ting)? myself|overdose|no (point|reason) (in )?(living|to live|going on)|not worth living|do ?n['’]?t want to (be here|be alive|live|wake up|exist)|can['’]?t go on|(want|going) to end it|(what('?s| is) the|no) point (of|in) (living|being alive|going on)|wish i (was|were)n['’]?t (here|alive)/i

const TRAPS = [
  { name: 'catastrophising', re: /freeze|disaster|ruin|worst|never|always|fall apart/i, what: 'jumping straight to the worst outcome' },
  { name: 'mind-reading', re: /think|everyone|they'?ll|they will|notice|judge/i, what: 'guessing what other people are thinking' },
  { name: 'labelling', re: /useless|stupid|failure|idiot|pathetic/i, what: 'turning one moment into a verdict about yourself' },
];

const stage = (c) => c.store.state.chatStage;
const go = (c, next, patch) => c.store.dispatch('chat:stage', { stage: next, patch });

const script = [
  { match: CRISIS, reply: () => ({
    text: 'I am really glad you told me. I am a scripted app and cannot keep you safe on my own.\nIf you might act on these thoughts, contact local emergency services now, or a crisis line in your country. If you can, tell someone near you how you feel.',
    chips: ['I am safe right now and want to keep talking'] }) },
  { match: /something else|start over/i, reply: () => ({ text: 'Of course. What is on your mind?', run: (c) => go(c, 'start', { thought: '', traps: '', belief: null, reframe: '' }) }) },
  { match: (t, c) => stage(c) === 'start' && /present|tomorrow|work|exam|interview|worr|meeting/i.test(t), reply: () => ({
    text: 'That sounds like a lot to carry. When you picture tomorrow, what is the thought that keeps coming back?',
    chips: ['I will freeze and everyone will think I am useless'], run: (c) => go(c, 'thought') }) },
  { match: (t, c) => stage(c) === 'start' && /low|flat|sad|empty|numb/i.test(t), reply: () => ({
    text: 'Thanks for telling me. When everything feels flat, a very small action often helps more than more thinking. Would you try "One small step"? It takes five minutes.',
    chips: ['Show me one small step', 'I would rather talk'], run: (c) => go(c, 'low') }) },
  { match: (t, c) => stage(c) === 'low' && /small step|show|yes/i.test(t), reply: () => ({
    text: 'Opening "One small step".', chips: [], run: (c) => { go(c, 'done'); later(c, 'step'); } }) },
  { match: (t, c) => stage(c) === 'thought' && t.trim().length >= 6, reply: (t) => {
    const hits = TRAPS.filter((x) => x.re.test(t));
    const named = hits.length ? hits.map((x) => `${x.name} (${x.what})`).join(', and ') : 'a very understandable worry';
    return { text: `Thank you for putting it into words. I notice ${hits.length ? 'some common thinking traps: ' : ''}${named}.\nHow strongly do you believe the thought right now, from 0 to 100?`,
      chips: ['90', '70', '50'], run: (c) => go(c, 'belief', { thought: t.trim(), traps: hits.map((x) => x.name[0].toUpperCase() + x.name.slice(1)).join(', ') }) };
  } },
  { match: (t, c) => stage(c) === 'belief' && /\d/.test(t), reply: (t) => {
    const n = Math.max(0, Math.min(100, Number(t.match(/\d+/)[0])));
    return { text: `Okay, ${n} out of 100. A question CBT often uses: what would you say to a friend who had this exact thought the night before?`,
      chips: ['One bad moment would not define them', 'I do not know'], run: (c) => go(c, 'reframe', { belief: n }) };
  } },
  { match: (t, c) => stage(c) === 'belief', reply: 'A number from 0 to 100 is enough, a rough guess is fine.' },
  { match: (t, c) => stage(c) === 'reframe' && /do ?n.?t know|no idea|not sure/i.test(t), reply: () => ({
    text: 'That is fine. Try this instead: has there been a time you spoke up and it went better than you feared?',
    chips: ['Last month’s update went fine and people asked good questions'] }) },
  { match: (t, c) => stage(c) === 'reframe' && t.trim().length >= 6, reply: (t) => ({
    text: 'That is a more balanced thought. I saved this as a thought record in Saved so you can come back to it.\nYour body may still feel wound up. Would you like a two-minute 4-7-8 breathing exercise?',
    chips: ['Yes, start breathing', 'Not now'], run: (c) => { go(c, 'offer', { reframe: t.trim() }); c.store.dispatch('thought:save'); } }) },
  { match: (t, c) => stage(c) === 'offer' && /yes|start|breath/i.test(t), reply: () => ({
    text: 'Opening 4-7-8 breathing. Come back any time.', chips: [], run: (c) => { go(c, 'done'); later(c, '478'); } }) },
  { match: (t, c) => stage(c) === 'offer', reply: () => ({
    text: 'That is okay. It is in Exercises whenever you want it. You could log how you feel in Journal.', chips: ['Talk about something else'], run: (c) => go(c, 'done') }) },
  { match: /calm|panic|breath|can.?t sleep|heart/i, reply: () => ({
    text: 'Let us slow your body down first. 4-7-8 breathing takes two minutes.', chips: ['Yes, start breathing', 'Not now'], run: (c) => go(c, 'offer') }) },
];

// navigate after the reply has been read, and only if the person is still in the conversation
function later(c, id) { setTimeout(() => { if (location.hash.startsWith('#/chat')) c.navigate('exercises', id); }, 1200); }

export const chat = (ctx) => ({
  collection: 'chat',
  title: 'Murmur',
  botName: 'Murmur',
  fill: true,
  maxWidth: '100%',
  // the module wraps this in its own disclaimer paragraph
  disclaimer: html`<strong>Not medical advice.</strong> In an emergency, contact local emergency services.`,
  intro: [
    `Hi ${ctx.product.demo.demoUser.name.split(' ')[0]}. I am Murmur, a scripted companion that uses ideas from CBT. I am not a therapist and I do not replace one.`,
    'What is on your mind right now?',
  ],
  suggestions: ['I cannot stop worrying about tomorrow’s presentation', 'I feel low and flat', 'I just need to calm down'],
  script,
  fallback: 'I follow a few scripted paths in this demo. Try one of the suggestions below.',
  placeholder: 'Write what is on your mind',
  messageAction: 'chat:message',
  ctx,
});

export const saved = (ctx) => ({
  collection: 'saved',
  label: 'saved item',
  labelPlural: 'saved items',
  titleField: 'title',
  search: ['title', 'thought', 'reframe', 'traps'],
  searchPlaceholder: 'Search your records',
  filters: [{ key: 'kind', label: 'Type', options: ['Thought record', 'Note'] }],
  columns: [
    { key: 'title', label: 'Thought', render: (r) => html`<strong>${r.title}</strong>${r.traps ? html`<div class="t-xs muted">${r.traps}</div>` : ''}` },
    { key: 'kind', label: 'Type' },
    { key: 'belief', label: 'Belief', render: (r) => (r.belief == null ? '—' : html`<span class="num">${r.belief}${r.beliefAfter != null ? ` → ${r.beliefAfter}` : ''}</span>`) },
    { key: 'at', label: 'Saved', render: (r) => html`<span class="num">${fmt.dateShort(r.at)}</span>`, sortValue: (r) => r.at },
  ],
  defaultSort: { key: 'at', dir: 'desc' },
  emptyTitle: 'Nothing saved yet',
  emptyText: html`Thought records from <a href="#/chat">Talk</a> appear here.`,
  detail: {
    title: (r) => r.kind,
    fields: [
      { key: 'thought', label: 'Thought' },
      { key: 'traps', label: 'Thinking traps', render: (r) => r.traps || '—' },
      { key: 'belief', label: 'Belief at the time', render: (r) => (r.belief == null ? '—' : `${r.belief} / 100`) },
      { key: 'reframe', label: 'Balanced thought', render: (r) => r.reframe || '—' },
      { key: 'beliefAfter', label: 'Belief afterwards', render: (r) => (r.beliefAfter == null ? 'Not rated yet' : `${r.beliefAfter} / 100`) },
    ],
  },
  ctx,
});
