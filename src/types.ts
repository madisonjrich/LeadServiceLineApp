// The demo's data model. Plain objects so the whole state can be saved as one
// JSON blob on the phone. Real app: a proper database with history.

export type Role = 'inspector' | 'contractor';

/** The four places along a service line where material can be seen. */
export type PointId = 'public' | 'private' | 'meter' | 'main';

export type Material = 'Copper' | 'Lead' | 'Galvanized' | 'Plastic' | 'Other' | "Can't tell";
export type Magnet = 'Sticks' | "Doesn't stick" | 'Not checked';

export interface PointFinding {
  material?: Material;
  magnet?: Magnet;
  /** Inches of pipe seen past the nearest fitting (the 18-inch rule). */
  inchesPastFitting?: number;
  spliceSeen?: boolean;
}

/** Where along the line a photo was taken ("context" = street-to-house view). */
export type PhotoSpot = 'context' | PointId;

/** Optional one-tap label after each shot. */
export type PhotoLabel = 'Wide' | 'Close-up' | 'Other';

export interface Photo {
  id: string; // made on the phone, never changes
  addressId: string;
  spot?: PhotoSpot; // set when the camera is opened from a step
  label?: PhotoLabel;
  takenAt: string; // ISO time
  lat?: number;
  lon?: number;
  accuracyM?: number;
  /** Untouched original from the camera. */
  originalUri: string;
  /** Copy with the data band burned in below the picture. */
  stampedUri?: string;
  /** First 8 characters of the original's SHA-256, printed on the stamp. */
  hash?: string;
}

export interface Address {
  id: string;
  serviceId: string;
  number: number;
  street: string;
  /** Metres east/north of the demo anchor point (made-up positions). */
  east: number;
  north: number;
  recordMaterial: string; // what the old records say
  needsReturn?: string; // reason, if the inspector must come back
}

/** Surfaces the dig disturbed, so the address can be found later for restoration. */
export type Surface = 'Lawn' | 'Concrete' | 'Asphalt' | 'Pavers' | 'Other';

export interface Inspection {
  findings: Partial<Record<PointId, PointFinding>>;
  /** Picked at submit. [] = no restoration needed; missing = not answered yet. */
  restoration?: Surface[];
  /** Checklist items skipped at submit, with the reason picked. */
  skips: Record<string, string>;
  startedAt?: string;
  submittedAt?: string;
  exception?: { reason: string; note: string; at: string };
}

export interface CustomerEntry {
  id: string;
  addressId: string;
  action: string;
  at: string;
  by: string;
}

export interface ReportNote {
  id: string;
  category: string;
  text: string;
  at: string;
}

export interface DayQty {
  keyholes: number;
  lawnSY: number;
  sidewalkSF: number;
}

export interface DailyReport {
  date: string; // YYYY-MM-DD
  qty: Record<string, DayQty>; // by address id
  notes: ReportNote[];
  signed?: { by: string; at: string };
}

/** What the contractor records. The firm never shows the contractor its own numbers. */
export interface ContractorWork {
  arrived?: { addressOk: boolean; curbBoxOk: boolean; at: string };
  publicMaterial?: Material;
  privateMaterial?: Material;
  size?: string;
  copperPublicLF?: number;
  copperPrivateLF?: number;
  doneAt?: string;
}

export interface AppState {
  version: 1;
  role: Role;
  person: string;
  anchor: { lat: number; lon: number; fromPhone: boolean };
  addresses: Address[];
  inspections: Record<string, Inspection>;
  photos: Photo[];
  customers: CustomerEntry[];
  reports: Record<string, DailyReport>;
  contractor: Record<string, ContractorWork>;
  /** Count of saved items not yet uploaded. Demo has no server. */
  unsent: number;
}
