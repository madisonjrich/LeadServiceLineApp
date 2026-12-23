// Made-up demo data. Every street, number, name and ID here is invented.
// Never put real addresses or customer data in this file (or this repo).
import type { Address, AppState, CustomerEntry, Inspection } from './types';

type Row = [number, string, number, number, string];

// [house number, street, metres east, metres north, what old records say]
const ROWS: Row[] = [
  [41, 'Ferncliff Ct', 0, 0, 'Unknown'],
  [45, 'Ferncliff Ct', 40, 5, 'Unknown, could be lead'],
  [49, 'Ferncliff Ct', 80, 10, 'Galvanized (1950 card)'],
  [12, 'Tamarack Way', 150, 90, 'Unknown'],
  [16, 'Tamarack Way', 175, 95, 'Unknown'],
  [20, 'Tamarack Way', 200, 100, 'Copper (tap card)'],
  [24, 'Tamarack Way', 225, 105, 'Unknown'],
  [28, 'Tamarack Way', 250, 110, 'Unknown, could be lead'],
  [32, 'Tamarack Way', 275, 115, 'Unknown'],
  [7, 'Quarry Bend Ave', -300, 350, 'Lead (1931 ledger)'],
  [11, 'Quarry Bend Ave', -330, 360, 'Unknown'],
  [88, 'Larkspur Row', 520, -400, 'Unknown'],
  [92, 'Larkspur Row', 550, -410, 'Unknown, could be lead'],
  [3, 'Hollowbrook Ln', -700, -650, 'Unknown'],
];

export const DEMO_ADDRESSES: Address[] = ROWS.map(([number, street, east, north, rec], i) => ({
  id: 'a' + (i + 1),
  serviceId: 'DEMO-' + String(400 + i * 7).padStart(4, '0'),
  number,
  street,
  east,
  north,
  recordMaterial: rec,
}));

// One address already marked "needs return" so the status shows up.
DEMO_ADDRESSES[3].needsReturn = 'No one home for the meter';

/** Demo bid items: placeholders until the real project manual arrives. */
export const BID_ITEMS = [
  { id: 'vac', name: 'Vacuum excavation (keyhole)', unit: 'EA', contract: 400, before: 160 },
  { id: 'lawn', name: 'Lawn restoration', unit: 'SY', contract: 900, before: 740 },
  { id: 'walk', name: 'Sidewalk restoration', unit: 'SF', contract: 2000, before: 236 },
] as const;

export const CUSTOMER_ACTIONS = [
  'Letter sent',
  '7-day notice left',
  'Consent signed',
  'Pitcher given',
  'No one home',
  'Access refused',
] as const;

export const NOTE_CATEGORIES = ['Delay', 'Customer', 'Safety', 'Utility', 'Weather', 'Other'] as const;

export const SKIP_REASONS = ['No access', 'Not exposed', 'Customer declined', 'Unsafe', 'Other'] as const;

export const EXCEPTION_REASONS = [
  'Customer refused',
  'Cannot locate curb box',
  'Unsafe to dig',
  'Line abandoned',
  'Other',
] as const;

function daysAgo(n: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

export function freshState(): AppState {
  const inspections: Record<string, Inspection> = {
    // 7 Quarry Bend: finished last week.
    a10: {
      findings: {
        public: { material: 'Lead', magnet: "Doesn't stick", inchesPastFitting: 20, spliceSeen: false },
        private: { material: 'Lead', magnet: "Doesn't stick", inchesPastFitting: 24, spliceSeen: false },
      },
      skips: { context: 'Demo record', publicPhotos: 'Demo record', privatePhotos: 'Demo record' },
      restoration: ['Lawn', 'Concrete'],
      startedAt: daysAgo(5, 9),
      submittedAt: daysAgo(5, 11),
    },
  };
  const customers: CustomerEntry[] = [
    { id: 'c1', addressId: 'a4', action: 'Letter sent', at: daysAgo(20, 10), by: 'Demo office' },
    { id: 'c2', addressId: 'a5', action: 'Letter sent', at: daysAgo(20, 10), by: 'Demo office' },
    { id: 'c3', addressId: 'a5', action: 'Consent signed', at: daysAgo(9, 14), by: 'Demo office' },
    { id: 'c4', addressId: 'a6', action: 'Consent signed', at: daysAgo(9, 14), by: 'Demo office' },
    { id: 'c5', addressId: 'a6', action: '7-day notice left', at: daysAgo(3, 8), by: 'Demo inspector' },
    { id: 'c6', addressId: 'a9', action: 'Access refused', at: daysAgo(4, 9), by: 'Demo inspector' },
    { id: 'c7', addressId: 'a9', action: 'Access refused', at: daysAgo(2, 9), by: 'Demo inspector' },
  ];
  return {
    version: 1,
    role: 'inspector',
    person: 'Demo inspector',
    anchor: { lat: 43.1, lon: -78.7, fromPhone: false },
    addresses: DEMO_ADDRESSES.map((a) => ({ ...a })),
    inspections,
    photos: [],
    customers,
    reports: {},
    contractor: {
      a10: { arrived: { addressOk: true, curbBoxOk: true, at: daysAgo(1, 8) }, publicMaterial: 'Lead', privateMaterial: 'Lead', size: '3/4 in.' },
      a3: { arrived: { addressOk: true, curbBoxOk: true, at: daysAgo(2, 8) }, publicMaterial: 'Galvanized', privateMaterial: 'Galvanized', size: '1 in.' },
    },
    unsent: 0,
  };
}
