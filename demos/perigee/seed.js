// Perigee: fictional ground station and satellites. Orbital elements are simple circular orbits (see orbit-view.js).
import { upcomingPasses, nowUnix } from './orbit.js';

/** UTC midnight today, in seconds: the shared epoch for every satellite's elements. */
export function todayEpoch() {
  const d = new Date();
  return Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 1000);
}

const sat = (id, name, norad, altitudeKm, inclinationDeg, raanDeg, phaseDeg, operator, mission, status = 'Active') =>
  ({ id, name, norad, altitudeKm, inclinationDeg, raanDeg, phaseDeg, operator, mission, status });

export function seed() {
  const st = {
    epoch: todayEpoch(),
    station: { name: 'Skarvik', lat: 69.65, lon: 18.96, minEl: 5, antennas: ['ANT-1 · 7.3 m S/X-band', 'ANT-2 · 3.7 m UHF'] },
    satellites: [
      sat('AUR2', 'AURORA-2', '91402', 540, 97.5, 12, 40, 'Nordlys Imaging', 'Optical imaging'),
      sat('AUR4', 'AURORA-4', '91417', 545, 97.5, 72, 200, 'Nordlys Imaging', 'Optical imaging'),
      sat('TERN1', 'TERN-1', '90833', 610, 97.8, 140, 95, 'Ternwave', 'AIS ship tracking'),
      sat('KITE5', 'KITE-5', '92120', 495, 97.4, 205, 310, 'Kite Orbital', 'Radio occultation'),
      sat('KITE6', 'KITE-6', '92121', 495, 97.4, 205, 150, 'Kite Orbital', 'Radio occultation'),
      sat('HALO3', 'HALO-3', '89977', 720, 98.2, 300, 10, 'Halo Earth', 'SAR imaging'),
      sat('MER1', 'MERIDIAN-1', '88014', 820, 98.7, 45, 260, 'Meridian Weather', 'Weather sounding'),
      sat('PIKA2', 'PIKA-2', '93306', 420, 51.6, 180, 80, 'Pika Labs', 'Technology demo', 'Safe mode'),
      sat('SOL1', 'SOLVEIG-1', '90590', 575, 97.6, 255, 120, 'University of Bergvik', 'Student cubesat'),
      sat('GLM2', 'GLIMMER-2', '91999', 650, 87.9, 330, 220, 'Glimmer Networks', 'IoT relay'),
      sat('GLM3', 'GLIMMER-3', '92000', 650, 87.9, 30, 20, 'Glimmer Networks', 'IoT relay'),
      sat('FJD1', 'FJORD-1', '87650', 780, 98.5, 100, 330, 'Fjordsat', 'Ice monitoring'),
    ],
    bookings: [], // filled below with a few passes already scheduled on the second antenna
    focusPassId: null,
    activity: [],
  };
  const ant = st.station.antennas[1];
  const later = upcomingPasses(st).filter((p) => p.aos > nowUnix() + 6 * 3600 && p.satId !== 'AUR2' && p.maxEl >= 20);
  const purposes = ['Telemetry download', 'Payload data dump', 'Command upload', 'Telemetry download'];
  for (const p of later) {
    if (st.bookings.length >= 4) break;
    if (st.bookings.some((b) => p.aos < b.los && b.aos < p.los)) continue;
    st.bookings.push({ id: `BK-${900 + st.bookings.length}`, passId: p.id, satId: p.satId, satName: p.satName, aos: p.aos, los: p.los, maxEl: p.maxEl,
      antenna: ant, purpose: purposes[st.bookings.length], status: 'Scheduled', bookedBy: st.bookings.length % 2 ? 'Ingrid Solheim' : 'Mikael Strand' });
  }
  return st;
}
