// Daily report: built from the day's records. The inspector checks the
// quantities, adds notes, then taps to sign (name + time, then locked).
import { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import { NOTE_CATEGORIES } from '../demoData';
import { useNav } from '../nav';
import { addressText, bidTotals, draftKeyholes, todayKey } from '../rules';
import { newId, useStore } from '../store';
import { C, F, S } from '../theme';
import type { AppState, DailyReport as Report } from '../types';
import { Icon } from '../ui/Icon';
import { Btn, Chip, Row, Screen, Stepper, T } from '../ui/parts';
import { Tile } from '../ui/Tile';

/** Addresses touched today (photos taken or inspection started/submitted). */
export function workedToday(st: AppState): string[] {
  const k = todayKey();
  const on = (iso?: string) => !!iso && todayKey(new Date(iso)) === k;
  const ids = new Set<string>();
  for (const p of st.photos) if (on(p.takenAt)) ids.add(p.addressId);
  for (const [id, i] of Object.entries(st.inspections)) if (on(i.startedAt) || on(i.submittedAt)) ids.add(id);
  return st.addresses.filter((a) => ids.has(a.id)).map((a) => a.id);
}

function useReport(): [Report, (fn: (r: Report) => void) => void] {
  const { st, update } = useStore();
  const k = todayKey();
  const r = st.reports[k] ?? { date: k, qty: {}, notes: [] };
  return [r, (fn) => update((d) => fn((d.reports[k] ??= { date: k, qty: {}, notes: [] })))];
}

export function DailyReport() {
  const { st } = useStore();
  const { go } = useNav();
  const [r, edit] = useReport();
  const totals = bidTotals(st);
  const signed = r.signed;
  return (
    <Screen
      title="Daily report"
      footer={
        signed ? (
          <Row style={{ alignItems: 'center' }}>
            <Icon name="pen" color={C.green} />
            <T b size={17} color={C.green}>{`Signed by ${signed.by}, ${new Date(signed.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. Locked.`}</T>
          </Row>
        ) : (
          <Btn kind="primary" icon="pen" label="Sign and send" onPress={() => edit((x) => { x.signed = { by: st.person, at: new Date().toISOString() }; })} />
        )
      }
    >
      <T size={16} color={C.soft} style={{ marginTop: -8 }}>{`${signed ? 'Today, signed' : 'Today, draft'} · Contract 1 · Crew 2 · Demo data`}</T>
      <Row gap={12} style={{ justifyContent: 'space-between' }}>
        <Tile icon="list" title="Addresses" sub={`${workedToday(st).length} worked today`} onPress={() => go({ name: 'reportQty' })} />
        <Tile icon="doc" title="Notes" sub={`${r.notes.length} so far`} onPress={() => go({ name: 'reportNotes' })} />
      </Row>
      <T b size={18}>Bid items, contract to date</T>
      {totals.map((b) => {
        const col = b.flag === 'over' ? C.red : b.flag === 'near' ? C.amber : C.blue;
        return (
          <View key={b.id} style={{ gap: 4 }}>
            <Row style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
              <T size={16} style={{ flex: 1 }}>{b.name}</T>
              <T b size={16} color={col}>{`${b.pct}%${b.flag === 'over' ? ' over' : b.flag === 'near' ? ' near limit' : ''}`}</T>
            </Row>
            <View style={{ height: 14, borderRadius: 7, backgroundColor: C.wash, borderWidth: 1, borderColor: C.faint, overflow: 'hidden' }}>
              <View style={{ width: `${Math.min(b.pct, 100)}%`, height: '100%', backgroundColor: col }} />
            </View>
            <T size={14} color={C.soft}>{`${b.used} of ${b.contract} ${b.unit}`}</T>
          </View>
        );
      })}
    </Screen>
  );
}

export function ReportQty() {
  const { st } = useStore();
  const [r, edit] = useReport();
  const ids = workedToday(st);
  const locked = !!r.signed;
  useEffect(() => {
    const missing = ids.filter((id) => !r.qty[id]);
    if (missing.length && !locked)
      edit((x) => {
        for (const id of missing) x.qty[id] = { keyholes: draftKeyholes(st.inspections[id]), lawnSY: 0, sidewalkSF: 0 };
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Screen title="Addresses and quantities" scroll>
      <T size={16} color={C.soft} style={{ marginTop: -8 }}>{locked ? 'Signed and locked.' : 'Drafts from today’s records. Check each one.'}</T>
      {ids.length === 0 ? <T size={18}>No addresses worked today yet.</T> : null}
      {ids.map((id) => {
        const a = st.addresses.find((x) => x.id === id);
        const q = r.qty[id] ?? { keyholes: 0, lawnSY: 0, sidewalkSF: 0 };
        const set = (k: keyof typeof q, v: number) => !locked && edit((x) => { x.qty[id] = { ...q, [k]: v }; });
        return (
          <View key={id} style={{ borderWidth: 2, borderColor: C.faint, borderRadius: S.radius, padding: 12, gap: 8 }}>
            <T b size={20}>{a ? addressText(a) : id}</T>
            {(
              [
                ['keyholes', 'Keyholes', 'EA', 1],
                ['lawnSY', 'Lawn', 'SY', 1],
                ['sidewalkSF', 'Sidewalk', 'SF', 5],
              ] as const
            ).map(([k, name, unit, step]) => (
              <Row key={k} style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'nowrap' }}>
                <T size={17}>{name}</T>
                <Stepper value={q[k]} unit={unit} step={step} onChange={(v) => set(k, v)} />
              </Row>
            ))}
          </View>
        );
      })}
    </Screen>
  );
}

export function ReportNotes() {
  const [r, edit] = useReport();
  const [cat, setCat] = useState<string>('Delay');
  const [text, setText] = useState('');
  const locked = !!r.signed;
  return (
    <Screen title="Notes and delays" scroll>
      {!locked ? (
        <>
          <Row gap={8}>
            {NOTE_CATEGORIES.map((c) => (
              <Chip key={c} label={c} on={cat === c} onPress={() => setCat(c)} style={{ width: '31.5%' }} />
            ))}
          </Row>
          <TextInput
            value={text}
            onChangeText={setText}
            multiline
            placeholder="Type, or tap the mic on the keyboard to talk"
            placeholderTextColor={C.soft}
            style={{ minHeight: 96, borderWidth: 2, borderColor: C.line, borderRadius: 12, padding: 12, fontSize: 18, fontFamily: F.reg, color: C.ink, textAlignVertical: 'top' }}
          />
          <Btn
            kind="primary"
            disabled={!text.trim()}
            label="Add note"
            onPress={() => {
              edit((x) => { x.notes.push({ id: newId(), category: cat, text: text.trim(), at: new Date().toISOString() }); });
              setText('');
            }}
          />
        </>
      ) : null}
      {[...r.notes].reverse().map((n) => (
        <View key={n.id} style={{ borderBottomWidth: 1, borderColor: C.faint, paddingVertical: 8 }}>
          <T b size={16} color={C.soft}>{`${n.category} · ${new Date(n.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}</T>
          <T size={17}>{n.text}</T>
        </View>
      ))}
    </Screen>
  );
}
