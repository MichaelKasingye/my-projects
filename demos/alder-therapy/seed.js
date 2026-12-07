// Alder Therapy: fictional licensed therapists, the eight matching questions, and a week of booked sessions.
import { day, hoursAgo } from '../../assets/js/core/seed.js';

const T = (id, name, creds, gender, focus, approaches, modes, times, languages, insurers, fee, years, bio) =>
  ({ id, name, creds, gender, focus, approaches, modes, times, languages, insurers, fee, years, bio });

export const THERAPISTS = [
  T('okoro', 'Daniel Okoro', 'LPC', 'Man', ['Anxiety', 'Work stress', 'Sleep'], ['CBT'], ['Video', 'Phone'], ['Evenings', 'Daytime'], ['English', 'Yoruba'], ['Harbor Mutual', 'Clearwell'], 140, 9,
    'Practical, structured sessions for anxiety and burnout. Homework is optional but encouraged.'),
  T('brandt', 'Sofia Brandt', 'LMFT', 'Woman', ['Relationships', 'Life transitions', 'Anxiety'], ['Systemic', 'CBT'], ['Video'], ['Daytime'], ['English', 'German'], ['Clearwell'], 150, 12,
    'Couples and individuals working through change, conflict and big decisions.'),
  T('mehta-a', 'Arjun Mehta', 'PsyD', 'Man', ['Grief', 'Low mood', 'Trauma'], ['Psychodynamic'], ['Video', 'Phone'], ['Mornings', 'Daytime'], ['English', 'Hindi'], ['Harbor Mutual'], 170, 15,
    'Space to make sense of loss and long-standing patterns, at your pace.'),
  T('dubois', 'Claire Dubois', 'LCSW', 'Woman', ['Life transitions', 'Low mood', 'Work stress'], ['CBT', 'Person-centred'], ['Video', 'Phone'], ['Evenings'], ['English', 'French'], ['Harbor Mutual', 'Clearwell'], 130, 7,
    'Warm and direct. Often works with people starting new jobs, moving or becoming parents.'),
  T('reyes-l', 'Lucía Reyes', 'LMHC', 'Woman', ['Anxiety', 'Trauma', 'Sleep'], ['EMDR', 'CBT'], ['Video'], ['Mornings', 'Evenings'], ['English', 'Spanish'], ['Clearwell'], 160, 11,
    'Trauma-informed care with clear steps, including EMDR when it fits.'),
  T('kim', 'Jae Kim', 'LPC', 'Non-binary', ['Anxiety', 'Relationships', 'Low mood'], ['Person-centred', 'ACT'], ['Video', 'Phone'], ['Daytime', 'Evenings'], ['English', 'Korean'], ['Harbor Mutual'], 120, 5,
    'Gentle, collaborative and LGBTQ+ affirming.'),
  T('osei', 'Ama Osei', 'PsyD', 'Woman', ['Grief', 'Life transitions'], ['Psychodynamic', 'Person-centred'], ['Video'], ['Daytime'], ['English', 'Twi'], [], 180, 18,
    'Long experience with bereavement, including sudden and complicated loss.'),
  T('novak-t', 'Tomas Novak', 'LCSW', 'Man', ['Work stress', 'Anxiety', 'Low mood'], ['ACT', 'CBT'], ['Phone', 'Video'], ['Mornings'], ['English', 'Czech'], ['Clearwell'], 125, 6,
    'Short-term, goal-focused work on stress, focus and motivation.'),
];

export const QUESTIONS = [
  { key: 'focus', q: 'What would you like help with?', hint: 'Choose up to three.', multi: 3, options: ['Anxiety', 'Low mood', 'Work stress', 'Relationships', 'Grief', 'Life transitions', 'Sleep', 'Trauma'] },
  { key: 'before', q: 'Have you seen a therapist before?', options: ['Yes', 'No'] },
  { key: 'mode', q: 'How would you like to meet?', options: ['Video', 'Phone', 'Either'] },
  { key: 'times', q: 'When are you usually free?', hint: 'Choose all that apply.', multi: 3, options: ['Mornings', 'Daytime', 'Evenings'] },
  { key: 'gender', q: 'Do you prefer a therapist of a particular gender?', options: ['No preference', 'Woman', 'Man', 'Non-binary'] },
  { key: 'language', q: 'Which language would you like sessions in?', options: ['English', 'Spanish', 'French', 'Hindi', 'German', 'Korean'] },
  { key: 'approach', q: 'What kind of approach sounds right?', options: ['Practical and structured', 'Exploring the past', 'Gentle and open-ended', 'Not sure'] },
  { key: 'pay', q: 'How will you pay?', options: ['Harbor Mutual (simulated insurer)', 'Clearwell (simulated insurer)', 'Self-pay up to $130', 'Self-pay, any fee'] },
];

export function seed() {
  // other clients' sessions this week (shown to clients only as "Unavailable")
  const sessions = [];
  const add = (t, d, h, m, client) => sessions.push({ id: `S-${sessions.length + 610}`, resource: t, start: day(d, h, m), duration: 50, title: 'Session', client, mode: 'Video', status: 'Booked' });
  [[1, 18, 0], [1, 19, 0], [2, 17, 0], [3, 18, 0], [4, 19, 0], [2, 12, 0], [0, 18, 0]].forEach(([d, h, m]) => add('okoro', d, h, m, ['R. Ahmed', 'J. Tran', 'P. Silva', 'K. Berg', 'L. Moreau', 'D. Park', 'E. Novak'][sessions.length % 7]));
  [[1, 10, 0], [2, 11, 0], [3, 13, 0]].forEach(([d, h, m]) => add('brandt', d, h, m, 'A. Costa'));
  [[1, 9, 0], [3, 10, 0]].forEach(([d, h, m]) => add('dubois', d, h, m, 'M. Lund'));
  return {
    match: { step: 0, answers: {}, done: false, safety: '' },
    therapists: THERAPISTS.map((t) => ({ ...t, next: '', openings: 0 })),
    myTherapist: '',
    sessions,
    threads: [
      { id: 'th-welcome', subject: 'Welcome to Alder', from: 'Alder care team', status: 'Open', at: hoursAgo(3), tag: 'Care team', unread: true,
        messages: [{ from: 'Alder care team', text: 'Hi Maya, welcome. Matching takes about two minutes. If you ever need urgent help, Alder is not an emergency service: contact local emergency services.', at: hoursAgo(3) }] },
    ],
    // what the therapist persona sees: people matched to Daniel this week
    incoming: [
      { id: 'IN-1', who: 'R. A.', focus: 'Anxiety, Sleep', fit: 91, at: hoursAgo(20), status: 'Booked' },
      { id: 'IN-2', who: 'J. T.', focus: 'Work stress', fit: 86, at: hoursAgo(44), status: 'Messaged' },
      { id: 'IN-3', who: 'S. K.', focus: 'Anxiety', fit: 72, at: hoursAgo(70), status: 'Chose someone else' },
    ],
    __seq: 700,
    activity: [],
  };
}
