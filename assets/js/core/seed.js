// Deterministic fictional data helpers for product seed.js files.

/** mulberry32 PRNG: same seed, same sequence. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min, max) => Math.floor(next() * (max - min + 1)) + min,
    float: (min, max, d = 1) => Number((next() * (max - min) + min).toFixed(d)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle: (arr) => {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

export const FIRST = ['Amara', 'Lucas', 'Priya', 'Nadia', 'Kwame', 'Hana', 'Mateo', 'Ines', 'Jonah', 'Leila', 'Ruth', 'Kenji',
  'Sofia', 'Omar', 'Aiko', 'Tomás', 'Grace', 'Arjun', 'Elif', 'Wei', 'Fatima', 'Lars', 'Chiara', 'Kofi', 'Mei', 'Diego',
  'Anya', 'Samuel', 'Yara', 'Hugo', 'Zanele', 'Rafael', 'Ingrid', 'Tunde', 'Noor', 'Pavel', 'Lucía', 'Emeka', 'Sanne', 'Ravi'];
export const LAST = ['Okafor', 'Ferreira', 'Raman', 'Petrov', 'Asante', 'Kowalski', 'Rossi', 'Duarte', 'Whitfield', 'Nasser',
  'Abebe', 'Watanabe', 'Brandt', 'Haddad', 'Mori', 'Ruiz', 'Mensah', 'Mehta', 'Yilmaz', 'Zhang', 'Zahra', 'Lindqvist',
  'Conti', 'Boateng', 'Lin', 'Navarro', 'Novak', 'Osei', 'Haddad', 'Lambert', 'Dlamini', 'Costa', 'Bakker', 'Bakare',
  'Al-Sayed', 'Horak', 'Herrera', 'Eze', 'de Vries', 'Iyer'];
export const CITIES = ['Lisbon', 'Nairobi', 'Osaka', 'Monterrey', 'Kraków', 'Accra', 'Pune', 'Rotterdam', 'Izmir', 'Bergen',
  'Valparaíso', 'Penang', 'Lyon', 'Kampala', 'Tallinn', 'Brisbane', 'Halifax', 'Durban', 'Porto', 'Busan'];

export function personName(r) { return `${r.pick(FIRST)} ${r.pick(LAST)}`; }

/** Dates relative to today, at a fixed hour so seeds stay stable within a day. */
export function day(offsetDays = 0, hour = 9, minute = 0) {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

/** The clinic's working day: today on a weekday, else the coming Monday. */
export function clinicDay(now = new Date()) {
  const d = new Date(now); d.setHours(12, 0, 0, 0);
  while ([0, 6].includes(d.getDay())) d.setDate(d.getDate() + 1);
  return d;
}

/** Like day(), but counted in working days from clinicDay() (Mon-Fri only). */
export function workday(offset = 0, hour = 9, minute = 0, now = new Date()) {
  const d = clinicDay(now);
  let n = offset;
  while (n !== 0) {
    d.setDate(d.getDate() + Math.sign(n));
    if (![0, 6].includes(d.getDay())) n -= Math.sign(n);
  }
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function hoursAgo(h) { return new Date(Date.now() - h * 3600e3).toISOString(); }
export function minutesAgo(m) { return new Date(Date.now() - m * 60e3).toISOString(); }

/** Smooth deterministic series for charts. */
export function series(r, n, base, spread, drift = 0) {
  const out = [];
  let v = base;
  for (let i = 0; i < n; i += 1) {
    v += (r.next() - 0.5) * spread + drift;
    out.push(Number(v.toFixed(2)));
  }
  return out;
}
