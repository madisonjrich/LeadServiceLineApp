// Pure rules: no screens, no phone features. Everything here can be tested on
// its own (see tests/rules.test.ts). Screens ask these functions what to show.
import { BID_ITEMS } from './demoData';
import type { Address, AppState, Inspection, Photo, PhotoSpot, PointId } from './types';

export const SPOT_NAME: Record<PhotoSpot, string> = {
  context: 'Context (street to house)',
  public: 'Curb box, public side',
  private: 'Curb box, private side',
  meter: 'Meter',
  main: 'Main',
};

export const addressText = (a: Address) => `${a.number} ${a.street}`;

export type Status = 'Not started' | 'In progress' | 'Needs return' | 'Done' | 'Closed with exception';

export function addressStatus(st: AppState, a: Address): Status {
  const ins = st.inspections[a.id];
  if (ins?.exception) return 'Closed with exception';
  if (ins?.submittedAt) return 'Done';
  if (a.needsReturn) return 'Needs return';
  const started = !!ins?.startedAt || st.photos.some((p) => p.addressId === a.id);
  return started ? 'In progress' : 'Not started';
}

export const isOpen = (s: Status) => s !== 'Done' && s !== 'Closed with exception';

/** Surfaces still to restore at this address (empty if none marked). */
export const restorationOf = (st: AppState, addressId: string) => st.inspections[addressId]?.restoration ?? [];

export const photosAt = (st: AppState, addressId: string, spot?: PhotoSpot): Photo[] =>
  st.photos.filter((p) => p.addressId === addressId && (spot === undefined || p.spot === spot));

/** Straight-line metres from the demo anchor. Real app: street travel distance. */
export function distanceM(a: Address, from = { east: 0, north: 0 }): number {
  return Math.hypot(a.east - from.east, a.north - from.north);
}

export function distanceText(m: number): string {
  const ft = m * 3.281;
  if (ft < 60) return 'Here';
  if (ft < 1000) return `${Math.round(ft / 10) * 10} ft`;
  return `${(ft / 5280).toFixed(1)} mi`;
}

/** Turn an address's metre offsets into a made-up latitude/longitude. */
export function addressLatLon(st: AppState, a: Address) {
  const lat = st.anchor.lat + a.north / 111_320;
  const lon = st.anchor.lon + a.east / (111_320 * Math.cos((st.anchor.lat * Math.PI) / 180));
  return { lat, lon };
}

// ---------- the inspection checklist ----------

export interface CheckItem {
  key: string; // also the key used when skipped
  text: string;
  spot: PhotoSpot | 'photos' | 'restoration';
  required: boolean; // false = bonus, shown but never blocks submit
}

const POINTS: { id: PointId; required: boolean; distance: boolean }[] = [
  { id: 'public', required: true, distance: true },
  { id: 'private', required: true, distance: true },
  { id: 'meter', required: false, distance: false },
  { id: 'main', required: false, distance: false },
];

/** Every open item for one address, before skips are applied. */
export function allChecks(st: AppState, addressId: string): CheckItem[] {
  const ins: Inspection | undefined = st.inspections[addressId];
  const out: CheckItem[] = [];
  if (photosAt(st, addressId, 'context').length === 0)
    out.push({ key: 'context', text: 'Context photo missing', spot: 'context', required: true });
  for (const p of POINTS) {
    const f = ins?.findings[p.id] ?? {};
    const name = SPOT_NAME[p.id];
    const shots = photosAt(st, addressId, p.id);
    const touched = shots.length > 0 || f.material !== undefined;
    if (!p.required && !touched) {
      out.push({ key: p.id, text: `${name}: not recorded (bonus)`, spot: p.id, required: false });
      continue;
    }
    const hasWide = shots.some((s) => s.label === 'Wide');
    const hasClose = shots.some((s) => s.label === 'Close-up');
    if (shots.length < 2 || (shots.every((s) => s.label) && !(hasWide && hasClose)))
      out.push({ key: p.id + 'Photos', text: `${name}: needs a wide and a close-up photo`, spot: p.id, required: true });
    if (!f.material) out.push({ key: p.id + 'Material', text: `${name}: material not picked`, spot: p.id, required: true });
    if (p.distance && !f.magnet) out.push({ key: p.id + 'Magnet', text: `${name}: magnet result missing`, spot: p.id, required: true });
    if (p.distance && f.inchesPastFitting !== undefined && f.inchesPastFitting < 18)
      out.push({ key: p.id + 'Inches', text: `${name}: under 18 in. past the fitting`, spot: p.id, required: true });
    if (f.material === 'Galvanized' && f.magnet === "Doesn't stick")
      out.push({ key: p.id + 'Mag', text: `${name}: galvanized, but magnet doesn't stick`, spot: p.id, required: true });
    if ((f.material === 'Lead' || f.material === 'Copper') && f.magnet === 'Sticks')
      out.push({ key: p.id + 'Mag', text: `${name}: ${f.material.toLowerCase()}, but magnet sticks`, spot: p.id, required: true });
  }
  const unlabeled = photosAt(st, addressId).filter((p) => !p.label || !p.spot).length;
  if (!ins?.restoration)
    out.push({ key: 'restoration', text: 'Restoration needed? Not answered', spot: 'restoration', required: true });
  if (unlabeled > 0)
    out.push({ key: 'labels', text: `${unlabeled} photo${unlabeled > 1 ? 's have' : ' has'} no label`, spot: 'photos', required: true });
  return out;
}

/** Items still open: not skipped. */
export function openChecks(st: AppState, addressId: string): CheckItem[] {
  const skips = st.inspections[addressId]?.skips ?? {};
  return allChecks(st, addressId).filter((c) => !skips[c.key]);
}

export const blockingCount = (st: AppState, addressId: string) =>
  openChecks(st, addressId).filter((c) => c.required).length;

// ---------- step tiles on the address home ----------

export type TileState = 'done' | 'next' | 'warn' | 'todo';
export interface StepTile {
  n: number;
  spot: PhotoSpot | 'submit';
  title: string;
  sub: string;
  state: TileState;
}

export function stepTiles(st: AppState, addressId: string): StepTile[] {
  const checks = allChecks(st, addressId);
  const skips = st.inspections[addressId]?.skips ?? {};
  const spots: PhotoSpot[] = ['context', 'public', 'private', 'meter', 'main'];
  const tiles: StepTile[] = spots.map((spot, i) => {
    const mine = checks.filter((c) => c.spot === spot);
    const n = photosAt(st, addressId, spot).length;
    const f = spot === 'context' ? undefined : st.inspections[addressId]?.findings[spot];
    const bonus = mine.length === 1 && !mine[0].required;
    const skipped = mine.length > 0 && mine.every((c) => skips[c.key]);
    let state: TileState = mine.length === 0 || skipped ? 'done' : bonus || n === 0 ? 'todo' : 'warn';
    const sub = skipped
      ? 'Skipped: ' + skips[mine[0].key]
      : bonus
        ? spot === 'main' ? 'Bonus, if exposed' : 'Bonus, if allowed in'
        : [f?.material, n ? `${n} photo${n > 1 ? 's' : ''}` : spot === 'context' ? 'Street to house front' : 'Wide + close-up']
            .filter(Boolean)
            .join(', ');
    return { n: i + 1, spot, title: SPOT_NAME[spot], sub, state };
  });
  const left = blockingCount(st, addressId);
  tiles.push({ n: 6, spot: 'submit', title: 'Review and submit', sub: left ? `${left} item${left > 1 ? 's' : ''} left` : 'Ready', state: 'todo' });
  const next = tiles.find((t) => t.state === 'todo' && !t.sub.startsWith('Bonus')) ?? tiles[5];
  next.state = 'next';
  return tiles;
}

// ---------- quantities ----------

export function bidTotals(st: AppState) {
  const today = { vac: 0, lawn: 0, walk: 0 };
  for (const r of Object.values(st.reports))
    for (const q of Object.values(r.qty)) {
      today.vac += q.keyholes;
      today.lawn += q.lawnSY;
      today.walk += q.sidewalkSF;
    }
  return BID_ITEMS.map((b) => {
    const used = b.before + today[b.id];
    const pct = Math.round((used / b.contract) * 100);
    return { ...b, used, pct, flag: pct >= 100 ? ('over' as const) : pct >= 80 ? ('near' as const) : ('ok' as const) };
  });
}

/** Draft keyhole count: one per curb-box side or main that has a material picked. */
export function draftKeyholes(ins: Inspection | undefined): number {
  if (!ins) return 0;
  return (['public', 'private', 'main'] as PointId[]).filter((p) => ins.findings[p]?.material).length;
}

// ---------- contractor ----------

/** Materials list built ONLY from the contractor's own findings. */
export function upcomingMaterials(st: AppState) {
  const rows = Object.entries(st.contractor)
    .filter(([, w]) => !w.doneAt && [w.publicMaterial, w.privateMaterial].some((m) => m === 'Lead' || m === 'Galvanized'))
    .map(([id, w]) => ({ address: st.addresses.find((a) => a.id === id), work: w }))
    .filter((r): r is { address: Address; work: (typeof r)['work'] } => !!r.address);
  const bySize: Record<string, number> = {};
  for (const r of rows) bySize[r.work.size ?? 'Size not recorded'] = (bySize[r.work.size ?? 'Size not recorded'] ?? 0) + 1;
  return { rows, bySize };
}

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
