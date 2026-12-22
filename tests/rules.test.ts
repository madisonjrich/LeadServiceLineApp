// Tests for the pure rules (no phone needed). Run: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { freshState } from '../src/demoData';
import { addressStatus, restorationOf, allChecks, bidTotals, blockingCount, distanceText, openChecks, stepTiles, upcomingMaterials } from '../src/rules';
import type { AppState, Photo } from '../src/types';

const photo = (addressId: string, spot: Photo['spot'], label?: Photo['label']): Photo => ({
  id: Math.random().toString(36), addressId, spot, label, takenAt: new Date().toISOString(), originalUri: 'x',
});

function complete(st: AppState, id: string) {
  st.photos.push(photo(id, 'context', 'Wide'));
  for (const side of ['public', 'private'] as const) {
    st.photos.push(photo(id, side, 'Wide'), photo(id, side, 'Close-up'));
  }
  st.inspections[id] = {
    findings: {
      public: { material: 'Copper', magnet: "Doesn't stick", inchesPastFitting: 20 },
      private: { material: 'Copper', magnet: "Doesn't stick", inchesPastFitting: 24 },
    },
    skips: {},
    restoration: [],
  };
}

test('a fresh address has blocking items and is Not started', () => {
  const st = freshState();
  const a = st.addresses[0];
  assert.equal(addressStatus(st, a), 'Not started');
  assert.ok(blockingCount(st, a.id) > 0);
});

test('a complete inspection has only bonus items left', () => {
  const st = freshState();
  const id = st.addresses[0].id;
  complete(st, id);
  assert.equal(blockingCount(st, id), 0);
  const open = openChecks(st, id);
  assert.deepEqual(open.map((c) => c.key).sort(), ['main', 'meter']);
  assert.ok(open.every((c) => !c.required));
});

test('magnet that contradicts the material is flagged', () => {
  const st = freshState();
  const id = st.addresses[0].id;
  complete(st, id);
  st.inspections[id].findings.public = { material: 'Galvanized', magnet: "Doesn't stick", inchesPastFitting: 20 };
  assert.ok(allChecks(st, id).some((c) => c.key === 'publicMag'));
  st.inspections[id].findings.public = { material: 'Lead', magnet: 'Sticks', inchesPastFitting: 20 };
  assert.ok(allChecks(st, id).some((c) => c.key === 'publicMag'));
});

test('under 18 inches past the fitting is flagged; 18 is fine', () => {
  const st = freshState();
  const id = st.addresses[0].id;
  complete(st, id);
  st.inspections[id].findings.private!.inchesPastFitting = 16;
  assert.ok(allChecks(st, id).some((c) => c.key === 'privateInches'));
  st.inspections[id].findings.private!.inchesPastFitting = 18;
  assert.ok(!allChecks(st, id).some((c) => c.key === 'privateInches'));
});

test('a skipped item no longer blocks', () => {
  const st = freshState();
  const id = st.addresses[0].id;
  complete(st, id);
  st.photos = st.photos.filter((p) => p.spot !== 'context');
  assert.equal(blockingCount(st, id), 1);
  st.inspections[id].skips.context = 'No access';
  assert.equal(blockingCount(st, id), 0);
});

test('unlabeled photos are flagged at submit', () => {
  const st = freshState();
  const id = st.addresses[0].id;
  complete(st, id);
  st.photos.push(photo(id, undefined, undefined));
  assert.ok(allChecks(st, id).some((c) => c.key === 'labels'));
});

test('exactly one step tile is "next"', () => {
  const st = freshState();
  for (const a of st.addresses) {
    const tiles = stepTiles(st, a.id);
    assert.equal(tiles.length, 6);
    assert.equal(tiles.filter((t) => t.state === 'next').length, 1);
  }
});

test('submitted and exception statuses', () => {
  const st = freshState();
  const id = st.addresses[0].id;
  complete(st, id);
  st.inspections[id].submittedAt = new Date().toISOString();
  assert.equal(addressStatus(st, st.addresses[0]), 'Done');
  st.inspections[id].exception = { reason: 'Unsafe to dig', note: '', at: '' };
  assert.equal(addressStatus(st, st.addresses[0]), 'Closed with exception');
});

test('bid item warnings at 80% and 100%', () => {
  const st = freshState();
  const lawn = () => bidTotals(st).find((b) => b.id === 'lawn')!;
  assert.equal(lawn().pct, 82); // demo: 740 of 900 SY before today
  assert.equal(lawn().flag, 'near');
  st.reports.d = { date: 'd', notes: [], qty: { a1: { keyholes: 0, lawnSY: 160, sidewalkSF: 0 } } };
  assert.equal(lawn().flag, 'over'); // 900 of 900 = 100%
  assert.equal(bidTotals(st).find((b) => b.id === 'vac')!.flag, 'ok');
});

test('distance text', () => {
  assert.equal(distanceText(5), 'Here');
  assert.equal(distanceText(100), '330 ft');
  assert.equal(distanceText(1609), '1.0 mi');
});

test('upcoming materials use only contractor findings, lead/galvanized, not done', () => {
  const st = freshState();
  const { rows } = upcomingMaterials(st);
  assert.equal(rows.length, 2);
  st.contractor.a10.doneAt = 'x';
  assert.equal(upcomingMaterials(st).rows.length, 1);
});

test('restoration must be answered before submit; "No" counts as an answer', () => {
  const st = freshState();
  const id = st.addresses[0].id;
  complete(st, id);
  delete st.inspections[id].restoration;
  assert.equal(blockingCount(st, id), 1);
  st.inspections[id].restoration = [];
  assert.equal(blockingCount(st, id), 0);
  assert.deepEqual(restorationOf(st, id), []);
  st.inspections[id].restoration = ['Concrete', 'Asphalt'];
  assert.equal(blockingCount(st, id), 0);
  assert.deepEqual(restorationOf(st, id), ['Concrete', 'Asphalt']);
});
