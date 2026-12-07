// Pass prediction for Perigee, cached per satellite set and hour.
import { predictPasses, periodMinutes } from '../../assets/js/modules/orbit-view.js';

let cache = { key: '', passes: [] };

export const utc = (unix) => new Date(unix * 1000).toISOString().slice(11, 19);
export const utcDay = (unix) => new Date(unix * 1000).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
export const nowUnix = () => Math.floor(Date.now() / 1000);
export const compass = (az) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(az / 45) % 8];
export { periodMinutes };

/** All passes over the station in the next `hours`, sorted by AOS. Times are unix seconds. */
export function upcomingPasses(state, hours = 24) {
  const now = nowUnix();
  const hourBucket = Math.floor(now / 600);
  const active = state.satellites.filter((s) => s.status !== 'Decommissioned');
  const key = JSON.stringify([active.map((s) => [s.id, s.altitudeKm, s.inclinationDeg, s.raanDeg, s.phaseDeg]), state.epoch, hourBucket, hours, state.station]);
  if (cache.key !== key) {
    const t0 = now - state.epoch - 900;
    const passes = [];
    for (const s of active) {
      for (const p of predictPasses(s, state.station, t0, hours * 3600, state.station.minEl)) {
        if (!p.los) continue;
        const aos = p.aos + state.epoch;
        const los = p.los + state.epoch;
        if (los < now) continue;
        passes.push({
          id: `${s.id}-${aos}`, satId: s.id, satName: s.name, aos, los, maxAt: p.maxAt + state.epoch,
          maxEl: Math.round(p.maxEl), durationMin: Math.round((los - aos) / 60),
          riseAz: Math.round(p.track[0].az), setAz: Math.round(p.track[p.track.length - 1].az), track: p.track,
        });
      }
    }
    passes.sort((a, b) => a.aos - b.aos);
    cache = { key, passes };
  }
  return cache.passes;
}

export function bookingFor(state, passId) {
  return state.bookings.find((b) => b.passId === passId && b.status !== 'Cancelled');
}

export function passStatus(state, p) {
  if (bookingFor(state, p.id)) return 'Scheduled';
  if (p.aos <= nowUnix() && p.los > nowUnix()) return 'In view';
  if (p.maxEl < 15) return 'Low elevation';
  return 'Available';
}

export const STATUS_TONES = { Scheduled: 'ok', 'In view': 'info', 'Low elevation': 'warn', Available: '', Cancelled: 'danger', Completed: 'ok' };
